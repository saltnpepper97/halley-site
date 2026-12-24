// These properties are described in the rules and motion guides, outside
// the annotated sample. Check each name against its own source.
export function supplement(doc) {
	const rules = doc('window-rules');
	const fields = {
		'match-all': ['true', 'Match every window.'],
		border: ['true, false', 'Follow the global border or hide its stroke.'],
		'corner-radius': ['0 to 256', 'Set the content and border radius in logical pixels.'],
		shadow: ['true, false', 'Override global shadow visibility.'],
		'open-on-output': ['connector name', 'Choose the monitor at first map.'],
		'open-fullscreen': ['true, false', 'Enter fullscreen on opening.'],
		'open-maximized': ['true, false', 'Maximize on opening.'],
		'open-position': ['[X, Y]', 'Place the top left in signed Field units.'],
		'open-focused': ['true, false', 'Request or decline keyboard focus when opening.'],
		'block-screenshot': ['true, false', 'Exclude the window and popups from built-in screenshots.'],
		'block-screencast': ['true, false', 'Exclude the window and popups from portal shares.'],
	};
	const matchers = {
		'app-id': 'Application identifier.',
		title: 'Window title.',
		'is-transient': 'Has a parent window.',
		'at-startup': 'Within 60 seconds of session start.',
		'is-focused': 'Has keyboard focus. Live properties only.',
		'is-screencast-target': 'Is shared individually through the portal. Live properties only.',
	};
	for (const group of ['match', 'exclude'])
		for (const [key, text] of Object.entries(matchers))
			fields[group + '.' + key] = [
				key === 'app-id' || key === 'title' ? 'string, pattern or list' : 'true, false',
				text,
			];
	const rows = [];
	function add(path, pair, source, def = 'No override') {
		if (!source.includes(path.split('.').at(-1))) throw Error('Undocumented property ' + path);
		rows.push({ path, kind: pair[0], meaning: pair[1], value: def, optional: false });
	}
	for (const [key, pair] of Object.entries(fields)) add('rules.window-rule.' + key, pair, rules);
	add(
		'rules.layer-rule.block-screencast',
		['true, false', 'Exclude the layer and popups from portal shares.'],
		rules,
		'false',
	);
	for (const group of [
		'tiling',
		'browse',
		'carry',
		'animations.window-move',
		'animations.window-resize',
		'animations.window-open',
		'animations.window-close',
		'animations.workspace',
		'animations.pins',
		'animations.alt-tab',
		'animations.overlay',
	]) {
		const md = doc(group.split('.')[0]);
		for (const key of ['damping-ratio', 'stiffness'])
			add(
				group + '.' + key,
				[
					'number',
					key === 'stiffness'
						? 'Spring strength. Higher values settle faster.'
						: 'Controls spring overshoot. One is critically damped.',
				],
				md,
				key === 'stiffness' ? '800.0' : '1.0',
			);
	}
	add(
		'animations.window-open.motion',
		['easing, spring', 'Motion used to open a window.'],
		doc('animations'),
		'easing',
	);
	add(
		'animations.alt-tab.motion',
		['easing, spring', 'Motion used to open, step and close.'],
		doc('animations'),
		'easing',
	);
	return rows;
}
