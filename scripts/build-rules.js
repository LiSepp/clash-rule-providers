const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const sourceDir = path.join(root, "rules");
const clashDir = path.join(root, "public", "clash");
const loonDir = path.join(root, "public", "loon");
const legacyRulesDir = path.join(root, "public", "rules");

fs.mkdirSync(clashDir, { recursive: true });
fs.mkdirSync(loonDir, { recursive: true });
fs.mkdirSync(legacyRulesDir, { recursive: true });

const files = fs
  .readdirSync(sourceDir)
  .filter((file) => file.endsWith(".list"))
  .sort();

for (const file of files) {
  const name = path.basename(file, ".list");
  const raw = fs.readFileSync(path.join(sourceDir, file), "utf8");
  const lines = raw.split(/\r?\n/);

  const seen = new Set();
  const loonLines = [];
  const rules = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      if (loonLines.length > 0 && loonLines[loonLines.length - 1] !== "") {
        loonLines.push("");
      }
      continue;
    }
    if (trimmed.startsWith("#")) {
      loonLines.push(trimmed);
      continue;
    }
    if (seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    loonLines.push(trimmed);
    rules.push(trimmed);
  }

  while (loonLines.length > 0 && loonLines[loonLines.length - 1] === "") {
    loonLines.pop();
  }

  const loonContent = `${loonLines.join("\n")}\n`;
  const clashContent = `payload:\n${rules.map((r) => `  - ${r}`).join("\n")}\n`;

  fs.writeFileSync(path.join(loonDir, `${name}.list`), loonContent, "utf8");
  fs.writeFileSync(path.join(clashDir, `${name}.yaml`), clashContent, "utf8");
  fs.writeFileSync(path.join(legacyRulesDir, `${name}.yaml`), clashContent, "utf8");

  if (name === "claude") {
    fs.writeFileSync(path.join(legacyRulesDir, "claude.list"), loonContent, "utf8");
  }
}

console.log(`Built ${files.length} rule sets for Clash (.yaml) and Loon (.list).`);
