import { onMount } from 'svelte';
// Only visible chapters subscribe to native scrolling. No artificial scroll position.
export function progress(get: () => HTMLElement, still: () => number) {
	let value = $state(still());
	onMount(() => {
		const el = get(),
			media = matchMedia('(prefers-reduced-motion: reduce), (max-height:529px)');
		let visible = false,
			frame = 0;
		let offset = 0,
			previous = 0,
			speed = 0;
		const stages = el.querySelectorAll<HTMLElement>('.stage');
		const measure = () => {
			const dpr = devicePixelRatio;
			const snap = (x: number) => Math.round(x * dpr) / dpr;
			offset = snap((innerHeight - el.children[0].clientHeight) / 2);
			// Centring the stage can leave its origin between physical pixels.
			// Measure the resting position on resize, ignoring the entrance translation.
			const top = el.children[0].getBoundingClientRect().top;
			for (const stage of stages) {
				const rect = stage.getBoundingClientRect();
				const transform = getComputedStyle(stage).transform;
				const shift = transform === 'none' ? null : new DOMMatrixReadOnly(transform);
				const x = rect.left - (shift?.e ?? 0);
				const y = rect.top - (shift?.f ?? 0) + (media.matches ? scrollY : offset - top);
				stage.style.setProperty('--align-x', snap(x) - x + 'px');
				stage.style.setProperty('--align-y', snap(y) - y + 'px');
			}
			el.style.setProperty('--offset', offset + 'px');
			if (visible && !media.matches && !document.hidden) request();
		};
		const size = new ResizeObserver(measure);
		size.observe(el.children[0]);
		for (const stage of stages) size.observe(stage);
		window.addEventListener('resize', measure);
		let last = 0,
			initial = true;
		function draw(now: number) {
			frame = 0;
			const box = el.getBoundingClientRect();
			const next = Math.min(
				1,
				Math.max(0, (offset - box.top) / Math.max(1, box.height - el.children[0].clientHeight)),
			);
			// Signed distance before and after the sticky interval. Keep all
			// handoffs reversible, even when a wheel step skips a whole chapter.
			const distance = box.top - offset;
			const beyond = Math.min(0, box.bottom - offset - el.children[0].clientHeight);
			const edge = Math.min(1, Math.max(-1, (Math.max(0, distance) + beyond) / innerHeight));
			const dt = Math.max(1, now - last);
			speed = initial
				? 0
				: speed +
					(Math.min(1, Math.abs(previous - distance) / dt / 3) - speed) * (1 - Math.exp(-dt / 75));
			previous = distance;
			const travel = edge * edge * (3 - 2 * Math.abs(edge)) * Math.sign(edge);
			el.style.setProperty('--pass', String(travel * (1 + 0.28 * speed)));
			el.style.setProperty('--distance', String(Math.abs(travel)));
			const alpha = initial ? 1 : 1 - Math.exp(-Math.max(1, Math.min(100, now - last)) / 58);
			initial = false;
			last = now;
			if (edge && speed > 0.005) request();
			if (Math.abs(value - next) < 0.0002) value = next;
			else {
				value += (next - value) * alpha;
				if (alpha < 1) request();
			}
		}
		function request() {
			if (!frame) frame = requestAnimationFrame(draw);
		}
		function sync() {
			cancelAnimationFrame(frame);
			frame = 0;
			const active = visible && !document.hidden && !media.matches;
			el.classList.toggle('animated', !media.matches);
			for (const type of ['resize', 'scroll']) {
				if (active) window.addEventListener(type, request);
				else window.removeEventListener(type, request);
			}
			initial = true;
			if (active) draw(performance.now());
			if (media.matches) value = still();
		}
		const observer = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			sync();
		});
		observer.observe(el);
		document.addEventListener('visibilitychange', sync);
		media.addEventListener('change', sync);
		return () => {
			visible = false;
			sync();
			size.disconnect();
			window.removeEventListener('resize', measure);
			observer.disconnect();
			document.removeEventListener('visibilitychange', sync);
			media.removeEventListener('change', sync);
		};
	});
	return () => value;
}
