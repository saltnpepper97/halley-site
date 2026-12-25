import test from 'node:test';
import assert from 'node:assert/strict';
import { around, withTile, frames, dropped, rect } from '../src/lib/sky/tiling.ts';
// Corresponding fixtures in halley-core/src/tiling/tests.rs.
const room = (w, h) => ({ gap: 10, area: rect(0, 0, w, h) });
const r = room(1610, 1010),
	limits = [6, 400, 300];
function grown(n, space = r) {
	let l = { order: [] };
	for (let i = 1; i <= n; i++) l = withTile(l, i, null, space, limits);
	return l;
}
const show = (l, space = r) => [...frames(l, space)].map(([i, b]) => [i, b.x, b.y, b.w, b.h]);
test('longer side, age tie, focus and fallback', () => {
	assert.deepEqual(show(grown(1)), [[1, 0, 0, 1610, 1010]]);
	assert.deepEqual(show(grown(2)), [
		[1, 0, 0, 800, 1010],
		[2, 810, 0, 800, 1010],
	]);
	assert.deepEqual(show(grown(3)), [
		[1, 0, 0, 800, 1010],
		[2, 810, 0, 800, 500],
		[3, 810, 510, 800, 500],
	]);
	assert.deepEqual(show(withTile(grown(2), 3, 1, r, limits)), [
		[1, 0, 0, 800, 500],
		[3, 0, 510, 800, 500],
		[2, 810, 0, 800, 1010],
	]);
	assert.deepEqual(show(withTile(grown(3), 4, 3, r, [6, 300, 300]))[2], [3, 810, 510, 395, 500]);
	assert.deepEqual(show(withTile(grown(3), 4, 3, r, limits)), show(grown(4)));
	assert.equal(withTile(grown(4), 5, null, r), undefined);
	assert.equal(withTile(grown(4), 1, null, r), undefined);
	const wide = room(3440, 1000);
	assert.deepEqual(
		show(grown(3, wide), wide).map((v) => v[3]),
		[1140, 1140, 1140],
	);
});
test('six tiles fit at 1080p with the default gaps and minimums', () => {
	const space = { area: rect(20, 20, 1880, 1040), gap: 20 };
	let layout = { order: [] };
	for (let id = 1; id <= 6; id++) {
		layout = withTile(layout, id, null, space);
		assert.ok(layout);
	}
	assert.equal(frames(layout, space).size, 6);
	assert.equal(withTile(layout, 7, null, space), undefined);
});
test('spatial fill and minimums', () => {
	assert.deepEqual(
		show(
			around(
				[
					[1, 900, 700],
					[2, 1000, 200],
					[3, 100, 400],
				],
				r,
			),
		).map((v) => v[0]),
		[3, 2, 1],
	);
	assert.equal(frames(grown(2), { ...r, least: { 1: [900, 10] } }).get(2).w, 700);
});
test('drop centre, side, monitor edge, self, gap, outside and newcomer', () => {
	const drop = (id, x, y) => dropped(grown(3), id, x, y, rect(-20, -20, 1650, 1050), r);
	assert.deepEqual(
		show(drop(2, 400, 500)).map((v) => v[0]),
		[2, 1, 3],
	);
	assert.deepEqual(
		show(drop(2, 400, 900)).map((v) => v[0]),
		[1, 2, 3],
	);
	assert.deepEqual(
		show(drop(3, -18, 500)).map((v) => v[0]),
		[3, 1, 2],
	);
	for (const [x, y] of [
		[1200, 200],
		[805, 500],
		[5000, 500],
	])
		assert.equal(drop(2, x, y), undefined);
	assert.equal(show(drop(9, 400, 600)).length, 4);
});
