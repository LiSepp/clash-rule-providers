# Clash & Loon Rule Providers

Unified routing rule repository integrating `LiSepp/clash-rule-providers` and `LiSepp/rule`, built from a single source of truth (`rules/*.list`) into both **Loon** (`.list`) and **Clash** (`.yaml`) formats.

## Rule Sets

| Name | Description | Loon (`.list`) | Clash (`.yaml`) |
| --- | --- | --- | --- |
| `direct` | Enterprise & China-direct rules | `/loon/direct.list` | `/clash/direct.yaml` |
| `ai` | OpenAI, Grok, Grok Bot, Cursor, Kiro (AWS Builder ID) | `/loon/ai.list` | `/clash/ai.yaml` |
| `gemini` | Google Gemini, AI Studio, Google Auth/Update | `/loon/gemini.list` | `/clash/gemini.yaml` |
| `claude` | Claude / Anthropic, Google sign-in, Stripe | `/loon/claude.list` | `/clash/claude.yaml` |
| `proxy` | Common global/proxy rules | `/loon/proxy.list` | `/clash/proxy.yaml` |
| `telegram` | Telegram domains, ASNs, and IP ranges | `/loon/telegram.list` | `/clash/telegram.yaml` |
| `twitter` | X (Twitter) domains and IP ranges | `/loon/twitter.list` | `/clash/twitter.yaml` |

> Legacy paths under `/rules/*.yaml` and `/rules/claude.list` are automatically synced for backwards compatibility.
> The Quantumult X Weibo ad-blocking rewrite from `LiSepp/rule/weibo` is preserved at `extras/weibo.qx.rewrite`.

## Loon Remote Rule URLs

Base URL (Cloudflare Pages): `https://clash-rule-providers.pages.dev`

```ini
[Remote Rule]
https://clash-rule-providers.pages.dev/loon/direct.list, policy=DIRECT, tag=Direct, enabled=true
https://clash-rule-providers.pages.dev/loon/claude.list, policy=🤖 Claude, tag=Claude, enabled=true
https://clash-rule-providers.pages.dev/loon/gemini.list, policy=✨ Gemini, tag=Gemini, enabled=true
https://clash-rule-providers.pages.dev/loon/ai.list, policy=🤖 AI, tag=AI, enabled=true
https://clash-rule-providers.pages.dev/loon/telegram.list, policy=✈️ Telegram, tag=Telegram, enabled=true
https://clash-rule-providers.pages.dev/loon/twitter.list, policy=🐦 Twitter, tag=Twitter, enabled=true
https://clash-rule-providers.pages.dev/loon/proxy.list, policy=🚀 节点选择, tag=Proxy, enabled=true
```

## Clash Example

```yaml
rule-providers:
  direct:
    type: http
    behavior: classical
    url: https://clash-rule-providers.pages.dev/clash/direct.yaml
    path: ./ruleset/direct.yaml
    interval: 86400
  claude:
    type: http
    behavior: classical
    url: https://clash-rule-providers.pages.dev/clash/claude.yaml
    path: ./ruleset/claude.yaml
    interval: 86400
  gemini:
    type: http
    behavior: classical
    url: https://clash-rule-providers.pages.dev/clash/gemini.yaml
    path: ./ruleset/gemini.yaml
    interval: 86400
  ai:
    type: http
    behavior: classical
    url: https://clash-rule-providers.pages.dev/clash/ai.yaml
    path: ./ruleset/ai.yaml
    interval: 86400
  telegram:
    type: http
    behavior: classical
    url: https://clash-rule-providers.pages.dev/clash/telegram.yaml
    path: ./ruleset/telegram.yaml
    interval: 86400
  twitter:
    type: http
    behavior: classical
    url: https://clash-rule-providers.pages.dev/clash/twitter.yaml
    path: ./ruleset/twitter.yaml
    interval: 86400
  proxy:
    type: http
    behavior: classical
    url: https://clash-rule-providers.pages.dev/clash/proxy.yaml
    path: ./ruleset/proxy.yaml
    interval: 86400

rules:
  - RULE-SET,direct,DIRECT
  - RULE-SET,claude,🤖 Claude
  - RULE-SET,gemini,✨ Gemini
  - RULE-SET,ai,🤖 AI
  - RULE-SET,telegram,✈️ Telegram
  - RULE-SET,twitter,🐦 Twitter
  - RULE-SET,proxy,🚀 节点选择
  - GEOIP,CN,DIRECT
  - MATCH,🐟 漏网之鱼
```

## Build & Verify

```powershell
npm run build
npm test
```
