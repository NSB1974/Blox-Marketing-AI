# Bloxology Marketing Studio

A local marketing workspace for building product campaigns with AI-assisted copy. It supports Instagram, LinkedIn, email, website and TikTok briefs, individual products or the entire catalog, editable previews, and a saved campaign library.

## Run locally

Install Node.js 22 or later, then run

```sh
npm start
```

Open http://127.0.0.1:3000. No package installation is required.

The studio starts in **Template mode**. To enable live AI generation, copy `.env.example` to `.env` and set `OPENAI_API_KEY` to your OpenAI API key. Set `OPENAI_MODEL` to a model available to your account that supports Responses API structured outputs. Restart the server after changing the file. API usage may incur charges. The key stays on the server.

## Workflow

1. Open Product catalog and replace or delete the clearly marked sample entries. Add verified descriptions and audiences for each Bloxology product.
2. In Campaign studio, choose one product or All products, then select a channel, goal and tone. Add any campaign direction.
3. Generate, edit the copy, and save drafts to the Campaign library. Copy approved text for publishing in your chosen platform.

All products generates one draft per product sequentially for the selected channel. Live AI requests are billed separately for each product. Failed requests are reported while successful drafts remain available.

Catalog entries and saved campaigns are stored in this browser's local storage. They are specific to the browser and origin and can be lost if browser data is cleared. There is no shared database, publishing integration or analytics connection. Review all claims and copy before publishing.

## Tests

```sh
npm test
```

Tests cover brief validation, template generation, structured AI request handling and failure handling using a mocked API response.
