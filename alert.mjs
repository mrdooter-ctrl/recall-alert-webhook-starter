// Recall Alert Webhook Starter: posts new US product recalls (FDA, USDA, CPSC) to Slack or Discord.
// Data: Tallyhaus "US Product Recalls Feed" Actor on Apify. Node 20+, no dependencies.
const ACTOR_ID = 'xU8uf2aM5JhnOhkZz';
const env = (k, d = '') => (process.env[k] ?? d).trim();
const list = (s) => s.split(',').map((x) => x.trim()).filter(Boolean);

export function buildInput() {
    const input = {
        sources: list(env('SOURCES', 'fda-food,fda-drug,fda-device,cpsc,usda-fsis')),
        daysBack: Number(env('DAYS_BACK', '7')),
        onlyNew: env('ONLY_NEW', 'true') !== 'false',
        maxResults: Number(env('MAX_RESULTS', '50')),
    };
    const keywords = list(env('KEYWORDS'));
    if (keywords.length) input.keywords = keywords;
    const states = list(env('STATES')).map((s) => s.toUpperCase());
    if (states.length) input.states = states;
    return input;
}

export function formatRecall(r) {
    const cls = r.classification ? ` (${r.classification})` : '';
    const link = r.url ? `\n${r.url}` : '';
    return `*${r.agency} recall${cls}* ${r.date}\n${r.title || r.productDescription}\nReason: ${r.reason || 'n/a'}\nFirm: ${r.firm || 'n/a'}${link}`;
}

export function payloadFor(webhookUrl, text) {
    // Discord wants {content}, Slack and most others accept {text}.
    return /discord(app)?\.com\/api\/webhooks/.test(webhookUrl) ? { content: text.slice(0, 1990) } : { text };
}

export async function fetchRecalls(token, input, fetchFn = fetch) {
    const res = await fetchFn(`https://api.apify.com/v2/acts/${ACTOR_ID}/run-sync-get-dataset-items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error(`Apify returned HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    return res.json();
}

export async function main(fetchFn = fetch) {
    const token = env('APIFY_TOKEN');
    const webhook = env('WEBHOOK_URL');
    const dryRun = env('DRY_RUN') === '1' || !webhook;
    if (!token) throw new Error('Set APIFY_TOKEN (Apify Console > Settings > API & Integrations).');
    const recalls = await fetchRecalls(token, buildInput(), fetchFn);
    console.log(`${recalls.length} new recall(s).`);
    for (const r of recalls) {
        const text = formatRecall(r);
        if (dryRun) { console.log(`---\n${text}`); continue; }
        const res = await fetchFn(webhook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payloadFor(webhook, text)) });
        if (!res.ok) console.error(`Webhook failed: HTTP ${res.status}`);
        await new Promise((ok) => setTimeout(ok, 1100)); // stay under webhook rate limits
    }
    return recalls.length;
}

if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch((e) => { console.error(e.message); process.exit(1); });
}
