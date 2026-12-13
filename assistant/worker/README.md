# Regulation chatbot service (Cloudflare Worker)

The chatbot page (superswift.racing/#ask) sends questions here. This worker reads
https://superswift.racing/assistant/knowledge.md, asks Claude (claude-opus-5-5) and sends the
answer back. The Anthropic API key is stored in Cloudflare as a secret, never on the website.

## One-time setup (about 15 minutes)

1. Anthropic API key: sign in at https://console.anthropic.com, add billing credit, set a monthly
   spend limit (Settings > Limits), then create an API key (Settings > API keys).
2. Cloudflare: create a free account at https://dash.cloudflare.com.
3. Workers & Pages > Create > Worker. Name it `superswift-ask` and deploy the starter.
4. Edit code: replace everything with the contents of `dist/worker.js` (one file, already bundled)
   and deploy.
5. Settings > Variables and secrets > Add > Secret: name `ANTHROPIC_API_KEY`, value = the key.
6. Copy the worker's address (like https://superswift-ask.<your-name>.workers.dev) and put it in
   `var ASK_API="..."` in the site template, then rebuild and push the site.

Optional variables: `ALLOWED_ORIGINS` (default https://superswift.racing,https://www.superswift.racing)
and `KNOWLEDGE_URL` (default https://superswift.racing/assistant/knowledge.md).

## Developers

`src/index.js` is the source. `npm install && npm run bundle` rebuilds `dist/worker.js`;
`npx wrangler deploy` deploys from the command line instead of the dashboard.

## Keeping answers current

The worker re-reads knowledge.md every 5 minutes, so nothing here changes when the rules do.
Update the files in `assistant/` (see ../README.md in this folder's parent) and push the site.
