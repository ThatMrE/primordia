import { cp, mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readContent, syncAirtable } from './sync-airtable.mjs';
import { renderSite } from './render-pages.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'static-dist');
await syncAirtable();
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
for (const name of await readdir(root)) {
  if (/\.(html|png)$/.test(name)) await cp(path.join(root, name), path.join(output, name));
}
for (const name of ['assets', 'styles', 'scripts', 'images', 'content', 'review']) {
  await cp(path.join(root, name), path.join(output, name), { recursive: true });
}
const { pages, paths } = await renderSite(output, await readContent());
const urls = ['/', '/apply', '/about', '/grantees', '/cohort-1', '/message', '/fund-experiments', '/thanks', ...paths];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>https://primordiagrants.com${u === '/' ? '/' : u}</loc></url>`).join('\n')}\n</urlset>\n`;
await writeFile(path.join(output, 'sitemap.xml'), sitemap);
await cp(path.join(root, 'robots.txt'), path.join(output, 'robots.txt'));
console.log(`Built homepage, preserved production routes, and rendered ${pages} data pages into static-dist/`);
