// Opens every link of the record and fails when one is gone. Run it before a deploy: `npm run check-links`.
import { EVIDENCE, PROJECTS } from '../lib/evidence.ts';

const urls = [...new Set([...EVIDENCE.map(({ url }) => url), ...PROJECTS.map(({ repo }) => repo)])];
const results = await Promise.all(urls.map(async (url) => ({ url, status: (await fetch(url)).status })));
const broken = results.filter(({ status }) => status !== 200);
broken.forEach(({ url, status }) => console.error(status, url));
console.log(`${urls.length - broken.length} of ${urls.length} links open`);
process.exitCode = broken.length > 0 ? 1 : 0;
