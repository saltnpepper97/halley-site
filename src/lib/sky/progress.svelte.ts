import { onMount } from 'svelte';
// Only visible chapters subscribe to native scrolling. No artificial scroll position.
export function progress(get: () => HTMLElement, still: () => number) {
	let value = $state(still());
	onMount(() => {
		const el = get(),
			media = matchMedia('(prefers-reduced-motion: reduce), (max-height:529px)');
		let visible = false,
			frame = 0;
		let offset = 0;
		const measure = () => {
			offset = Math.round((innerHeight - el.children[0].clientHeight) / 2);
			el.style.setProperty('--offset', offset + 'px');
			if (visible && !media.matches && !document.hidden) request();
		};
		const size = new ResizeObserver(measure);
		size.observe(el.children[0]);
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
			const alpha = initial ? 1 : 1 - Math.exp(-Math.max(8, Math.min(100, now - last)) / 58);
			initial = false;
			last = now;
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
			if (active) request();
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
