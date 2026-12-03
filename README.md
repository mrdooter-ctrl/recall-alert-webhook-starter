# Recall Alert Webhook Starter

Get a Slack or Discord message when a new US recall matches your keywords. Covers FDA (food, drugs, medical devices), USDA FSIS (meat, poultry, eggs) and CPSC (consumer products). One file, no dependencies, runs free on GitHub Actions.

Data comes from the [US Product Recalls Feed](https://apify.com/ethical_catbird/us-product-recalls) Actor on Apify (pay per recall returned; "only new" mode means quiet days cost almost nothing).

## Setup (5 minutes)
1. Fork this repo.
2. Get an Apify API token: Apify Console > Settings > API & Integrations.
3. Create a Slack incoming webhook or a Discord channel webhook.
4. In your fork: **Settings > Secrets and variables > Actions**
   - Secrets: `APIFY_TOKEN`, `WEBHOOK_URL`
   - Variables: `KEYWORDS` (for example `listeria,peanut,lithium battery`), optional `STATES` (for example `NJ,NY`)
5. Run the workflow once from the **Actions** tab. After that it runs daily.

## Run locally
```bash
cp .env.example .env   # fill it in
set -a; . ./.env; set +a
DRY_RUN=1 node alert.mjs   # prints instead of posting
node alert.mjs
```

## Options (environment variables)
| Name | Default | Meaning |
|---|---|---|
| `KEYWORDS` | none | Comma-separated words. Empty means every recall. |
| `SOURCES` | all five | `fda-food,fda-drug,fda-device,cpsc,usda-fsis` |
| `STATES` | none | Two-letter codes, FDA and USDA rows only |
| `DAYS_BACK` | 7 | Search window |
| `ONLY_NEW` | true | Skip recalls already sent by an earlier run |
| `MAX_RESULTS` | 50 | Cap per run |
| `DRY_RUN` | 0 | 1 prints messages instead of posting |

## Test
```bash
node test.mjs
```

MIT licensed. Not affiliated with FDA, USDA or CPSC.
