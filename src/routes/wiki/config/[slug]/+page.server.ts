import { configPages } from '$lib/wiki/config-reference';
import { pages } from '$lib/wiki/guide.json';
export const entries = () => configPages.map((p) => ({ slug: p.slug }));
export function load({ params: { slug } }) {
	const exists = pages.config.headings.some((h) => h.id === slug);
	return { slug, exists };
}
