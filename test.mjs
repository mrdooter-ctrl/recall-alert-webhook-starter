// Offline test: stubs Apify and the webhook.
import assert from 'assert';
import { main, payloadFor } from './alert.mjs';

const sample = [{ agency: 'FDA', classification: 'Class II', date: '2026-11-25', title: 'Example cookies', reason: 'Undeclared milk', firm: 'Example Foods Inc.', url: null }];
const posts = [];
process.env.APIFY_TOKEN = 'test-token';
process.env.WEBHOOK_URL = 'https://hooks.slack.com/services/T000/B000/XXX';
process.env.KEYWORDS = 'milk, peanut';
const stub = async (url, opts) => {
    if (String(url).includes('api.apify.com')) {
        const body = JSON.parse(opts.body);
        assert.deepEqual(body.keywords, ['milk', 'peanut']);
        assert.equal(body.onlyNew, true);
        return new Response(JSON.stringify(sample), { status: 200 });
    }
    posts.push(JSON.parse(opts.body));
    return new Response('ok', { status: 200 });
};
assert.equal(await main(stub), 1);
assert.ok(posts[0].text.includes('Undeclared milk'));
assert.ok(payloadFor('https://discord.com/api/webhooks/1/abc', 'x').content);
console.log('tests passed');
