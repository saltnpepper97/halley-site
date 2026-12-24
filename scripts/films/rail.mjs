// Port of shell/focus_cycle.rs and render/scene/overview.rs for a 2560 × 1440 output.
// Times are seconds. The default step and close curves are ease-in-out cubic.
const progress = (t, d) => Math.min(1, Math.max(0, t / d));
function cubic(t) {
	return t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;
}
export function visualIndex(t, count, steps) {
	let from = 0,
		to = 0,
		start = 0;
	const sample = (now) => from + (to - from) * cubic(progress(now - start, 0.13));
	for (const [when, direction] of steps) {
		if (t < when) break;
		from = sample(when);
		to = count === 2 ? 1 - to : to + direction;
		start = when;
	}
	return sample(t);
}
function place(ahead, count) {
	if (count === 2) return [ahead, 1];
	const shown = Math.min(count, 5);
	const left = Math.floor((shown - 1) / 2),
		right = shown - 1 - left;
	const first = -left - (count - left - right) / 2;
	const offset = ((((ahead - first) % count) + count) % count) + first;
	return [offset, 1 - 2 * Math.max(0, -left - offset, offset - right)];
}
export function rail(t, windows, steps, release) {
	const open = 1 - (1 - progress(t - steps[0][0], 0.14)) ** 3;
	const close = cubic(progress(t - release, 0.12));
	const alpha = open * (1 - close);
	if (alpha <= 0.001) return;
	const aspect = windows.map(({ box }) => Math.min(2, Math.max(0.7, box.w / box.h)));
	let height = 480,
		step = 449;
	if (windows.length === 2) {
		const widest = Math.max(...aspect);
		height = Math.min(height, (1280 - 27) / (widest * (0.91 + 0.41)));
		step = height * widest * 0.91 + 18;
	}
	const centre = visualIndex(t, windows.length, steps);
	const cards = [];
	windows.forEach(({ app }, i) => {
		const [offset, strength] = place(i - centre, windows.length);
		if (strength <= 0) return;
		const distance = Math.min(2, Math.abs(offset));
		const preview = Math.round(height * (1 - 0.18 * distance));
		const pose = 0.88 + 0.12 * open - 0.08 * close;
		const w = Math.round(Math.round(preview * aspect[i]) * pose),
			h = Math.round(preview * pose);
		const x = Math.round(1280 + offset * step - w / 2);
		const y = Math.round(720 + distance * 22 + (1 - open) * 22 + close * 18 - h / 2);
		cards.push({ app, box: { x, y, w, h }, distance, focus: distance < 0.45, alpha: alpha * strength });
	});
	return { alpha, cards: cards.sort((a, b) => b.distance - a.distance) };
}
