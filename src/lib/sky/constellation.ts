// Bright local alpha maxima in the 2600 × 1600 star texture, in pixel pairs.
// Both themes use the same alpha plane. Project the catalogue only on resize.
import stars from './stars.json' with { type: 'json' };

const opacity = Array.from({ length: 101 }, (_, i) => String((0.005 * i * i * (300 - 2 * i)) / 10000));
const pattern = [
	-1, 0.12, -0.61, -0.18, -0.24, 0.09, 0.04, -0.32, 0.43, -0.19, 0.82, -0.43, 0.57, 0.28, 0.99, 0.49,
];
const links = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 4, 6, 6, 7];

export function constellation(layer: HTMLElement) {
	// Fixed geometry lets the browser change the sky without laying out SVG.
	// Cache CSS values so the animation loop creates no strings.
	const turns = Array.from({ length: 3601 }, (_, i) => (i - 1800) / 10 + 'deg');
	const lengths = Array.from({ length: 2049 }, (_, i) => i / 100 + ' 1');
	const origins: string[] = [];
	const pool = Array.from(layer.querySelectorAll('em'), (g) => ({
		g,
		line: g.querySelector('s')!,
		from: -1,
		to: -1,
		amount: 0,
		target: 0,
	}));
	const coords = new Float32Array(stars.length),
		selected = new Int32Array(pattern.length / 2);
	let count = 0,
		w = 0,
		h = 0,
		lastX = -1,
		lastY = -1,
		lastTurn = 0,
		elapsed = 0,
		dirty = true;
	function resize(width: number, height: number) {
		if (w === width && h === height) return;
		w = width;
		h = height;
		const scale = Math.max(1320 / 2600, (w + 32) / 2600, (h + 32) / 1600);
		count = 0;
		for (let i = 0; i < stars.length; i += 2) {
			const x = (stars[i] + 0.5 - 1300) * scale + w / 2,
				y = (stars[i + 1] + 0.5 - 800) * scale + h / 2;
			if (x < 0 || y < 0 || x > w || y > h) continue;
			origins[count] = x + 16 + 'px ' + (y + 16) + 'px';
			coords[count++] = x;
			coords[count++] = y;
		}
		for (let i = 0; i < pool.length; i++) {
			const p = pool[i];
			p.amount = p.target = 0;
			p.from = -1;
			p.g.style.opacity = '0';
		}
		dirty = true;
	}
	function redraw(x: number, y: number, turn: number) {
		const c = Math.cos(turn),
			s = Math.sin(turn),
			span = Math.min(Math.max(244, w * 0.09), w * 0.36, h * 0.32);
		x = Math.max(span * 0.58, Math.min(w - span * 0.58, x));
		y = Math.max(span * 0.55, Math.min(h - span * 0.55, y));
		for (let i = 0; i < selected.length; i++) {
			const a = pattern[i * 2] * span,
				b = pattern[i * 2 + 1] * span;
			const u = x + a * c - b * s,
				v = y + b * c + a * s;
			let best = -1,
				dist = span * span * 0.46;
			for (let j = 0; j < count; j += 2) {
				const dx = coords[j] - u,
					dy = coords[j + 1] - v,
					d = dx * dx + dy * dy;
				if (d >= dist) continue;
				let used = false;
				for (let k = 0; k < i; k++) if (selected[k] === j) used = true;
				if (!used) {
					best = j;
					dist = d;
				}
			}
			selected[i] = best;
		}
		for (let i = 0; i < pool.length; i++) pool[i].target = 0;
		for (let i = 0; i < links.length; i += 2) {
			const a = selected[links[i]],
				b = selected[links[i + 1]];
			if (a < 0 || b < 0) continue;
			let slot = -1;
			for (let j = 0; j < pool.length; j++) {
				const p = pool[j];
				if (p.from === a && p.to === b) {
					slot = j;
					break;
				}
				if (p.amount === 0 && !p.target) slot = j;
			}
			if (slot < 0) continue;
			const p = pool[slot];
			p.target = 1;
			if (p.from === a && p.to === b) continue;
			p.from = a;
			p.to = b;
			const dx = coords[b] - coords[a],
				dy = coords[b + 1] - coords[a + 1];
			p.g.style.translate = origins[a];
			p.line.style.rotate = turns[1800 + Math.round((Math.atan2(dy, dx) * 1800) / Math.PI)];
			p.line.style.scale =
				lengths[Math.min(lengths.length - 1, Math.round(Math.sqrt(dx * dx + dy * dy)))];
		}
	}
	function draw(x: number, y: number, turn: number, dt: number) {
		// Three generations of seven links fit the pool. A retired link
		// reaches zero within two sampling intervals, even on fast sweeps.
		elapsed += dt;
		if (
			dirty ||
			dt > 1 ||
			(elapsed >= 0.13 &&
				(Math.abs(lastX - x) + Math.abs(lastY - y) > 6 || Math.abs(turn - lastTurn) > 0.035))
		) {
			elapsed = 0;
			redraw(x, y, turn);
			lastX = x;
			lastY = y;
			lastTurn = turn;
			dirty = false;
		}
		const fade = dt * 4;
		for (let i = 0; i < pool.length; i++) {
			const p = pool[i];
			if (p.amount === p.target) continue;
			const prev = Math.round(p.amount * 100);
			p.amount = p.target ? Math.min(1, p.amount + dt * 7) : Math.max(0, p.amount - fade);
			const next = Math.round(p.amount * 100);
			if (prev !== next) p.g.style.opacity = opacity[next];
		}
	}
	return { draw, resize };
}
