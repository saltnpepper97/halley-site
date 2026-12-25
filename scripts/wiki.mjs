import { verify } from './verify.mjs';
import { readFileSync as read, writeFileSync as write } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { supplement } from './supplement.mjs';
import { tables, reference } from './reference.mjs';
const get = (f) => read((process.env.HALLEY_SOURCE || '../halley') + '/' + f, 'utf8');
const doc = (k) =>
	get('docs/' + k + '.md')
		.replace(/^# .*\n/, '')
		.trim();
const repo = 'https://github.com/saltnpepper97/halley/blob/main/';
const file = 'src/lib/wiki/guide.json';
const source = get('examples/halley.reference.rune');
const rows = [...reference(source), ...supplement(doc)];
const groups = {
	'Start here': {
		install: 'Install',
		login: 'First login',
		keys: 'Ten useful keys',
		upgrade: 'Moving from 0.9',
	},
	'Using Halley': {
		field: 'The Field',
		workspaces: 'Workspaces',
		tiling: 'Tiling',
		carry: 'Carry',
		browse: 'Browse',
		pins: 'Pins',
		'alt-tab': 'Alt+Tab',
		'zoom-fit': 'Zoom to fit',
		decay: 'Decay',
	},
	'Making it yours': {
		configuration: 'Config file',
		keybinds: 'Keybinds',
		decorations: 'Looks',
		animations: 'Animations',
		'window-rules': 'Window rules',
		wallpaper: 'Wallpaper',
		'window-shaders': 'Shaders',
		config: 'Config reference',
	},
	'Connecting things': {
		portal: 'Desktop portal',
		'ext-workspace-v1': 'Taskbars',
		scripting: 'Scripting',
		xwayland: 'XWayland',
		nix: 'NixOS',
	},
};
const names = Object.assign({}, ...Object.values(groups), {
	effects: 'Blur and shadows',
	fonts: 'Fonts',
	overlays: 'Overlays',
	'display-scale': 'Display scale',
	autostart: 'Autostart',
	'output-power': 'Output power',
	'window-control': 'Window control',
	'wayland-protocols': 'Wayland protocols',
});
const readme = get('README.md');
function part(a, b) {
	return readme
		.split('## ' + a + '\n')[1]
		.split('## ' + b + '\n')[0]
		.replace(/---\s*$/, '')
		.trim();
}
const code = (s) => '\n\n```rune\n' + s.trimEnd() + '\n```\n';
const starter = get('examples/halley.rune');
const keys = part('Essential Keybinds', 'Configuration').split('\n');
const permissions = doc('security').split('## Sensitive Wayland protocols')[1].split('## IPC resource limits')[0];
const custom = {
	'zoom-fit': doc('zoom-fit')
		.split('`apogee-open`')[0]
		.replace(' `apogee` and `overview` are older spellings of it.', ''),

	install:
		'## Arch Linux\n\nChoose [halley](https://aur.archlinux.org/packages/halley) for releases or [halley-git](https://aur.archlinux.org/packages/halley-git) for development from the AUR. Then continue to [first login](login.md).\n\n## Nix and NixOS\n\nWith flakes enabled, try a nested session. See [NixOS](nix.md) to install it system-wide.\n\n```sh\nnix run github:saltnpepper97/halley -- --winit\n```\n\n## From source\n\n' +
		part('Get Started', 'First Run').replace('#requirements', repo + 'README.md#requirements') +
		'\n\n[First login](login.md)',
	login:
		'Try `halley --winit` inside your current desktop first. For a native session, choose Halley in your display manager after installing the [session files](packaging.md), or run `halley --session` from a TTY.\n\n' +
		part('First Run', 'Using the Field') +
		'\n\nUse Super+T to open a terminal or Super+D for Fuzzel. Super+Shift+E asks you to confirm before leaving.\n\n[Learn the ten keys](keys.md) or [edit your config](configuration.md).',
	keys:
		'Mod means Super in a fresh config.\n\n' +
		[0, 1, 2, 3, 4, 5, 6, 7, 8, 14, 16, 18].map((i) => keys[i]).join('\n') +
		'\n\n[All keybinds and actions](keybinds.md)',
	pins:
		doc('field')
			.split('## Pinning')[1]
			.split('Camera zoom is always')[0]
			.trim()
			.replace(/^### /gm, '## ') +
		'\n\n## Settings\n' +
		code('field:\n' + source.match(/^  pins:[\s\S]*?^  end/m)[0] + '\nend'),
	upgrade:
		'Each monitor now has its own [workspaces](workspaces.md). Use [Tiling](tiling.md) to share the screen and [Browse](browse.md) to find a window. [Carry](carry.md) takes it with you. Tiling replaces Arrange. The separate overview is now [zoom to fit](zoom-fit.md) on Mod+O. For scripts use [halleyctl and events](scripting.md).\n\n## Add the missing keys\n\nHalley keeps your old file. A 0.9 config has no bindings for Browse, Carry or Tiling. Inside the existing `keybinds:` block, replace any conflicting chords with these lines. Save and run `halleyctl config verify`.\n' +
		code(
			starter.slice(
				starter.indexOf('  # Browse windows'),
				starter.indexOf('  # Workspaces on this monitor'),
			),
		) +
		'\n## Check old spellings\n\n' +
		doc('older-spellings'),
	configuration:
		source
			.slice(source.indexOf('# The default location'), source.indexOf('# Optional environment'))
			.replace(/^# ?/gm, '') +
		'\n[Config reference](config.md) · [Autostart](autostart.md) · [Display scale](display-scale.md) · [Output power](output-power.md)\n\n## Permissions for tools\n' +
		permissions +
		'\n## Starter file\n' +
		code(starter),
	'output-power':
		doc('output-power').replace(
			'Before starting the native session, approve',
			'You can [approve tools in `env:`](configuration.md#permissions-for-tools) and restart the tool after a reload. Alternatively, before starting the native session, approve',
		),
	config:
		'Look up a setting by its full path. VARIABLE stands for an environment variable, DEVICE for a quoted input device name and NAME for a custom curve. Only copy the key inside its enclosing blocks. Commented overrides are examples. See the [annotated file](../examples/halley.reference.rune) and [binding syntax](keybinds.md).\n\n' +
		tables(rows, doc),
	decorations:
		// The decorations guide still describes the old icon. See carry.md.
		doc('decorations').replace(
			/The arrow\s+button picks the window up[\s\S]*?drawer is on; /,
			'The button with a low line picks the window up to [carry](carry.md) it. ',
		) +
		'\n\n## Related settings\n\n[Fonts](fonts.md) · [Blur and shadows](effects.md) · [Overlays](overlays.md)',
	scripting:
		doc('scripting') +
		'\n\n[Window control](window-control.md) · [Wayland protocols](wayland-protocols.md)',
};
const pages = {};
let input = '';
for (const [key, title] of Object.entries(names)) {
	let md = (custom[key] ?? doc(key))
		.replace(/\]\((?:docs\/)?([\w-]+)\.md(#[^)]*)?\)/g, (_, k, h = '') => {
			if (k === 'older-spellings') k = 'upgrade';
			return '](' + (names[k] ? 'WIKI/' + k + '/' : repo + 'docs/' + k + '.md') + h + ')';
		})
		.replaceAll('](../', '](' + repo)
		.replaceAll(
			'https://saltnpepper97.github.io/halley-site/wiki/config/keybinds',
			'https://saltnpepper97.github.io/halley-site/wiki/keybinds/',
		);
	input += '\n\n<!--page:' + key + '-->\n\n' + md + '\n';
	pages[key] = { title };
}
const rendered = execFileSync(
	'npm',
	['--cache', 'node_modules/.cache/wiki', 'exec', '--yes', '--package=marked@18.4.4', '--', 'marked'],
	{ input, encoding: 'utf8', maxBuffer: 8e6 },
);
const plain = (s) =>
	s
		.replace(/<[^>]+>/g, '')
		.replaceAll('&amp;', '&')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replaceAll('&gt;', '>')
		.replaceAll('&lt;', '<')
		.replace(/\s+/g, ' ')
		.trim();
for (const chunk of rendered.split('<!--page:').slice(1)) {
	const [key, body] = chunk.split('-->', 2);
	const headings = [];
	const html = body
		.trim()
		.replaceAll(' — ', ', ')
		.replaceAll('—', ', ')
		.replace(/<h(\d)>(.*?)<\/h\d>/gs, (_, n, label) => {
			const text = plain(label),
				base = text
					.toLowerCase()
					.replace(/[^\p{L}\d _-]/gu, '')
					.replaceAll(' ', '-');
			let id = base,
				i = 1;
			while (headings.some((h) => h.id === id)) id = base + '-' + i++;
			headings.push({ id, text, level: +n });
			return '<h' + n + ' id="' + id + '"><a href="#' + id + '">' + label + '</a></h' + n + '>';
		})
		.replaceAll('<table>', '<div class="scroll" tabindex="0"><table>')
		.replaceAll('</table>', '</table></div>');
	const linked =
		key === 'config'
			? html.replace(/<tr>\s*<td><code>([\w.-]+)<\/code>/g, '<tr id="setting-$1"><td><code>$1</code>')
			: html;
	Object.assign(pages[key], { html: linked, headings, description: plain(html).slice(0, 155) });
}
verify(source, supplement(doc), pages.config.html);
const output = JSON.stringify({ groups, pages }, null, 1) + '\n';
if (process.argv.includes('--check')) {
	if (read(file, 'utf8') !== output) throw Error('Run pnpm wiki to refresh the generated pages');
} else write(file, output);
const paths = [...pages.config.html.matchAll(/<tr [^>]*>\s*<td><code>(.*?)<\/code>/g)].map((m) => m[1]);
if (JSON.stringify(paths.sort()) !== JSON.stringify(rows.map((r) => r.path).sort()))
	throw Error('Setting mismatch');
console.log(Object.keys(pages).length, 'pages,', paths.length, 'settings');
const index = [];
for (const [key, p] of Object.entries(pages)) {
	if (key === 'config') {
		for (const row of rows) index.push(['config/#setting-' + row.path, row.path, row.meaning]);
	}
	let url = key + '/',
		label = p.title;
	for (const section of p.html.split(/(?=<h\d id=)/)) {
		const id = section.match(/^<h\d id="([^"]+)"/)?.[1];
		if (id) {
			url = key + '/#' + id;
			label = p.title + ' · ' + p.headings.find((h) => h.id === id).text;
		}
		index.push([url, label, plain(section)]);
	}
}
const search = JSON.stringify(index) + '\n';
const dest = 'src/lib/wiki/index.json';
if (process.argv.includes('--check')) {
	if (read(dest, 'utf8') !== search) throw Error('Stale search index');
} else write(dest, search);
