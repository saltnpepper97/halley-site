import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
const base = '/halley-site/';
const pages = new Map(),
	external = new Set();
for (const f of readdirSync('build', { recursive: true }).filter((s) => s.endsWith('.html'))) {
	const html = readFileSync(join('build', f), 'utf8');
	pages.set(f, html);
}
let errors = 0,
	checked = 0;
function fail(...s) {
	console.error(...s);
	errors++;
}
for (const [file, html] of pages) {
	if (!html.includes('<title>') || !html.includes('name="description"') || !html.includes('og:image'))
		fail(file, 'metadata');
	const here = 'http://local' + base + file.replace(/index.html$/, '');
	for (const [, ref] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
		const url = new URL(ref, here);
		if (url.origin !== 'http://local') {
			if (url.protocol.startsWith('http')) external.add(url.href);
			continue;
		}
		const path = decodeURIComponent(url.pathname);
		if (!path.startsWith(base)) {
			fail(file, ref);
			continue;
		}
		let target = path.slice(base.length);
		if (target.endsWith('/') || statSync('build/' + target, { throwIfNoEntry: false })?.isDirectory())
			target = join(target, 'index.html');
		if (
			!existsSync('build/' + target) ||
			(url.hash && !pages.get(target)?.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'))
		)
			fail(file, ref);
		checked++;
	}
}
console.log(
	pages.size,
	'pages,',
	checked,
	'local links and assets,',
	external.size,
	'external URLs,',
	errors,
	'errors',
);
if (process.argv.includes('--external')) for (let url of external) console.log(url);
if (errors) process.exitCode = 1;
