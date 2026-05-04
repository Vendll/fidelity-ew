import type { PageServerLoad } from './$types';
import { getDirectus } from '$lib/directus';
import { readFiles } from '@directus/sdk';

export type GalleryItem = {
	image: string;
	alt?: string;
	filename?: string | null;
	type?: string | null;
};

type FileRow = {
	id: string;
	title?: string | null;
	filename_download?: string | null;
	type?: string | null;
	modified_on?: string | null;
};

export const load: PageServerLoad = async () => {
	const client = getDirectus();

	let gallery: GalleryItem[] = [];

	try {
		const resp = await client.request(
			readFiles({
				limit: -1,
				sort: ['created_on'],
				filter: { erste: { _eq: true } },
				fields: ['id', 'title', 'filename_download', 'type', 'modified_on']
			})
		);
		const files = (Array.isArray(resp)
			? resp
			: ((resp as { data?: FileRow[] })?.data ?? [])) as FileRow[];
		gallery = files
			.filter((f) => (f.type ?? '').startsWith('image/'))
			.map((f) => ({
				image: f.id,
				alt: f.title ?? f.filename_download ?? undefined,
				filename: f.filename_download ?? null,
				type: f.type ?? null
			}));
	} catch (e) {
		console.error('Directus fetch failed', e);
	}

	return { gallery };
};
