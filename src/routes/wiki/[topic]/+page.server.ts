import { error } from '@sveltejs/kit';
import { pages } from '$lib/wiki/guide.json';
const moved = { ipc: 'scripting', workflow: 'field' } as const;
export const entries = () => Object.keys({ ...pages, ...moved }).map((topic) => ({ topic }));
export const load = ({ params }) => {
	if (params.topic === 'ipc' || params.topic === 'workflow') {
		const topic = moved[params.topic];
		return { topic, article: pages[topic] };
	}
	if (!Object.hasOwn(pages, params.topic)) error(404, 'Page not found');
	return { topic: params.topic, article: pages[params.topic as keyof typeof pages] };
};
