// Directus client helper
// Base URL is hardcoded per project request; no .env for URL.
import { createDirectus, rest, readFiles } from '@directus/sdk';

const BASE_URL = 'https://cms.fidelityevents.hu';

// Partial schema: only the file fields we read or filter on.
// Custom booleans (`erste`, `hutte`) are added to directus_files in Directus
// admin UI for per-event filtering.
type FileRow = {
	id: string;
	title?: string | null;
	filename_download?: string | null;
	type?: string | null;
	modified_on?: string | null;
	created_on?: string | null;
	erste?: boolean | null;
	hutte?: boolean | null;
};

export type Schema = {
	directus_files: FileRow[];
};

export const getDirectus = () => createDirectus<Schema>(BASE_URL).with(rest());

export const buildAssetUrl = (id: string, params: Record<string, string | number> = {}) => {
	const usp = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
	return `${BASE_URL}/assets/${id}${usp.size ? `?${usp.toString()}` : ''}`;
};

export const buildSrcSet = (id: string, widths = [480, 768, 1024, 1600]) =>
	widths
		.map((w) => `${buildAssetUrl(id, { width: w, format: 'webp', quality: 80 })} ${w}w`)
		.join(', ');

export type DirectusAsset = {
	id: string;
	filename_download?: string | null;
	title?: string | null;
	description?: string | null;
	type?: string | null; // MIME type
	width?: number | null;
	height?: number | null;
	filesize?: number | null;
	created_on?: string | null;
};

export async function fetchAllFiles(client = getDirectus()): Promise<DirectusAsset[]> {
	const limit = 100;
	let offset = 0;
	const all: DirectusAsset[] = [];
	while (true) {
		const page = await client.request(readFiles({ limit, offset, sort: ['-created_on'] }));
		const items = (Array.isArray(page)
			? page
			: ((page as { data?: unknown })?.data ?? [])) as DirectusAsset[];
		all.push(...items);
		if (items.length < limit) break;
		offset += limit;
	}
	return all;
}
