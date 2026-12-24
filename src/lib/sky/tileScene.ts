import { around, withTile, frames, rect, dropped } from './tiling.ts';
import { ease, mix, screen, zoom, type Scene } from './motion.ts';
const room = { area: rect(20, 20, 2520, 1400), gap: 20 };
const loose = [
	rect(80, 110, 1040, 1190),
	rect(994, 80, 1320, 715),
	rect(960, 765, 1030, 610),
	rect(1840, 620, 630, 635),
];
const pair = around(
	[
		[0, 600, 705],
		[1, 1654, 438],
	],
	room,
);
const three = withTile(pair, 2, 1, room)!;
const four = withTile(three, 3, 2, room)!;
const swap = dropped(four, 3, 1900, 330, screen, room)!;
const stages = [pair, three, four, swap].map((l) => frames(l, room));
export function tileScene(t: number): Scene {
	const steps = [ease(t, 0.06, 0.21), ease(t, 0.27, 0.39), ease(t, 0.45, 0.57), ease(t, 0.64, 0.76)];
	const exit = ease(t, 0.84, 0.98);
	const focus = t < 0.27 ? 1 : t < 0.45 ? 2 : 3;
	return {
		keys: t < 0.27 || t >= 0.84 ? 'Mod G' : t < 0.45 ? 'Mod T' : t < 0.64 ? 'Enter' : 'Mod Shift ↑',
		panes: ['editor', 'web', 'term', 'photo'].slice(0, focus + 1).map((app, i) => {
			let box = loose[i];
			// Free windows start slightly zoomed out. Opening a client scales its
			// native buffer. Actual tile resizes reflow the content inside its frame.
			const camera = 1 - 0.12 * (1 - steps[0] + exit);
			let scale = camera;
			stages.forEach((s, j) => {
				const dest = s.get(i);
				if (!dest) return;
				if (i > 1 && !stages[j - 1].has(i)) {
					box = zoom(dest, 0);
					if (steps[j] < 1) scale = Math.max(0.001, steps[j]);
				}
				box = mix(box, dest, steps[j]);
			});
			box = mix(box, loose[i], exit);
			return {
				app,
				elevation: 1 - steps[0] + exit,
				scale,
				typed:
					i === 2 ? 'xdg-open moon.png'.slice(0, Math.max(0, Math.floor((t - 0.365) * 210))) : undefined,
				box,
				focus: i === focus,
			};
		}),
	};
}
