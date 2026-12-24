import { test } from 'node:test';
import assert from 'node:assert/strict';
import guide from '../src/lib/wiki/guide.json' with { type: 'json' };
import index from '../src/lib/wiki/index.json' with { type: 'json' };
import { verify } from '../scripts/verify.mjs';
test('the wiki index and search only target real pages and headings', () => {
	for (const group of Object.values(guide.groups))
		for (const [key, title] of Object.entries(group)) assert.equal(guide.pages[key].title, title);
	for (const [path] of index) {
		const [key, id] = path.split('/#');
		const p = guide.pages[key.replace('/', '')];
		assert.ok(p, path);
		if (id) assert.ok(p.html.includes('id="' + id + '"'), path);
	}
	for (const key in guide.pages) assert.ok(index.some(([path]) => path.startsWith(key + '/')));
});
test('setting verification detects both omissions and inventions', () => {
	const input = 'field:\n  gap 20\n  # zoom:\n  #   step 1.1\n  # end\nend';
	const html = '<tr id="setting-field.gap"><tr id="setting-field.zoom.step">';
	verify(input, [], html);
	assert.throws(() => verify(input, [], html.slice(0, 27)));
	assert.throws(() => verify(input, [], html + '<tr id="setting-extra">'));
});
test('upgrade includes the missing chords and essential keys has ten rows', () => {
	const p = guide.pages;
	assert.equal(p.keys.html.split('<tbody>')[1].match(/<tr>/g).length, 10);
	for (const name of [
		'browse',
		'bring-back',
		'carry',
		'carry-drop',
		'carry-drawer',
		'tiling',
		'tile-even',
	])
		assert.ok(p.upgrade.html.includes('&quot;' + name + '&quot;'));
});
