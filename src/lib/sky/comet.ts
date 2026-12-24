// The wake is a density field in the tangent plane of the orbit. Only
// brightness travels through it. Its centre line never oscillates.
const width = 900,
	height = 340,
	origin = 80,
	axis = 124;
const falloff = Float32Array.from({ length: 1024 }, (_, i) => Math.exp(-i / 115));
function decay(x: number) {
	return falloff[Math.min(1023, Math.floor(x * 115))];
}
function rgb(css: CSSStyleDeclaration, name: string) {
	const value = css.getPropertyValue(name).trim();
	return [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
}
export function dust(canvas: HTMLCanvasElement) {
	const context = canvas.getContext('2d');
	if (!context) return;
	canvas.width = width;
	canvas.height = height;
	const image = context.createImageData(width, height);
	const pixels = new Uint32Array(image.data.buffer);
	const css = getComputedStyle(document.documentElement);
	const stops = ['--cinder', '--comet', '--flare', '--nucleus'].map((key) => rgb(css, key));
	const colors = Uint32Array.from({ length: 2048 }, (_, i) => {
		const level = i / 256;
		const f = Math.min(2.999, level < 1 ? level : 1 + Math.log(level));
		const k = Math.floor(f);
		const [r, g, b] = stops[k].map((v, j) => Math.round(v + (stops[k + 1][j] - v) * (f - k)));
		return r | (g << 8) | (b << 16) | (Math.round(255 * (1 - Math.exp(-level))) << 24);
	});
	const noise = Float32Array.from({ length: 8192 }, () => Math.random() - 0.5);
	return (time: number, bend: number) => {
		pixels.fill(0);
		for (let col = 5; col < width; col++) {
			const x = col - origin,
				d = Math.max(0, x);
			const centre = axis + bend * d * d;
			const spread = 1.8 + d * 0.072;
			const fade = Math.max(0, 1 - d / 815) ** 2;
			const flow = x - time * 255;
			const stream =
				1 +
				0.15 * Math.sin(flow * 0.043) +
				0.11 * Math.cos(flow * 0.081) +
				0.065 * Math.sin(flow * 0.164);
			const density = (fade * stream * 3.1) / (1 + d * 0.012);
			const a = flow * 0.053,
				b = flow * 0.021;
			const limit = spread * 4 + 42;
			const end = Math.min(height, Math.ceil(centre + limit));
			for (let row = Math.max(0, Math.floor(centre - limit)); row < end; row++) {
				const y = row - centre;
				const z = Math.abs(y) / spread;
				const r = Math.sqrt(x * x + y * y);
				const coma = 9 * decay((r - 0.65 * x) / 1.12) + 0.52 * decay((r - 0.84 * x) / 9);
				const profile = 0.72 * decay(z * 1.8) + 0.28 * decay(z * z * 0.42);
				const turbulence =
					1 +
					0.16 * noise[(Math.floor(a) + Math.floor(y * 0.43) * 313) & 8191] +
					0.09 * noise[(Math.floor(b) + Math.floor(y * 1.4) * 101) & 8191];
				const gas = density * profile * turbulence * (x < 0 ? decay(-x * 0.74) : 1);
				const intensity = (gas + coma) * 256;
				if (intensity > 0.35) pixels[row * width + col] = colors[Math.min(2047, Math.floor(intensity))];
			}
		}
		context.putImageData(image, 0, 0);
		context.strokeStyle = css.getPropertyValue('--comet');
		for (let i = 0; i < 42; i++) {
			const age = (time * (0.67 + 0.17 * Math.sin(i)) + i * 0.618) % 1;
			const x = age * (190 + 130 * Math.cos(i * 91));
			const y = bend * x * x + Math.sin(i * 73) * (0.125 * x + 6);
			context.globalAlpha = 0.62 * Math.sin(age * Math.PI) ** 2;
			context.beginPath();
			context.moveTo(origin + x, axis + y);
			context.lineTo(origin + x + 5, axis + y + (5 * y) / Math.max(1, x));
			context.stroke();
		}
		context.globalAlpha = 1;
	};
}
