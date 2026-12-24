import test from 'node:test';
import assert from 'node:assert/strict';
import { tileScene } from '../src/lib/sky/tileScene.ts';
import { browse, mosaic } from '../src/lib/sky/browse.ts';
import { carry, workspaces, field, pins, config, decay } from '../src/lib/sky/scenes.ts';
const at = (play, t, name) => play(t).panes.find((p) => p.app === name);
test('Tiling uses logical pixels, splits, swaps and restores floating frames', () => {
	const boxes = (t) => tileScene(t).panes.map((p) => p.box);
	assert.deepEqual(boxes(0.22), [
		{ x: 20, y: 20, w: 1250, h: 1400 },
		{ x: 1290, y: 20, w: 1250, h: 1400 },
	]);
	assert.deepEqual(boxes(0.4).slice(1), [
		{ x: 1290, y: 20, w: 1250, h: 690 },
		{ x: 1290, y: 730, w: 1250, h: 690 },
	]);
	assert.deepEqual(boxes(0.6)[3], { x: 1925, y: 730, w: 615, h: 690 });
	assert.deepEqual(boxes(0.8)[1], boxes(0.6)[3]);
	assert.deepEqual(boxes(0.8)[3], boxes(0.6)[1]);
	assert.deepEqual(boxes(1).slice(0, 2), boxes(0));
});
test('Browse excludes what is visible, orders, filters and centres proportional views', () => {
	for (const q of ['', 'mo']) {
		const m = mosaic(q);
		assert.equal(m.length, q ? 2 : 3);
		assert.equal(m[0].app, q ? 'photo' : 'term');
		assert.ok(Math.abs(m[0].box.x + m.at(-1).box.x + m.at(-1).box.w - 2560) < 0.001);
		for (const [i, { home, box }] of m.entries()) {
			assert.ok(box.h <= 1440 * 0.42 && Math.abs(box.w / box.h - home.w / home.h) < 1e-8);
			if (i) assert.ok(Math.abs(box.x - m[i - 1].box.x - m[i - 1].box.w - 28) < 0.001);
		}
	}
	assert.equal(browse(0.3).panes.find((p) => p.focus).app, 'term');
	assert.equal(browse(0.55).panes.find((p) => p.focus).app, 'photo');
	const { x, w } = at(browse, 0, 'editor').box;
	assert.equal(at(browse, 0.8, 'photo').box.x, x + w + 16);
	assert.deepEqual(browse(1).panes, browse(0).panes);
});
test('Carry scales a live image independently of the app, lands centred', () => {
	const photo = (t) => at(carry, t, 'photo');
	assert.equal(photo(0.4).box.w, 260);
	assert.deepEqual(photo(0.4).box, photo(0.65).box);
	assert.equal(photo(0.5).focus, false);
	assert.equal(photo(1).box.x + photo(1).box.w / 2, 1280);
	for (let i = 0; i <= 100; i++) {
		const p = photo(i / 100);
		assert.ok(Math.abs(p.box.h / p.scale - 790) < 1e-6);
	}
});
test('Field zoom preserves distances, workspaces slide and restore, pins stay fixed', () => {
	const distance = (t) =>
		(at(field, t, 'web').box.x - at(field, t, 'term').box.x) / at(field, t, 'web').scale;
	assert.ok(Math.abs(distance(0) - distance(1)) < 1e-6);
	assert.deepEqual(workspaces(0).panes, workspaces(1).panes);
	assert.equal(workspaces(0.5).panes[0].app, 'web');
	for (let i = 0; i <= 100; i++)
		assert.deepEqual(at(pins, i / 100, 'music').box, at(pins, 0, 'music').box);
});
test('Decay keeps the two recent windows and restores everything together', () => {
	assert.deepEqual(
		decay(0.7)
			.panes.filter((p) => p.card)
			.map((p) => p.app),
		['photo', 'music'],
	);
	assert.deepEqual(
		decay(1).panes.map((p) => p.box),
		decay(0).panes.map((p) => p.box),
	);
	assert.equal(at(decay, 0.85, 'photo').card, at(decay, 0.85, 'music').card);
});
test('saved radius applies to all windows', () => {
	assert.deepEqual(
		config(0).panes.map((p) => p.radius),
		[10, 10, 10],
	);
	assert.deepEqual(
		config(1).panes.map((p) => p.radius),
		[64, 64, 64],
	);
});
test('Tiling resets camera and restores it exactly on exit', () => {
	const frame = (t) => tileScene(t).panes[0];
	assert.equal(frame(0).scale, 0.88);
	assert.equal(frame(0.41).scale, 1);
	assert.deepEqual(frame(0), frame(1));
});
test('every scroll step has finite geometry, distinct apps and a stationary Browse camera', () => {
	for (let i = 0; i <= 400; i++) {
		const t = i / 400;
		for (const play of [field, workspaces, tileScene, carry, browse, pins, decay, config]) {
			const state = play(t);
			assert.equal(new Set(state.panes.map((p) => p.app)).size, state.panes.length);
			for (const p of state.panes) {
				assert.ok(Object.values(p.box).every(Number.isFinite));
				assert.ok((p.scale ?? 1) > 0 && p.box.w >= 0 && p.box.h >= 0);
			}
		}
		assert.deepEqual(browse(t).panes[0].box, browse(0).panes[0].box);
	}
});

import { flight } from '../src/lib/sky/orbit.ts';
test('each visit crosses in 16s above the copy and clears before returning', () => {
	for (const [width, height] of [
		[360, 780],
		[768, 1024],
		[1280, 640],
		[1440, 900],
		[1920, 1080],
		[2560, 1440],
	]) {
		const ceiling = height * 0.51;
		const atTime = (t) => flight(t, width, height, ceiling, 120);
		assert.ok(atTime(0).x > width);
		assert.ok(Math.abs(atTime(1.28).x - width) < 1e-6);
		assert.ok(Math.abs(atTime(17.28).x) < 1e-6);
		assert.equal(atTime(29).visible, false);
		assert.notEqual(atTime(8).scale, atTime(42).scale);
		for (let t = 0; t < 102; t += 0.04) {
			const f = atTime(t);
			if (f.x >= 0 && f.x <= width) assert.ok(f.y >= 132 && f.y <= ceiling + 0.001);
		}
	}
});
test('customisation keeps both seams and the outer margins equal', () => {
	for (const t of [0, 0.4, 0.7, 1]) {
		const [editor, photo, music] = config(t).panes;
		assert.equal(photo.tone, music.tone);
		assert.equal(photo.box.x - editor.box.x - editor.box.w, editor.gap);
		assert.equal(music.box.y - photo.box.y - photo.box.h, editor.gap);
		assert.equal(2560 - photo.box.x - photo.box.w, editor.gap);
	}
	assert.notEqual(config(0).panes[1].tone, config(1).panes[1].tone);
});

test('the Field can cross the sides without covering the caption below', () => {
	for (let i = 0; i <= 300; i++) {
		for (const { box } of field(i / 300).panes) assert.ok(box.y + box.h <= 1440);
	}
});
