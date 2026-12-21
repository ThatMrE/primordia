# Primordia Grants

Primordia Grants funds early biology experiments in community labs. A grant is up to $3,000. The program is a collaboration between ValleyDAO and Biopunk Lab.

The live site is [primordiagrants.com](https://primordiagrants.com/).

## Pages

| File | URL | Role |
|---|---|---|
| `index.html` | `/` | Home. Hero, definition, how it works, Cohort 01, and FAQ |
| `apply.html` | `/apply` | Closed application notice until intake is ready |
| `grantees.html` | `/grantees` | Grantee handbook |
| `fund-experiments.html` | `/fund-experiments` | Donate with Donorbox, or with crypto |
| `about.html` | `/about` | Case for community biotech |
| `cohort-1.html` | `/cohort-1` | Cohort 01 report and the seven funded projects |
| `message.html` | `/message` | Letter from the team |
| `thanks.html` | `/thanks` | Confirmation after a submission |
| `404.html` | none | Missing page |
| generated | `/projects` and `/projects/<slug>` | Funded projects from `content/grants.json` |
| generated | `/donate` | Monthly pool, open ledger, and the Donorbox form |
| `review.html` | `/review` | Unindexed panel review deck |
| `review/community.html` | `/review/community` | Unindexed community review |

`scripts/render-pages.mjs` builds the project pages and the donate page during `npm run build`.

## Design

The public site uses a white surface, Karla for body text, and Jost for headings. Biological artwork stays in the heroes and the handbook. Readable text stays at 14px or larger. Handbook text is 20px to 22px.

`styles/flagship.css` sets the shared type floor, the section rhythm, the focus ring, and the reduced-motion rule. It loads last.

`about.html`, `cohort-1.html`, `message.html`, and `404.html` use `assets/primordia.css`. Do not run `build_site.py` to refresh the home page, the handbook, the apply page, or the fund page. The script skips those files.

## Build

The site is static. Netlify publishes the `static-dist` folder.

```bash
npm run build
npm test
npm run check
npm run smoke
```

`npm run build` reads `content/*.json`, writes `static-dist`, and writes `sitemap.xml`. Airtable replaces the seed content when you set `GRANTS_BASE_ID` and a token. Read `docs/OPERATIONS.md` for that setup.

## Forms and money

`apply.html` does not post a form while applications are closed. When the form is open, it posts with Netlify Forms and a honeypot field.

Overhead is 5%. The contact address is hi@primordiagrants.com. Card gifts go through Donorbox. Crypto gifts use ETH, USDC, or USDT.

- Ethereum mainnet: `0xD920E60b798A2F5a8332799d8a23075c9E77d5F8`
- Base: `0xe580BfFE2f427479483395fA6A563C07f7ad33Fc`

Applications open at the end of September 2026.

## License

The license is MIT. Copyright 2026 Elliot Roth. Read `LICENSE`.
