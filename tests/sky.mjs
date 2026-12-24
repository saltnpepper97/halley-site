import test from 'node:test';
import assert from 'node:assert/strict';
import { constellation } from '../src/lib/sky/constellation.ts';
import { direction } from '../src/lib/sky/navigation.ts';

function sky() {
	const groups = Array.from({ length: 24 }, () => {
		const line = { style: {} };
		return { style: {}, querySelector: () => line, line };
	});
	const figure = constellation({ querySelectorAll: () => groups });
	const paths = () =>
		groups
			.filter((g) => +g.style.opacity > 0)
			.map((g) => [g.style.translate, g.line.style.rotate, g.line.style.scale]);
	return { figure, groups, paths };
}

test('the figure settles, crossfades between stars and survives fast sweeps', () => {
	for (const width of [390, 2560, 7642]) {
		const { figure, groups, paths } = sky();
		const height = width === 390 ? 844 : width * 0.5625;
		figure.resize(width, height);
		const draw = (x, dt = 1 / 180) => figure.draw(width * x, height * 0.4, x, dt);
		draw(0.3, 10);
		const initial = paths();
		assert.ok(initial.length >= 3);
		for (let i = 0; i < 180; i++) draw(0.3);
		assert.deepEqual(paths(), initial);
		for (let i = 0; i < 720; i++) {
			const prev = groups.map((g) => +g.style.opacity);
			draw(0.5 + 0.35 * Math.cos(i / 40));
			groups.forEach((g, j) => assert.ok(Math.abs(+g.style.opacity - prev[j]) < 0.034));
			assert.ok(paths().length > 0);
		}
		for (let i = 0; i < 180; i++) draw(0.72);
		assert.notDeepEqual(paths(), initial);
		for (const [origin, angle, length] of paths()) {
			assert.match(origin, /px .*px$/);
			assert.match(angle, /deg$/);
			assert.ok(parseFloat(length) > 0);
		}
	}
});
test('navigation ignores jitter, reveals on a short reversal and resets at the top', () => {
	const next = direction();
	assert.deepEqual([0, 4, 36, 80, 79, 81, 70, 69, 78, 68, 101, 4].map(next), [
		false,
		false,
		true,
		true,
		true,
		true,
		true,
		false,
		false,
		false,
		true,
		false,
	]);
});
