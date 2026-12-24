// Passed to Chromium as a standalone function. All dimensions within a view
// are in Halley's logical 2560 × 1440 space.
export async function studio(theme) {
	document.documentElement.dataset.theme = theme;
	const css = getComputedStyle(document.documentElement);
	const ink = (n) => css.getPropertyValue('--' + n).trim();
	const paper = ink('bg-1'),
		text = ink('text-1'),
		muted = ink('text-2'),
		edge = ink('border-1'),
		surface = ink('surface'),
		raised = ink('raised'),
		accent = ink('accent'),
		orange = ink('comet');
	const canvas = document.querySelector('canvas'),
		c = canvas.getContext('2d', { alpha: false });
	await Promise.all([...document.images].map((img) => img.decode()));
	await Promise.all(['500 50px Inter', '420 70px Newsreader'].map((font) => document.fonts.load(font)));
	const [moon, stars, chart] = document.images;
	function box(x, y, w, h, fill, r = 0, border = null, line = 2) {
		c.beginPath();
		c.roundRect(x, y, w, h, r);
		if (fill) {
			c.fillStyle = fill;
			c.fill();
		}
		if (border) {
			c.lineWidth = line;
			c.strokeStyle = border;
			c.stroke();
		}
	}
	function label(s, x, y, size, color = text, align = 'left', font = 'Inter') {
		c.font = (font === 'Newsreader' ? '420 ' : '500 ') + size + 'px ' + font;
		c.textAlign = align;
		c.textBaseline = 'middle';
		c.fillStyle = color;
		c.fillText(s, x, y);
	}
	function dot(x, y, r, color) {
		c.beginPath();
		c.arc(x, y, r, 0, Math.PI * 2);
		c.fillStyle = color;
		c.fill();
	}
	const names = {
		web: 'Comets',
		term: 'Pictures',
		photo: 'moon.png',
		music: 'Moonrise',
		editor: 'halley.rune',
	};
	function windowArt(p) {
		const { app, focus, typed, card = 0 } = p;
		const [x, y, w, h] = Object.values(p.box).map(Math.round);
		if (w < 10 || h < 10 || x >= 2560 || x + w < 0) return;
		const bar = Math.min(w * 0.112, h * 0.18, 128);
		c.save();
		c.translate(x, y);
		if (p.elevation !== 0) {
			c.shadowOffsetY = 12;
			c.shadowColor = ink('shadow');
			c.shadowBlur = 26;
		}
		const radius = 15 - 7 * (p.thumbnail ?? 0);
		box(0, 0, w, h, surface, radius);
		c.shadowBlur = c.shadowOffsetY = 0;
		c.clip();
		if (app !== 'music') {
			box(0, 0, w, bar, raised);
			label(names[app], w / 2, bar * 0.53, bar * 0.57, muted, 'center');
		}
		const body = h - bar;
		if (app === 'photo') {
			const d = Math.min(w, body) * 0.93;
			box(0, bar, w, body, ink('photo'));
			c.drawImage(moon, (w - d) / 2, bar + (body - d) / 2, d, d);
		} else if (app === 'music') {
			const d = Math.min(w * 0.36, h * 0.82);
			c.save();
			c.translate(w * 0.24, h / 2);
			dot(0, 0, d / 2, ink('photo'));
			for (let rad = d * 0.46; rad > d * 0.18; rad -= 14) {
				c.beginPath();
				c.arc(0, 0, rad, 0, Math.PI * 2);
				c.strokeStyle = ink('unfocused');
				c.lineWidth = 4;
				c.stroke();
			}
			dot(0, 0, d * 0.17, orange);
			dot(0, 0, d * 0.018, ink('paper'));
			c.restore();
			label('Moonrise', w * 0.47, h * 0.39, w * 0.088, text, 'left', 'Newsreader');
			label('June Lake', w * 0.47, h * 0.55, w * 0.058, muted);
			box(w * 0.47, h * 0.72, w * 0.46, 8, edge);
			box(w * 0.47, h * 0.72, w * 0.18, 8, orange);
			if (p.pin) {
				dot(w - 67, 68, 48, orange);
				c.save();
				c.translate(w - 67, 68);
				c.rotate(0.65);
				box(-17, -25, 34, 8, paper);
				box(-11, -20, 22, 25, paper);
				box(-23, 3, 46, 7, paper);
				box(-3, 8, 6, 23, paper);
				c.restore();
			}
		} else if (app === 'web') {
			box(0, bar, w, body, ink('photo'));
			const size = Math.min(w * 0.186, body * 0.43);
			c.save();
			c.translate(w * 0.62, bar + body * 0.45);
			c.rotate(-0.54);
			c.shadowBlur = 20;
			c.shadowColor = orange;
			const tail = c.createLinearGradient(0, 0, w * 0.46, 0);
			tail.addColorStop(0, orange);
			tail.addColorStop(1, ink('photo'));
			box(0, -9, w * 0.46, 18, tail, 9);
			dot(0, 0, 14, ink('paper'));
			c.restore();
			label('Solar System', w * 0.07, bar + body * 0.21, size * 0.32, ink('paper'));
			label('Comets', w * 0.065, bar + body * 0.71, size, ink('paper'), 'left', 'Newsreader');
		} else {
			const lines =
				app === 'editor' ? ['cursor:', '  size 24', 'end'] : ['❯ ls', 'moon.png', '❯ ' + (typed ?? '')];
			const sz = Math.min(w * (typed !== undefined ? 0.109 : 0.133), body * 0.188);
			lines.forEach((s, i) =>
				label(
					s,
					w * 0.07,
					bar + body * (0.22 + i * 0.27),
					sz,
					i === 0 ? accent : text,
					'left',
					'monospace',
				),
			);
		}
		if (card) {
			c.globalAlpha *= card;
			box(0, 0, w, h, raised);
			label(app === 'music' ? '♫' : '☾', w / 2, h / 2, Math.min(w, h) * 0.54, muted, 'center');
			c.globalAlpha = 1;
		}
		c.restore();
		const line = focus ? 9 : 4 - (p.thumbnail ?? 0);
		box(
			x + line / 2,
			y + line / 2,
			w - line,
			h - line,
			null,
			radius - line / 2,
			focus ? orange : p.thumbnail ? ink('unfocused') : edge,
			line,
		);
		if (p.title) {
			const [title, workspace] = p.title.split(' · ');
			const hit = p.highlight || 0;
			browseLabel(workspace, x + w - 16, y + 16, true);
			c.save();
			if (!focus && !hit) c.globalAlpha *= 0.7;
			browseLabel(title, x + w / 2, y + h + 24, false, hit);
			c.restore();
		}
	}
	// Enlarge Halley's 11px monospace UI for the film. Keep padding, text and
	// icons in the same coordinate system as browse.rs and browse_search.rs.
	function browseLabel(value, x, y, right, hit = 0) {
		c.save();
		c.translate(x, y);
		c.scale(6, 6);
		c.font = '500 11px monospace';
		const width = c.measureText(value).width + 16;
		c.translate(right ? -width : -width / 2, 0);
		box(0, 0, width, 22, raised, 4, edge, 0.5);
		if (hit) {
			const mark = c.measureText(value.slice(0, hit)).width + 2;
			c.save();
			c.globalAlpha *= 0.3;
			box(7, 3, mark, 15, orange, 3);
			c.restore();
			box(7, 18, mark, 2, orange, 1);
		}
		label(value, 8, 11, 11, text, 'left', 'monospace');
		c.restore();
	}
	function browseControls({ query, count, total, swell }) {
		// The selected window can be brought or visited. Nothing is marked.
		const hints = 'Enter  bring     Shift+Enter  go to     Space  mark     Esc  cancel';
		c.save();
		c.translate(1280, 1440 - 14 - 65);
		c.scale(5, 5);
		c.font = '500 11px monospace';
		const width = c.measureText(hints).width + 24;
		box(-width / 2, -13, width, 26, raised, 5, edge, 0.5);
		label(hints, 0, 0, 11, muted, 'center', 'monospace');
		c.restore();

		c.save();
		c.translate(1280, 140);
		const scale = 4.5 * (1 + 0.06 * swell);
		c.scale(scale, scale);
		const mood = query ? accent : muted;
		c.save();
		c.shadowColor = ink('shadow');
		c.shadowBlur = 18;
		c.shadowOffsetY = 6;
		box(-230, -20.5, 460, 41, raised, 6, mood, 1);
		c.restore();
		c.beginPath();
		c.arc(-206, -2, 5.5, 0, Math.PI * 2);
		c.moveTo(-202, 2);
		c.lineTo(-197, 7);
		c.lineWidth = 1.6;
		c.strokeStyle = mood;
		c.stroke();
		label(query || 'Type to find a window', -184, 0, 13, query ? text : muted, 'left', 'monospace');
		box(-184 + (query ? c.measureText(query).width : -4), -8, 2, 16, orange, 1);
		label(query ? count + ' of ' + total : total + ' windows', 212, 0, 11, muted, 'right', 'monospace');
		c.restore();
	}
	function view(s, x, y, width) {
		c.save();
		c.translate(x, y);
		c.scale(width / 2560, width / 2560);
		box(0, 0, 2560, 1440, null, 12, edge, 4);
		c.clip();
		if (s.drawer) {
			c.globalAlpha = s.drawer * 0.4;
			box(2553, 684, 4, 72, ink('unfocused'), 2);
			c.globalAlpha = 1;
		}
		for (const p of s.panes) {
			windowArt(p);
			if (s.dim && p.app === 'editor') {
				c.globalAlpha = s.dim;
				box(0, 0, 2560, 1440, ink('veil'));
				browseControls(s);
				c.globalAlpha = 1;
			}
		}
		if (s.rail) {
			const { alpha, cards } = s.rail;
			c.globalAlpha = alpha;
			box(0, 0, 2560, 1440, ink('veil'));
			box(505, 1302, 1550, 114, raised, 22, edge);
			label('Tab  next     Shift+Tab  previous     Esc  cancel', 1280, 1362, 62, text, 'center');
			const icons = { music: '♫', photo: '☾', editor: '{}', term: '❯', web: '◎' };
			for (const card of cards) {
				const { x, y, w, h } = card.box;
				c.globalAlpha = card.alpha;
				windowArt(card);
				const band = Math.min(86, h * 0.24),
					size = Math.min(band * 0.74, w * 0.118);
				box(x + 10, y + h - band - 10, w - 20, band, raised, 9);
				const cy = y + h - band / 2 - 6;
				if (card.distance < 1.5) label(icons[card.app], x + w * 0.11, cy, size, accent, 'center');
				label(names[card.app], x + w * (card.distance < 1.5 ? 0.57 : 0.5), cy, size, text, 'center');
			}
			c.globalAlpha = 1;
		}
		if (s.pointer) {
			const [px, py, down] = s.pointer;
			c.translate(px, py);

			const arrow = new Path2D('M0 0 L22 102 L42 69 L73 113 L94 99 L62 56 L103 48 Z');
			c.strokeStyle = ink('photo');
			c.lineWidth = 9;
			c.stroke(arrow);
			c.fillStyle = down ? orange : ink('paper');
			c.fill(arrow);
		}
		c.restore();
	}
	window.paint = (s) => {
		box(0, 0, 1600, 1000, paper);
		c.globalAlpha = 0.4;
		c.drawImage(stars, 0, 0, 1600, 985);
		c.globalAlpha = 0.15;
		c.drawImage(chart, 0, 0, 1600, 1000);
		c.globalAlpha = 1;
		if (s.second) {
			view(s, 32, 226, 752);
			view({ panes: [{ app: 'photo', box: { x: 380, y: 95, w: 1750, h: 1250 } }] }, 816, 226, 752);
			label('Workspace ' + s.space, 408, 154, 56, text, 'center');
			label('Workspace 1', 1192, 154, 56, muted, 'center');
		} else view(s, 64, 20, 1472);
		box(0, 870, 1600, 130, surface);
		box(0, 870, 1600, 2, edge);
		label(s.text, 64, 941, 61, text, 'left', 'Newsreader');
		let right = 1536;
		if (s.key)
			for (const key of s.key.split(' ').reverse()) {
				c.font = '500 50px Inter';
				const width = Math.max(87, c.measureText(key).width + 46);
				right -= width;
				box(right, 891, width, 87, raised, 15, edge);
				label(key, right + width / 2, 935, 50, accent, 'center');
				right -= 14;
			}
		return canvas.toDataURL('image/jpeg', 0.98).split(',')[1];
	};
}
