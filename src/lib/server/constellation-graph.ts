import { sql } from 'drizzle-orm';
import { db } from './db';
import { ARCHETYPES, ARCHETYPE_BY_SLUG } from '$lib/archetypes';

/**
 * Constellation map data: the corpus as a network graph.
 *
 * - Hubs = the 30 canonical archetypes (te9_dev.bookmark_archetypes), sized by
 *   listing count.
 * - Hub↔hub edges = archetype co-occurrence on the same listing ("43 listings
 *   live in both rag-search and vector-db"). Capped to the strongest links so
 *   the force layout stays readable (the full pair set is ~386 edges).
 * - Satellites = the newest listings per archetype (raindrop_created_at), a
 *   small "what's in here" sample. A listing keeps edges to ALL of its
 *   archetypes, so multi-constellation tools show up as bridge stars.
 *
 * Domain satellites were evaluated and rejected: github.com dominates every
 * archetype (e.g. 219 of 3d-game-dev's listings), so domains carry no signal.
 */

export interface ConstellationNode {
	id: string;
	kind: 'hub' | 'satellite';
	label: string;
	/** hub only: live listing count */
	count?: number;
	/** satellite only */
	listingId?: number;
	/** all archetype memberships (satellites may belong to several) */
	archetypes: string[];
	/** satellite only: analysis purpose prose for the tooltip */
	purpose?: string | null;
}

export interface ConstellationEdge {
	from: string;
	to: string;
	weight: number;
	kind: 'co-occurs' | 'contains';
}

export interface ConstellationGraph {
	nodes: ConstellationNode[];
	edges: ConstellationEdge[];
	meta: {
		totalListings: number;
		hubs: number;
		satellites: number;
		edges: number;
		generatedAt: string;
	};
}

/** Keep the strongest co-occurrence links only — readable force layout. */
const MAX_HUB_EDGES = 70;
const SATS_PER_HUB = 3;
const CACHE_TTL_MS = 10 * 60 * 1000;

let cache: { graph: ConstellationGraph; at: number } | null = null;

export async function getConstellationGraph(): Promise<ConstellationGraph> {
	if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.graph;

	const graph = await buildGraph();
	cache = { graph, at: Date.now() };
	return graph;
}

async function buildGraph(): Promise<ConstellationGraph> {
	// 1. Hub sizes — live listing count per archetype.
	const countRows = await db.execute<{ archetype: string; n: number }>(sql`
		SELECT t.archetype, count(*)::int AS n
		FROM te9_dev.bookmark_archetypes x,
		     jsonb_array_elements_text(x.archetypes) AS t(archetype)
		GROUP BY t.archetype
	`);
	const counts = new Map(countRows.map((r) => [r.archetype, r.n]));

	const nodes: ConstellationNode[] = ARCHETYPES.filter((a) => (counts.get(a.slug) ?? 0) > 0).map(
		(a) => ({
			id: `hub:${a.slug}`,
			kind: 'hub' as const,
			label: a.name,
			count: counts.get(a.slug) ?? 0,
			archetypes: [a.slug]
		})
	);
	const hubIds = new Set(nodes.map((n) => n.id));

	// 2. Hub↔hub co-occurrence edges, strongest first.
	const edgeRows = await db.execute<{ a: string; b: string; weight: number }>(sql`
		SELECT x.name AS a, y.name AS b, count(*)::int AS weight
		FROM te9_dev.bookmark_archetypes ba,
		     jsonb_array_elements_text(ba.archetypes) AS x(name),
		     jsonb_array_elements_text(ba.archetypes) AS y(name)
		WHERE x.name < y.name
		GROUP BY 1, 2
		ORDER BY weight DESC
		LIMIT ${MAX_HUB_EDGES}
	`);

	const edges: ConstellationEdge[] = edgeRows
		.filter((r) => hubIds.has(`hub:${r.a}`) && hubIds.has(`hub:${r.b}`))
		.map((r) => ({ from: `hub:${r.a}`, to: `hub:${r.b}`, weight: r.weight, kind: 'co-occurs' as const }));

	// 3. Satellites — newest listings per archetype, deduped by listing id.
	//    A satellite keeps edges to ALL of its archetypes (bridge stars).
	const satRows = await db.execute<{
		listing_id: number;
		archetype: string;
		title: string;
		purpose: string | null;
		rn: number;
	}>(sql`
		WITH exploded AS (
			SELECT ba.bookmark_id, a.name AS archetype
			FROM te9_dev.bookmark_archetypes ba,
			     jsonb_array_elements_text(ba.archetypes) AS a(name)
		), ranked AS (
			SELECT e.bookmark_id, e.archetype, b.title, ba.purpose,
			       row_number() OVER (PARTITION BY e.archetype ORDER BY b.raindrop_created_at DESC) AS rn
			FROM exploded e
			JOIN te9_dev.bookmarks b ON b.id = e.bookmark_id
			LEFT JOIN te9_dev.bookmark_analysis ba ON ba.bookmark_id = e.bookmark_id
			WHERE b.title IS NOT NULL
		)
		SELECT r.bookmark_id AS listing_id, r.archetype, r.title, r.purpose, r.rn
		FROM ranked r
		WHERE r.rn <= ${SATS_PER_HUB}
		ORDER BY r.bookmark_id
	`);

	const satByListing = new Map<number, ConstellationNode & { archetypes: string[] }>();
	for (const row of satRows) {
		if (!hubIds.has(`hub:${row.archetype}`)) continue;
		let sat = satByListing.get(row.listing_id);
		if (!sat) {
			sat = {
				id: `sat:${row.listing_id}`,
				kind: 'satellite',
				label: row.title,
				listingId: row.listing_id,
				archetypes: [],
				purpose: row.purpose
			};
			satByListing.set(row.listing_id, sat);
		}
		if (!sat.archetypes.includes(row.archetype)) sat.archetypes.push(row.archetype);
	}
	for (const sat of satByListing.values()) {
		nodes.push(sat);
		for (const slug of sat.archetypes) {
			if (hubIds.has(`hub:${slug}`)) {
				edges.push({ from: sat.id, to: `hub:${slug}`, weight: 1, kind: 'contains' });
			}
		}
	}

	const totalRows = await db.execute<{ n: number }>(sql`
		SELECT count(*)::int AS n FROM te9_dev.bookmarks
	`);

	return {
		nodes,
		edges,
		meta: {
			totalListings: totalRows[0].n,
			hubs: nodes.filter((n) => n.kind === 'hub').length,
			satellites: nodes.filter((n) => n.kind === 'satellite').length,
			edges: edges.length,
			generatedAt: new Date().toISOString()
		}
	};
}

/** Human label for an archetype slug, falling back to the slug itself. */
export function archetypeLabel(slug: string): string {
	return ARCHETYPE_BY_SLUG.get(slug)?.name ?? slug;
}
