import { rect, type Rect } from './tiling.ts';
import { mix, ease, zoom, type Scene, type Pane } from './motion.ts';

function pane(app: string, box: Rect, focus = false, scale = 1): Pane {
	return { app, box, focus, scale };
}
function slide(f: Rect, n: number) {
	return { ...f, x: f.x + 2560 * n };
}
function visible(p: Pane) {
	return p.box.x < 2560 && p.box.x + p.box.w > 0;
}

export function field(t: number): Scene {
	const pan = ease(t, 0.06, 0.47),
		k = 1 - 0.405 * ease(t, 0.42, 0.9);
	const world: [string, Rect][] = [
		['photo', rect(-130, -95, 870, 800)],
		['web', rect(540, 115, 1230, 870)],
		['music', rect(2010, -60, 940, 445)],
		['editor', rect(1570, 432, 1160, 1000)],
		['term', rect(185, 832, 1150, 600)],
	];
	return {
		keys: t < 0.42 ? 'Drag' : 'Mod −',
		panes: world
			.map(([app, f]) => pane(app, zoom(slide(f, 0.08 - 0.16 * pan), k, 1280, 720), app === 'term', k))
			.filter(visible),
	};
}
export function workspaces(t: number): Scene {
	const shift = ease(t, 0.1, 0.38) - ease(t, 0.68, 0.95);
	return {
		keys: t < 0.68 ? 'Mod 2' : 'Mod 1',
		panes: [
			pane('editor', slide(rect(190, 95, 1200, 1250), -shift)),
			pane('term', slide(rect(1210, 570, 1160, 730), -shift), true),
			pane('web', slide(rect(390, 160, 1750, 1120), 1 - shift), true),
		].filter(visible),
	};
}
export function carry(t: number): Scene {
	const lift = 1 - (1 - Math.min(1, Math.max(0, (t - 0.07) / 0.25))) ** 3,
		shift = ease(t, 0.39, 0.63),
		drop = ease(t, 0.71, 0.96);
	const home = rect(1050, 355, 980, 790);
	const thumb = zoom(home, 260 / home.w);
	const box = mix(
		mix(home, { ...thumb, x: 2286, y: 720 - thumb.h / 2 }, lift),
		rect(790, 325, 980, 790),
		drop,
	);
	return {
		keys: t < 0.38 ? 'Mod C' : t < 0.7 ? 'Mod 2' : 'Mod Shift C',
		drawer: lift - drop,
		panes: [
			pane('web', slide(rect(95, 105, 1590, 1140), -shift), lift === 1),
			pane('editor', slide(rect(55, 115, 805, 1160), 1 - shift), drop === 0),
			{ ...pane('photo', box, !lift || drop === 1, box.w / home.w), layer: 3, thumbnail: lift - drop },
		].filter(visible),
	};
}
export function pins(t: number): Scene {
	const pan = ease(t, 0.14, 0.54),
		shift = ease(t, 0.58, 0.91),
		k = 1 - pan * 0.26;
	return {
		keys: t < 0.14 ? 'Mod P' : t < 0.57 ? 'Drag' : 'Mod 2',
		panes: [
			pane('web', slide(zoom(rect(110, 155, 1430, 980), k, 0, 0), -shift - pan * 0.024), false, k),
			pane('term', slide(zoom(rect(1370, 850, 1140, 570), k, 0, 0), -shift - pan * 0.024), false, k),
			pane('editor', slide(rect(215, 100, 1250, 1250), 1 - shift)),
			{ ...pane('music', rect(1440, 112, 1000, 485), true), pin: t >= 0.1 },
		].filter(visible),
	};
}
export function decay(t: number): Scene {
	const restore = ease(t, 0.8, 0.9);
	const card = ease(t, 0.32, 0.61) - restore;
	const quiet = (app: string, box: Rect) => ({
		...pane(app, zoom(box, 1 - 0.38 * card), false, 1 - 0.38 * card),
		card,
	});
	return {
		keys: t < 0.8 ? 'Typing' : 'Mouse',
		pointer: restore,
		panes: [
			quiet('photo', rect(0, 0, 650, 685)),
			quiet('music', rect(1380, 60, 1130, 570)),
			pane('editor', rect(505, 435, 870, 1000)),
			{
				...pane('term', rect(1250, 690, 1290, 715), true),
				typed: 'halleyctl workspace list'.slice(0, Math.floor(t * 34)),
			},
		],
	};
}
export function config(t: number): Scene {
	const radius = Math.round(10 + 54 * ease(t, 0.1, 0.37));
	const tone = t < 0.39 ? 'unfocused' : t < 0.52 ? 'copper' : 'apricot';
	const gap = Math.round(20 + 68 * ease(t, 0.54, 0.87));
	const width = (2560 - 3 * gap) / 2,
		height = (1440 - 3 * gap) / 2;
	return {
		keys: 'halley.rune',
		panes: [
			pane('config', rect(gap, gap, width, 1440 - 2 * gap), true),
			pane('photo', rect(width + gap * 2, gap, width, height)),
			pane('music', rect(width + gap * 2, height + gap * 2, width, height)),
		].map((p) => ({ ...p, radius, gap, tone })),
	};
}
