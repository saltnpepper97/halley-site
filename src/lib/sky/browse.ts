import { rect } from './tiling.ts';
import { ease, mix, type Scene, type Pane } from './motion.ts';

// Most recently used first. The active editor is visible and excluded.
const away = [
	{ app: 'term', title: 'Pictures', workspace: 2, home: rect(-1300, 260, 1050, 900) },
	{ app: 'photo', title: 'Moon.png', workspace: 3, home: rect(2610, -1220, 1110, 1030) },
	{ app: 'music', title: 'Moonrise', workspace: 4, home: rect(2990, 1010, 980, 610) },
];
const active = rect(158, 115, 1150, 1210);
const landing = { ...away[1].home, x: active.x + active.w + 16, y: 205 };
export function mosaic(query: string) {
	const matches = away.filter((w) => w.title.toLowerCase().includes(query.toLowerCase()));
	const gap = 28;
	const ratios = matches.map((w) => w.home.w / w.home.h);
	const h = Math.min(
		1440 * 0.42,
		(2560 * 0.88 - (matches.length - 1) * gap) / ratios.reduce((a, b) => a + b, 0),
	);
	let x = (2560 - ratios.reduce((a, b) => a + b * h, 0) - (matches.length - 1) * gap) / 2;
	return matches.map((w, i) => {
		const box = rect(x, (1440 - h) / 2 - 32, h * ratios[i], h);
		x += box.w + gap;
		return { ...w, box };
	});
}
export function browse(t: number): Scene {
	const enter = ease(t, 0.05, 0.21),
		filter = ease(t, 0.36, 0.51),
		bring = ease(t, 0.62, 0.76),
		back = ease(t, 0.86, 0.99);
	const query = t < 0.36 ? '' : t < 0.47 ? 'm' : 'mo';
	const all = mosaic(''),
		match = mosaic(query),
		dim = enter - bring;
	const panes: Pane[] = [
		{ app: 'editor', box: active, focus: dim === 0 && (bring === 0 || back === 1) },
	];
	all.forEach(({ home, app, title, workspace, box }) => {
		const target = match.find((w) => w.app === app);
		const chosen = app === 'photo';
		const from = mix(home, box, enter);
		const found = mix(from, target?.box ?? home, filter);
		const current = mix(mix(found, chosen ? landing : home, bring), home, back);
		if (
			current.x + current.w <= 0 ||
			current.x >= 2560 ||
			current.y >= 1440 ||
			current.y + current.h <= 0
		)
			return;
		const selected = match[0]?.app === app;
		panes.push({
			app,
			box: current,
			scale: current.w / home.w,
			layer: selected ? 4 : 3,
			highlight: query.length,
			focus: selected && back === 0,
			title: enter === 1 && bring === 0 && target ? title + ' · ' + workspace : undefined,
		});
	});
	return {
		panes,
		keys: t < 0.36 ? 'Mod B' : t < 0.62 ? query : t < 0.86 ? 'Enter' : 'Mod Shift B',
		dim,
		query,
		count: match.length,
	};
}
