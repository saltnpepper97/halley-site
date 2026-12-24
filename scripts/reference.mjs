// Rune's reference uses commented blocks for overrides. Track block boundaries
// in both kinds of examples, without interpreting prose as configuration.
import { details, documented } from './values.mjs';
const choices = {
	'field.zoom.min': '0.05 to 1',
	'field.zoom.step': '1.001 to 8',
	'field.zoom.smooth-rate': '0.1 to 120',
	'font.size': '6 to 96',
	'decorations.titlebars.height': '1 to 96',
	'decorations.titlebars.text-size': '1 to 96',
	'decorations.titlebars.padding': '0 to 96',
	'decorations.titlebars.icon-size': '8 to 64',
	'decorations.titlebars.icon-gap': '0 to 96',
	'decorations.titlebars.button-icon-size': '8 to 64',
	'overlays.border-size': '0 to 64',
	'overlays.zoom-indicator.radius': '0 to 256',
	'overlays.zoom-indicator.text-size': '6 to 96',
	'animations.pins.distance': '0 to 2000',
	'animations.overlay.duration-ms': '0 to 2000',

	'workspaces.count': '1 to 10',
	'view.output.workspaces': '1 to 10',
	'workspaces.names': 'list of names',
	'drag-threshold': '0 to 100',
	'field.pins.size': '0.5 to 3',
	'hidden-corner': 'top-left, top-right, bottom-left, bottom-right',
	'close-restore-pan': 'never, if-offscreen, always',
	'accel-speed': '−1 to 1',
	'compositor-scope': 'empty-field, global',
	'scroll-pan': 'empty-field, off',
	modifier: 'mod, off or modifier name',
	'tap-button-map': 'left-right-middle, left-middle-right',
	'overlays.borders': 'meaningful, true, false',
	position: 'top-left, top-center, top-right, bottom-left, bottom-center, bottom-right',
	method: 'dual-kawase, gaussian, box',
	'spawn-placement': 'viewport-center, cursor, center, adjacent, app',
	layer: 'background, bottom, top, overlay',
	'window-rule-mode': 'compose or omit for first match',
	'animations.window-open.type': 'rise, unfold, center-out, fade, launch',
	'animations.window-close.type': 'sink, fold, shrink, fade, retract',
	'title-max-width': '16 to 4096',
	opacity: '0 to 1',
	'animations.curves.NAME': '[x1, y1, x2, y2]',
	'wallpaper.shader': 'space or shader file',

	'focus-mode': 'click, hover',
	'carry-side': 'left, right, top, bottom',
	side: 'left, right, top, bottom',
	transform: '0, 90, 180, 270',
	vrr: 'off, on, auto',
	motion: 'spring, easing',
	mod: 'super, alt, ctrl, shift or a side-specific modifier',
	'button-position': 'left, right',
	'title-position': 'left, center, right',
	'accel-profile': 'adaptive, flat',
	'scroll-method': 'none, two-finger, edge, on-button-down',
	'click-method': 'clickfinger, button-areas',
	fit: 'cover, contain, stretch',
	'wallpaper.mode': 'none, classic, field-shader',
	curve: '[built-in or custom curve](animations.md#your-own-curves), or four numbers',
	'open-on-workspace': 'number or name',
	'app-id': 'string, pattern or list',
	title: 'string or pattern',
	namespace: 'string, pattern or list',
	'pinch-scope': 'empty-field, global',
	'calibration-matrix': 'six numbers',
	corner: 'top-left, top-right',
};
export function reference(source) {
	const rows = new Map(),
		stack = [];
	let notes = [];
	for (let raw of source.split('\n')) {
		const optional = raw.trimStart().startsWith('#');
		let line = raw.trim().replace(/^# ?/, '').trim();
		if (!line) {
			notes = [];
			continue;
		}
		if (line === 'end') {
			stack.pop();
			notes = [];
			continue;
		}
		if (/^(?:[a-z][\w-]*|"[^"]+"):$/.test(line)) {
			stack.push(line.startsWith('"') ? 'DEVICE' : line.slice(0, -1));
			notes = [];
			continue;
		}
		const m = line.match(/^([\w-]+)\s+((?:r?"[^"]*"|\[.*\]|true|false|-?[\d.]+))\s*(?:#\s*(.*))?$/);
		if (!m || !stack.length) {
			if (optional) notes.push(line);
			continue;
		}
		let [, name, value, inline] = m;
		if (stack[0] === 'env') name = 'VARIABLE';
		if (stack.includes('curves')) name = 'NAME';
		const path = [...stack, name].join('.');
		const kind =
			choices[path] ??
			choices[name] ??
			(/^true|false$/.test(value)
				? 'true, false'
				: value.startsWith('[')
					? 'list'
					: value.startsWith('"#')
						? 'hex colour'
						: value.startsWith('"')
							? 'quoted text'
							: 'number');
		const meaning = [...notes, inline].filter(Boolean).join(' ');
		notes = [];
		const old = rows.get(path);
		if (!old || (old.optional && !optional))
			rows.set(path, { path, kind, value, optional, meaning: meaning || old?.meaning || '' });
	}
	return [...rows.values()];
}
export function tables(rows, doc) {
	const info = documented(doc);

	return [...new Set(rows.map((r) => r.path.split('.')[0]))]
		.map((group) => {
			const list = rows.filter((r) => r.path.startsWith(group + '.'));
			const body = list
				.map(({ path, kind, value, optional, meaning }) => {
					const row = info.get(path);
					if (/^field.pins.(background-)?colour$/.test(path)) kind = 'auto, light, dark or hex';
					if (/^overlays.*colour$/.test(path) && value === '"auto"')
						kind = 'auto, system, light, dark or hex';
					if (/gestures.*(swipe-.*-\d|hold-\d)$/.test(path)) kind = 'action name';
					const fallback =
						path.startsWith('input.') && !path.startsWith('input.gestures')
							? 'Device default'
							: path === 'view.output.name'
								? 'Connector name'
								: path === 'rules.window-rule-mode'
									? 'First match'
									: path === 'rules.window-rule.spawn-placement'
										? 'viewport-center'
										: 'Unset';
					if (path.startsWith('animations.alt-tab.') && path.endsWith('-ms')) kind = '0 to 2000';
					const inherit =
						path === 'decorations.titlebars.text-size'
							? 'font.size'
							: path.startsWith('overlays.zoom-indicator.') && optional && !path.endsWith('text-size')
								? 'Shared overlay value'
								: null;
					const def =
						inherit ??
						row?.def ??
						(optional || path === 'view.output.name' ? fallback + '. Example ' : '') + '`' + value + '`';
					const note = row?.meaning || meaning || details(path);
					if (!note) throw Error('Missing explanation: ' + path);
					return (
						'| `' +
						path +
						'` | ' +
						(row?.kind || kind) +
						' | ' +
						def +
						' | ' +
						note.replaceAll('|', '\\|') +
						' |'
					);
				})
				.join('\n');
			return '## ' + group + '\n\n| Setting | Accepts | Default | Meaning |\n|---|---|---|---|\n' + body;
		})
		.join('\n\n');
}
