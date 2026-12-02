import { error } from '@sveltejs/kit';
import { getFeedSettings } from '$lib/server/feed/queries';
import { getStack } from '$lib/server/feed/stack';
import { listingStackLlmView } from '$lib/server/llmview';
import { FEED_TYPE_BY_SLUG, type FeedType } from '$lib/server/feed/types';
import type { PageServerLoad } from './$types';

// Listing stack page — the depth surface of The Drum: one listing, its feed
// items ("on the drum"), and The Walk (embedding nearest neighbors).
// Type display names resolved server-side (+page.svelte must not import
// from $lib/server).
export const load: PageServerLoad = async ({ params, url }) => {
	const id = Number(params.id);
	// any integer id is valid — negative ids are the synthetic manual inserts
	// (deliberately negative so the external Raindrop sync never collides)
	if (!Number.isInteger(id)) error(404, 'listing not found');

	// the drum dark? the listing stays, its drum sections drop (empty items/walk
	// → the {#if} sections render nothing)
	const drum = (await getFeedSettings()).enabled;
	const stack = await getStack(id, { drum });
	if (!stack) error(404, 'listing not found');

	const items = stack.items.map((i) => ({
		...i,
		typeName: FEED_TYPE_BY_SLUG.get(i.type as FeedType)?.name ?? i.type
	}));

	if (url.searchParams.get('view') === 'llm') {
		return { ...stack, items, llm: listingStackLlmView(stack) };
	}
	return { ...stack, items, llm: null };
};
