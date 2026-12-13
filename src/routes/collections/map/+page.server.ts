import { getConstellationGraph } from '$lib/server/constellation-graph';
import { constellationMapLlmView } from '$lib/server/llmview';
import type { PageServerLoad } from './$types';

// The constellation map: the corpus as a network graph (hubs = archetypes,
// edges = co-occurrence, satellites = newest listings per archetype).
export const load: PageServerLoad = async ({ url }) => {
	const graph = await getConstellationGraph();

	if (url.searchParams.get('view') === 'llm') {
		return { graph, llm: constellationMapLlmView(graph) };
	}
	return { graph, llm: null };
};
