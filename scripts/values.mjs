// Concise labels for grouped examples whose comment covers multiple keys.
export const help = {
	borders: 'Override the global border policy for the zoom indicator.',
	VARIABLE: 'Set a variable for newly launched applications. See [permissions for tools](configuration.md#permissions-for-tools) for `HALLEY_ALLOW_` variables.',
	once: 'Run this shell command when a native session starts. Repeat for more commands.',
	'on-reload': 'Run this command after each valid reload.',
	NAME: 'Name a cubic Bézier curve with four control coordinates.',
	'workspace-names': 'Name the workspaces on this connector in order.',
	height: 'Set the vertical size in pixels.',
	width: 'Set the horizontal size in pixels.',
	'repeat-delay': 'Wait this many milliseconds before a held key repeats.',
	'focus-monitor-delay-ms':
		'Wait for the pointer to stay on the new monitor this long before switching focus.',
	variant: 'Select the XKB layout variant.',
	options: 'Pass options to XKB.',
	model: 'Choose the XKB keyboard model.',
	'touch-passthrough': 'Forward touch input to the client.',
	'pan-momentum': 'Keep panning after the gesture ends.',
	'pan-decay-rate': 'How quickly a moving pan slows down.',
	'flick-min-px-per-s': 'Minimum speed for a flick, in pixels per second.',
	'natural-scroll': 'Reverse the scroll direction.',
	'scroll-button-lock': 'Toggle scrolling with a click instead of holding the button.',
	'left-handed': 'Swap the primary and secondary buttons.',
	'middle-emulation': 'Press both buttons together for a middle click.',
	tap: 'Tap to click.',
	drag: 'Tap and hold to drag.',
	'drag-lock': 'Keep dragging when a finger briefly lifts.',
	'disabled-on-external-mouse': 'Disable the touchpad when an external mouse is present.',
	'accel-speed': 'Adjust pointer acceleration.',
	'scroll-button': 'Linux button code used for scrolling.',
	'map-to-output': 'Route touches to this connector.',
	'calibration-matrix': 'Transform touch coordinates with a row-major 2 by 3 matrix.',
	'show-buttons': 'Show window controls in the titlebar.',
	'show-icons': 'Show the app icon beside its title.',
	'show-title': 'Display the window title.',
	'icon-gap': 'Space between the icon and the title.',
	'title-max-width': 'Shorten title text beyond this width.',
	'button-icon-size': 'Size of the symbol inside each window control.',
	directory: 'Save screenshots in this directory.',
	family: 'Font family for compositor text.',
	'font.size': 'Default text size for compositor elements.',
	'border-size': 'Thickness of the border.',
	accent: 'Highlight selections and actions.',
	error: 'Colour used to signal errors.',
	position: 'Anchor the overlay to this part of the monitor.',
	'hold-duration-ms': 'Keep the indicator visible this long before fading.',
	background: 'Draw a surface behind the indicator.',
	opacity: 'How opaque the surface is. Zero makes it transparent.',
	path: 'Load this image relative to the config file or from an absolute path.',
	intensity: 'Strength of the wallpaper effect.',
	shader: 'Use the bundled space shader or a fragment shader file.',
	'accent-colour': 'Second colour used by the wallpaper shader.',
	'app-id': 'Match the Wayland app ID or X11 window class.',
	title: 'Match the window title.',
	blur: 'Apply backdrop blur to matching surfaces.',
	'spawn-placement': 'Select the initial location for a new window.',
	namespace: 'Match the layer-shell namespace.',
	layer: 'Match surfaces on this layer.',
	'resize-step': 'Field units per press of a resize key.',
	'min-window-height': 'Smallest resize height, subject to the application minimum.',
	'delay-ms': 'Time a dragged window must press against the edge before panning.',
	speed: 'Pan speed in screen pixels per second.',
	'field.zoom-fit.margin': 'Pixels kept clear around the fitted windows.',
	min: 'Smallest zoom factor. A value of 0.1 means 10%.',
	corner: 'Where the pin badge sits on the window.',
	'field.pins.size': 'Scale of the pin badge and hidden count.',
	'hidden-corner': 'Corner used for the hidden pin count.',
	'hidden-margin': 'Inset of the hidden count from the monitor edge.',
	step: 'Change in zoom per key press.',
	'smooth-rate': 'Rate of continuous zoom.',
	bounce: 'Allow a slight overshoot while restoring windows.',
	'background-opacity': 'Opacity of the surface behind the app icon.',
	'search-grow-ms': 'Keep search enlarged this long after typing.',
	'blur-radius': 'How far the shadow softens.',
	spread: 'Expand the shadow before blurring.',
	motion: 'Choose a fixed time curve or a spring.',
	curve: 'Shape the change in speed during the transition.',
	'damping-ratio': 'Control overshoot. A value of 1 is critically damped.',
	stiffness: 'Larger values pull towards the target more quickly.',
	distance: 'Screen pixels travelled during the animation.',
	'offset-x': 'Horizontal displacement from the anchor.',
	'offset-y': 'Vertical displacement from the anchor.',
	radius: 'Round the corners by this many pixels.',
	'icon-size': 'Size of the application icon.',
};
export function details(path) {
	const key = path.split('.').at(-1);
	if (help[path] || help[key]) return help[path] || help[key];
	if (key === 'enabled')
		return 'Turn ' + path.split('.').slice(0, -1).join(' / ').replaceAll('-', ' ') + ' on or off.';
	if (key.endsWith('-ms'))
		return (
			'Time in milliseconds for ' +
			(key === 'duration-ms' ? path.split('.').at(-2) : key.replace('-duration-ms', '')).replaceAll(
				'-',
				' ',
			) +
			'.'
		);
	if (/swipe|hold-/.test(key)) return 'Run this action for the specified gesture and finger count.';
	if (/colour|light-|dark-/.test(key))
		return (
			'Set the ' +
			key.replace(/colour-?/, '').replaceAll('-', ' ') +
			' colour.'.replace('colour colour', 'colour')
		);
	return '';
}
export function documented(doc) {
	const rows = new Map();
	for (const key of ['tiling', 'carry', 'browse', 'decay', 'effects', 'attention']) {
		const source = key === 'attention' ? doc('workspaces').split('## When an app wants attention')[1] : doc(key);
		const table = source.split('| Setting |')[1].split('\n\n')[0];
		for (const line of table.split('\n').slice(2)) {
			const [, name, kind, def, meaning] = line.split('|').map((c) => c.trim());
			if (!name || !kind) continue;
			// Workspaces groups the three motion settings in one row.
			if (key === 'attention' && name.includes(',')) {
				const defaults = def.split(', ');
				name.split(', ').forEach((setting, i) => {
					rows.set('attention.' + setting.replaceAll('`', ''), { kind, def: defaults[i], meaning });
				});
				continue;
			}
			rows.set((key === 'effects' ? 'effects.blur' : key) + '.' + name.replaceAll('`', ''), {
				kind,
				def: meaning ? def : null,
				meaning: meaning || def,
			});
		}
	}
	return rows;
}
