const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const RULE_NAMES = ["direct", "ai", "gemini", "claude", "proxy", "telegram", "twitter"];
const VALID_TYPES = new Set([
  "DOMAIN",
  "DOMAIN-SUFFIX",
  "DOMAIN-KEYWORD",
  "IP-CIDR",
  "IP-CIDR6",
  "IP-ASN",
]);

function readClashProvider(dir, name) {
  const file = path.join(root, "public", dir, `${name}.yaml`);
  const text = fs.readFileSync(file, "utf8");
  const payloadIndex = text.indexOf("payload:");
  assert.notEqual(payloadIndex, -1, `${dir}/${name}.yaml must contain payload`);
  return text
    .slice(payloadIndex + "payload:".length)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith("- "))
    .map((line) => line.slice(2).replace(/^['"]|['"]$/g, ""));
}

function readLoonList(dir, name) {
  const file = path.join(root, "public", dir, `${name}.list`);
  const text = fs.readFileSync(file, "utf8");
  assert.equal(text.includes("payload:"), false, `${dir}/${name}.list must not contain Clash payload:`);
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
}

const clashSets = {};
const loonSets = {};

for (const name of RULE_NAMES) {
  const clash = readClashProvider("clash", name);
  const legacyClash = readClashProvider("rules", name);
  const loon = readLoonList("loon", name);

  assert.ok(clash.length > 0, `clash/${name}.yaml must not be empty`);
  assert.deepEqual(clash, legacyClash, `clash/${name}.yaml and rules/${name}.yaml must match`);
  assert.deepEqual(clash, loon, `clash/${name}.yaml and loon/${name}.list must have identical rules`);
  assert.equal(new Set(clash).size, clash.length, `${name} rules must be unique`);

  for (const rule of clash) {
    assert.equal(rule.startsWith("- "), false, `Loon/Clash rule must not have list prefix: ${rule}`);
    const [type, value] = rule.split(",");
    assert.ok(VALID_TYPES.has(type), `Unsupported rule type in ${name}: ${rule}`);
    assert.ok(value && value.length > 0, `Missing rule value in ${name}: ${rule}`);
    if (type.startsWith("DOMAIN")) {
      assert.equal(value.includes(":"), false, `Domain rule must not include port: ${rule}`);
    }
    assert.equal(rule.includes(",DIRECT"), false, `provider rule must not include policy: ${rule}`);
    assert.equal(rule.includes(",🤖"), false, `provider rule must not include policy group: ${rule}`);
  }

  clashSets[name] = clash;
  loonSets[name] = loon;
}

// Legacy claude.list check
assert.deepEqual(readLoonList("rules", "claude"), loonSets.claude);

// Direct rules
const { direct, ai, gemini, claude, proxy, telegram, twitter } = clashSets;
assert.ok(direct.indexOf("DOMAIN-KEYWORD,chinaunicom") < direct.indexOf("DOMAIN-SUFFIX,cn"));
assert.ok(direct.includes("DOMAIN-SUFFIX,chinaunicom.cn"));
assert.ok(direct.includes("DOMAIN-SUFFIX,10010.com"));
assert.ok(direct.includes("IP-CIDR,10.0.0.0/8,no-resolve"));

// AI rules (must stay separate from Claude & Gemini)
assert.ok(ai.includes("DOMAIN-SUFFIX,openai.com"));
assert.ok(ai.includes("DOMAIN-SUFFIX,chatgpt.com"));
for (const domain of ["anthropic.com", "anthropic.services", "claude.ai", "claudeusercontent.com"]) {
  assert.ok(!ai.includes(`DOMAIN-SUFFIX,${domain}`), `Unexpected Claude rule in ai: ${domain}`);
}
for (const rule of [
  "DOMAIN,gemini.google.com",
  "DOMAIN,aistudio.google.com",
  "DOMAIN,generativelanguage.googleapis.com",
  "DOMAIN,cloudcode-pa.googleapis.com",
]) {
  assert.ok(!ai.includes(rule), `Unexpected Gemini rule in ai: ${rule}`);
}
for (const rule of [
  "DOMAIN-SUFFIX,grokusercontent.com",
  "DOMAIN-SUFFIX,grok.bot",
  "DOMAIN-SUFFIX,cursor.sh",
  "DOMAIN-SUFFIX,cursorvm.com",
  "DOMAIN,downloads.cursor.com",
  "DOMAIN-SUFFIX,x.ai",
  "DOMAIN-SUFFIX,grok.com",
]) {
  assert.ok(ai.includes(rule), `Missing AI rule: ${rule}`);
}

// Gemini rules
for (const rule of [
  "DOMAIN,ai.google.dev",
  "DOMAIN,aistudio.google.com",
  "DOMAIN,gemini.google.com",
  "DOMAIN,generativelanguage.googleapis.com",
  "DOMAIN,cloudcode-pa.googleapis.com",
  "DOMAIN,accounts.google.com",
  "DOMAIN,clients4.google.com",
  "DOMAIN,update.googleapis.com",
]) {
  assert.ok(gemini.includes(rule), `Missing Gemini rule: ${rule}`);
}

// Claude, Proxy, Telegram, Twitter rules
assert.ok(claude.includes("DOMAIN-SUFFIX,claude.ai"));
assert.ok(claude.includes("DOMAIN-SUFFIX,anthropic.com"));
assert.ok(proxy.includes("DOMAIN-SUFFIX,github.com"));
assert.ok(proxy.includes("DOMAIN-SUFFIX,google.com"));
assert.ok(proxy.includes("DOMAIN-SUFFIX,youtube.com"));
assert.ok(telegram.includes("DOMAIN-SUFFIX,telegram.org"));
assert.ok(telegram.includes("IP-ASN,62041,no-resolve"));
assert.ok(twitter.includes("DOMAIN-SUFFIX,twitter.com"));
assert.ok(twitter.includes("DOMAIN-SUFFIX,x.com"));

console.log("rule provider validation ok (Clash + Loon)");
