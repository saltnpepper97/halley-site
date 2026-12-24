import { visualIndex } from '../scripts/films/rail.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { tasks } from '../scripts/films/tasks.mjs';
import { films } from '../src/lib/wiki/films.ts';

test('every illustrated topic has both posters, both encodings and a stable final beat', () => {
	assert.deepEqual(Object.keys(tasks).sort(), Object.keys(films).sort());
	for (const [topic, scene] of Object.entries(tasks)) {
		for (const theme of ['dark', 'light'])
			for (const ext of ['webm', 'mp4', 'jpg']) {
				const file = 'static/films/' + topic + '-' + theme + '.' + ext;
				const { size } = statSync(file);
				assert.ok(size > 0 && size < 1500000, file);
			}
		assert.deepEqual(scene(11).panes, scene(719 / 60).panes, topic);
		for (let frame = 0; frame < 720; frame++) {
			const { panes, key } = scene(frame / 60);
			assert.doesNotMatch(key, /Super/);
			for (const { box } of panes) assert.ok(Object.values(box).every(Number.isFinite), topic);
		}
	}
});
const box = (scene, t, app) => scene(t).panes.find((p) => p.app === app).box;
test('the thumbnail floats at the right edge after 280 ms and lands full size', () => {
	const photo = (t) => box(tasks.carry, t, 'photo');
	const { x, y, w, h } = photo(1.98);
	assert.equal(w, 260);
	assert.equal(x + w, 2560 - 14);
	assert.equal(y + h / 2, 720);
	assert.deepEqual(photo(2), photo(7));
	assert.equal(photo(10).w, photo(0).w);
	assert.equal(photo(10).h, photo(0).h);
	assert.equal(tasks.carry(10).drawer, 0);
});
test('tiling splits the active tile, swaps the halves and releases both original windows', () => {
	const { tiling } = tasks;
	assert.deepEqual(box(tiling, 5, 'web'), box(tiling, 8, 'term'));
	assert.deepEqual(box(tiling, 5, 'term'), box(tiling, 8, 'web'));
	for (const app of ['editor', 'web']) assert.deepEqual(box(tiling, 0, app), box(tiling, 11, app));
});
test('Browse keeps the editor fixed and sending back clears the view', () => {
	const { browse } = tasks;
	assert.equal(browse(3).count, 3);
	assert.equal(browse(5).query, 'mo');
	assert.equal(browse(5).count, 2);
	assert.deepEqual(box(browse, 0, 'editor'), box(browse, 8, 'editor'));
	assert.deepEqual(browse(11).panes, browse(0).panes);
});
test('the pin holds through the workspace switch and Decay spares the last two apps', () => {
	const { pins, decay } = tasks;
	for (const t of [5, 7, 10]) assert.deepEqual(box(pins, t, 'music'), box(pins, 0, 'music'));
	assert.deepEqual(
		decay(7)
			.panes.filter((p) => !p.card)
			.map((p) => p.app),
		['editor', 'term'],
	);
	assert.ok(decay(10).panes.every((p) => !p.card));
});
test('Alt+Tab slides in depth, wraps at the edges and commits on release', () => {
	const scene = tasks['alt-tab'];
	const at = (t) => scene(t).rail.cards;
	const photo = (t) => at(t).find((c) => c.app === 'photo').box;
	const centre = (b) => b.x + b.w / 2;
	assert.equal(at(2).at(-1).app, 'term');
	assert.equal(photo(2).h, 394);
	assert.ok(Math.abs(centre(photo(2)) - 1729) <= 0.5);
	for (let frame = 211; frame <= 218; frame++) {
		const prev = photo((frame - 1) / 60),
			next = photo(frame / 60);
		assert.ok(next.h >= prev.h && centre(next) <= centre(prev));
	}
	assert.equal(photo(4).h, 480);
	assert.equal(centre(photo(4)), 1280);
	assert.ok(at(3.565).every((c) => c.app !== 'editor' || c.alpha < 0.001));
	assert.equal(at(6).at(-1).app, 'music');
	assert.equal(at(8).at(-1).app, 'photo');
	assert.equal(scene(10).rail, undefined);
	assert.equal(scene(10).panes.at(-1).app, 'photo');
});
test('a second Tab continues the unfinished step and a pair simply trades places', () => {
	const steps = [
		[0, 1],
		[0.065, 1],
	];
	assert.equal(visualIndex(0.065, 5, steps), 0.5);
	assert.equal(visualIndex(0.13, 5, steps), 1.25);
	assert.equal(visualIndex(0.2, 5, steps), 2);
	assert.equal(visualIndex(0.2, 2, steps), 0);
});
