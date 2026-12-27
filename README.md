# Bloxology Ecosystem & Marketing Studio

A local Node.js site combining a central ecosystem landing page, a BLOX information and risk disclosure page, first-party conversion counts, and an AI-assisted campaign studio.

## Run locally

Install Node.js 22 or later and run

```sh
npm start
```

Open http://127.0.0.1:3000. No package installation is required.

| Page | Purpose |
| --- | --- |
| `/` | Ecosystem landing page and platform links |
| `/blox` | BLOX information, utility status and risk disclosures |
| `/studio` | Product catalog, campaign generation and saved drafts |
| `/analytics` | Aggregate opted-in page views and conversion clicks |

The server listens on the local loopback address. Public deployment, domain configuration and production hosting are separate steps.

## Brand and content

The public pages share a cube mark, navigation and a dark navy, cyan and violet palette. Shared public styles live in `public/ecosystem.css`, with studio theme overrides in `public/studio-brand.css`. Page content and navigation are in the HTML files in `public/`.

The platform tool descriptions follow the [Bloxology About page](https://bloxology.site/about). Review the platform link and tool descriptions before a public launch.

## BLOX publication checklist

The information page deliberately displays the network and contract as unconfirmed. No official address or approved utility was supplied. Before publishing, obtain the full address and network from the project owner, compare them with the corresponding network explorer, and record the source and review date. Update `public/blox.html` with the confirmed information and approved utility, eligibility and limitations. Have the risk disclosures reviewed for the intended jurisdictions. Do not identify a token by ticker alone.

## Analytics

Visitors can opt in to aggregate page and link counts. They can change their choice using Tracking preferences. The browser stores the preference locally. The server stores only event totals in `data/analytics.json`, which is excluded from Git. Events include ecosystem views, BLOX views, platform clicks and BLOX link clicks. Clicks are conversion proxies and do not establish completed transactions or unique visitors. The local dashboard shows totals. A public deployment should establish appropriate dashboard access, retention and privacy notices before launch.

## Campaign studio

The studio starts in **Template mode**. To enable live AI generation, copy `.env.example` to `.env` and set `OPENAI_API_KEY`. Set `OPENAI_MODEL` to a model available to your account that supports Responses API structured outputs. Restart after changing the file. API usage may incur charges. The key stays on the server.

1. Open Product catalog and replace or delete the clearly marked sample entries. Add verified descriptions and audiences.
2. Choose one product or All products, then select a channel, goal and tone.
3. Generate, edit and save drafts to the Campaign library. Copy approved text for publishing.

All products generates one draft per product sequentially for the selected channel. Live AI requests are billed separately for each product. Failed requests are reported while successful drafts remain available.

Catalog entries and saved campaigns are stored in browser local storage. They are specific to the browser and origin and can be lost if browser data is cleared. There is no automatic social publishing integration. Review all claims and copy before publishing.

## Tests

```sh
npm test
```

Tests cover brief validation, template generation, mocked AI request handling and aggregate event persistence.
