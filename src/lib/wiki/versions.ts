export type WikiVersion = {
	label: string;
	value: string;
	status: 'current' | 'upcoming' | 'archived';
};

export const wikiVersions: WikiVersion[] = [
	{ label: '0.10.1', value: '0.10.1', status: 'current' },
	{ label: '0.9.2', value: '0.9.2', status: 'archived' },
	{ label: '0.9.1', value: '0.9.1', status: 'archived' },
	{ label: '0.9.0', value: '0.9.0', status: 'archived' },
	{ label: '0.8.0', value: '0.8.0', status: 'archived' },
	{ label: '0.7.0', value: '0.7.0', status: 'archived' },
	{ label: '0.6.1', value: '0.6.1', status: 'archived' },
	{ label: '0.6.0', value: '0.6.0', status: 'archived' },
	{ label: '0.5.0', value: '0.5.0', status: 'archived' },
	{ label: '0.4.0', value: '0.4.0', status: 'archived' },
	{ label: '0.3.2', value: '0.3.2', status: 'archived' },
	{ label: '0.3.1', value: '0.3.1', status: 'archived' },
	{ label: '0.3.0', value: '0.3.0', status: 'archived' },
	{ label: '0.2.0', value: '0.2.0', status: 'archived' },
	{ label: '0.1.0', value: '0.1.0', status: 'archived' },
];

export const defaultWikiVersion =
	wikiVersions.find((version) => version.status === 'current') ?? wikiVersions[0];

export const wikiVersionFromSearch = (searchParams: URLSearchParams) =>
	wikiVersions.find((version) => version.value === searchParams.get('version')) ?? defaultWikiVersion;
