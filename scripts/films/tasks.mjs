import { rail } from './rail.mjs';
import { rect as r } from '../../src/lib/sky/tiling.ts';
import { ease, mix, zoom } from '../../src/lib/sky/motion.ts';
import { tileScene } from '../../src/lib/sky/tileScene.ts';
import { carry, decay, workspaces } from '../../src/lib/sky/scenes.ts';
import { browse } from '../../src/lib/sky/browse.ts';

const win = (app, box, focus = false) => ({ app, box, focus });
const at = (t, start, d = 0.55) => ease(t, start, start + d);
const move = (box, x, y = 0) => ({ ...box, x: box.x + x, y: box.y + y });
// Beats specify seconds, narration, keys and how long to hold the keycaps.
function shot(t, beats, panes, extra = {}) {
	const [start, text, key = '', hold = 1.35] = beats.findLast(([s]) => s <= t);
	return { text, key: t < start + hold ? key : '', panes, ...extra };
}
function tiling(t) {
	const tiles = tileScene(0.06 + 0.15 * at(t, 1.6) + 0.06 * Number(t >= 3.8) + 0.12 * at(t, 3.8));
	const swap = at(t, 6.2),
		off = at(t, 9);
	const floating = tileScene(1).panes;
	const panes = tiles.panes.map((p, i) => ({
		...p,
		typed: '',
		box: mix(i && swap ? mix(p.box, tiles.panes[3 - i].box, swap) : p.box, floating[i].box, off),
		elevation: p.elevation + off,
	}));
	return shot(
		t,
		[
			[0, 'Two floating windows'],
			[1.6, 'Share the screen', 'Mod G'],
			[3.8, 'Split the active tile', 'Mod T'],
			[6.2, 'Trade places', 'Mod Shift ↑'],
			[9, 'Return to floating', 'Mod G'],
		],
		panes,
	);
}
function field(t) {
	const drag = at(t, 1.6, 0.75),
		pan = at(t, 4.4, 0.75),
		k = 1 - (1 - 1 / 1.1 ** 4) * at(t, 6.3, 0.86);
	const view = (b) => zoom(move(b, -680 * pan), k, 1280, 720);
	const pointer = [
		1300 - 115 * drag + 1180 * at(t, 3.4, 0.56) - 680 * pan,
		254 + 280 * drag + 590 * at(t, 3.4, 0.56),
		(drag > 0 && drag < 1) || (pan > 0 && pan < 1),
	];
	return shot(
		t,
		[
			[0, 'A window on the Field'],
			[1.6, 'Drag the photo', 'Mod Drag'],
			[4.4, 'Drag empty space', 'Drag'],
			[6.3, 'Zoom out four steps', 'Mod −'],
			[9, 'All three in view'],
		],
		[
			win('web', view(r(100, 120, 1170, 930))),
			win('music', view(r(2600, 210, 1070, 530))),
			win('photo', view(move(r(1140, 210, 1000, 850), -115 * drag, 280 * drag)), true),
		],
		{ pointer },
	);
}
function spaces(t) {
	const f = at(t, 2),
		back = at(t, 4.5),
		send = at(t, 7),
		follow = at(t, 9.5);
	const panes = workspaces(0).panes;
	for (const pane of panes) pane.box = move(pane.box, -2560 * (f - back));
	const web = win('web', r(2680 - 2560 * (f - back + follow), 120, 1100, 1030), f > back);

	// Sending leaves the workspace in view. Following is a separate action.
	if (t >= 7) {
		panes[1].box = move(panes[1].box, 2560 * (send - follow));
		panes[0].box = move(panes[0].box, -2560 * follow);
		panes[0].focus = !follow;
		panes[1].focus = !!follow;
	}
	panes.unshift(web);
	return shot(
		t,
		[
			[0, 'Two monitors'],
			[2, 'Switch only the left', 'Mod 2'],
			[4.5, 'Back to the first', 'Mod 1'],
			[7, 'Send the terminal', 'Mod Shift 2'],
			[9.5, 'Follow it to 2', 'Mod 2'],
		],
		panes,
		{ second: true, space: f - back + follow > 0.5 ? 2 : 1 },
	);
}
function travel(t) {
	const lift = Math.max(0, Math.min(1, (t - 1.7) / 0.28)),
		shift = at(t, 5),
		drop = at(t, 8.3);
	const scene = carry(0.07 + 0.25 * lift + 0.31 * shift + 0.33 * drop);
	for (const p of scene.panes) {
		if (p.app === 'photo') p.box.x += 404 * (1 - lift) ** 3;
		if (p.app === 'web') p.box.w = 1390;
		if (p.app === 'editor') p.box.w = 725;
	}
	return shot(
		t,
		[
			[0, 'Take the photo along'],
			[1.7, 'Pick up the photo', 'Mod C'],
			[3.2, 'It stays in the drawer'],
			[5, 'Switch workspace', 'Mod 2'],
			[8.3, 'Put it down here', 'Mod Shift C'],
		],
		scene.panes,
		{ drawer: scene.drawer, space: shift > 0.5 ? 2 : 1 },
	);
}
function find(t) {
	const scene = browse(
		0.05 +
			0.16 * at(t, 1.5) +
			0.15 * Number(t >= 4) +
			0.15 * at(t, 4, 0.6) +
			0.11 * Number(t >= 6.5) +
			0.14 * at(t, 6.5) +
			0.1 * Number(t >= 9.5) +
			0.13 * at(t, 9.5),
	);
	return shot(
		t,
		[
			[0, 'Find a hidden photo'],
			[1.5, 'Only out of sight', 'Mod B'],
			[4, 'Filter by title', scene.query.toUpperCase().slice(-1)],
			[6.5, 'Bring it here', 'Enter'],
			[9.5, 'Send it back', 'Mod Shift B'],
		],
		scene.panes,
		{
			dim: scene.dim,
			query: scene.query,
			count: scene.count,
			total: browse(0).count,
			// The second letter arrives at 4.4s. Hold the swell for another 500ms.
			swell: at(t, 4, 0.26) - at(t, 4.9, 0.26),
		},
	);
}
function pins(t) {
	const pan = at(t, 4, 0.8),
		k = 1 - (1 - 1 / 1.1 ** 4) * at(t, 6, 0.9),
		shift = at(t, 8.5);
	const pin = r(1390, 128, 1120, 540);
	return shot(
		t,
		[
			[0, 'Keep music in reach'],
			[1.5, 'Pin the player', 'Mod P'],
			[4, 'Pan the Field', 'Drag'],
			[6, 'Zoom out', 'Mod −'],
			[8.5, 'Switch workspace', 'Mod 2'],
			[10.5, 'Release the pin', 'Mod P'],
		],
		[
			win('web', move(zoom(r(100, 260, 1310, 930), k, 1280, 720), 300 * pan - 2560 * shift)),
			win('photo', r(3060 - 2560 * shift, 230, 1160, 1050)),
			{ ...win('music', pin, true), pin: t >= 1.5 && t < 10.5 },
		],
		{ space: shift > 0.5 ? 2 : 1, pointer: [410 + 300 * pan, 1270, pan > 0 && pan < 1] },
	);
}
function recent(t) {
	const steps = [
		[1.5, 1],
		[3.5, 1],
		[5.5, 1],
		[7.5, -1],
	];
	const release = 9.5,
		commit = t >= release;
	const recent = [
		win('web', r(860, 180, 1200, 1030), !commit),
		win('term', r(1590, 570, 890, 790)),
		win('photo', r(480, 470, 950, 890), commit),
		win('music', r(110, 70, 1010, 720)),
		win('editor', r(1460, 70, 810, 1040)),
	];
	const [web, term, photo, music, editor] = recent;
	return shot(
		t,
		[
			[0, 'Hold Alt', 'Alt', 1.5],
			[1.5, 'Preview the terminal', 'Alt Tab', 0.55],
			[2.05, 'Preview the terminal', 'Alt', 1.45],
			[3.5, 'Next, the photo', 'Alt Tab', 0.55],
			[4.05, 'Next, the photo', 'Alt', 1.45],
			[5.5, 'Next, the player', 'Alt Tab', 0.55],
			[6.05, 'Next, the player', 'Alt', 1.45],
			[7.5, 'Back to the photo', 'Alt Shift Tab', 0.55],
			[8.05, 'Back to the photo', 'Alt', 1.45],
			[release, 'Release Alt'],
			[10.5, 'The photo comes forward'],
		],
		commit ? [editor, music, term, web, photo] : [editor, music, photo, term, web],
		{
			rail: rail(t, recent, steps, release),
			pointer: [1930 - 650 * at(t, release, 0.22), 440 + 280 * at(t, release, 0.22)],
		},
	);
}
function fit(t) {
	const out = at(t, 1.5, 0.85) - at(t, 4, 0.6) + at(t, 6, 0.8),
		go = at(t, 9, 0.85);
	const scale = 1 - (1 - 2464 / 4600) * out;
	const view = (b) => move(zoom(b, scale, 1280, 720), -1500 * scale * out);
	return shot(
		t,
		[
			[0, 'One window in view'],
			[1.5, 'See the whole Field', 'Mod O'],
			[4, 'Return to the start', 'Esc'],
			[6, 'Look again', 'Mod O'],
			[9, 'Centre the photo', 'Click'],
		],
		[
			win('web', mix(view(r(480, 160, 1600, 1120)), r(-2520, 160, 1600, 1120), go), !go),
			win('photo', mix(view(r(3480, 160, 1600, 1120)), r(480, 160, 1600, 1120), go), !!go),
		],
		{ pointer: [1200 + 880 * at(t, 7.6, 0.8), 720, t >= 9 && t < 9.25] },
	);
}
function quiet(t) {
	const scene = decay(0.32 + 0.29 * at(t, 5, 1.5) + 0.19 * Number(t >= 9) + 0.1 * at(t, 9, 0.21));
	const typed = 'ls moon.png'.slice(0, Math.max(0, Math.floor((t - 1.6) * 5)));
	scene.panes[2].focus = t < 1.2;
	scene.panes[3].focus = t >= 1.2;
	scene.panes[3].typed = typed;
	scene.panes[2].box = r(290, 720, 900, 700);
	return shot(
		t,
		[
			[0, 'Decay is off by default'],
			[1.8, 'With Decay on, type', typed.endsWith(' ') ? 'Space' : typed.at(-1) || '', 2.2],
			[5, '45 seconds later'],
			[7, 'Two windows stay clear'],
			[9, 'Move the mouse'],
		],
		scene.panes,
		{ pointer: [2150 - 580 * at(t, 9, 0.65), 820 - 450 * at(t, 9, 0.65), t >= 1.2 && t < 1.42] },
	);
}
export const tasks = {
	tiling,
	field,
	workspaces: spaces,
	carry: travel,
	browse: find,
	pins,
	'alt-tab': recent,
	'zoom-fit': fit,
	decay: quiet,
};
