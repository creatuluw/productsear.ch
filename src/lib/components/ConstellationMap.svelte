<script module lang="ts">
	import { curveLinear } from 'd3-shape';
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { Chart, Circle, Link, Layer, Text, Tooltip } from 'layerchart';
	import { ForceSimulation } from 'layerchart/force';
	import { forceCollide, forceManyBody, forceLink, forceCenter } from 'd3-force';
	import type { SimulationNodeDatum, SimulationLinkDatum } from 'd3-force';
	import type { ConstellationGraph, ConstellationNode } from '$lib/server/constellation-graph';

	let { graph }: { graph: ConstellationGraph } = $props();

	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});

	// --- palette: stable golden-angle OKLCH hue per archetype slug -------------
	const hueBySlug = $derived(
		new Map(
			graph.nodes
				.filter((n) => n.kind === 'hub')
				.map((n) => n.id.slice(4))
				.sort()
				.map((s, i) => [s, (i * 137.508) % 360] as const)
		)
	);
	const hueOf = (slug: string | undefined) =>
		((hueBySlug.get(slug ?? '') ?? 0) as number).toFixed(1);
	const hubFill = (slug: string) => `oklch(0.55 0.11 ${hueOf(slug)})`;
	const satFill = (slug: string) => `oklch(0.75 0.05 ${hueOf(slug)})`;

	// --- geometry (derived from the graph prop) --------------------------------
	type Edge = ConstellationGraph['edges'][number];

	interface SimNode extends SimulationNodeDatum {
		id: string;
		node: ConstellationNode;
		r: number;
	}
	interface SimLink extends SimulationLinkDatum<SimNode> {
		edge: Edge;
		distance: number;
		strength: number;
	}

	function radiusFor(n: ConstellationNode): number {
		if (n.kind === 'hub') {
			return Math.max(10, Math.min(40, 8 + Math.sqrt(n.count ?? 1) * 0.85));
		}
		return n.archetypes.length > 1 ? 6.5 : 5;
	}

	const simNodes = $derived<SimNode[]>(
		graph.nodes.map((node) => ({ id: node.id, node, r: radiusFor(node) }))
	);
	const simLinks = $derived<SimLink[]>(
		graph.edges.map((edge) => {
			const hubHub = edge.kind === 'co-occurs';
			return {
				source: edge.from,
				target: edge.to,
				edge,
				// stronger co-occurrence pulls constellations closer together
				distance: hubHub ? Math.max(80, 150 - Math.min(edge.weight, 140) * 0.45) : 30,
				strength: hubHub ? Math.min(0.85, 0.25 + edge.weight / 400) : 0.5
			};
		})
	);

	const linkForce = $derived(forceLink<SimNode, SimLink>(simLinks).id((d) => d.id));
	const chargeForce = forceManyBody<SimNode>().strength(-200).distanceMax(700);
	const collideForce = forceCollide<SimNode>((d) => d.r + (d.node.kind === 'hub' ? 12 : 4));

	// --- hover highlight --------------------------------------------------------
	const neighbors = $derived.by(() => {
		const map = new Map<string, Set<string>>();
		for (const e of graph.edges) {
			if (!map.has(e.from)) map.set(e.from, new Set());
			if (!map.has(e.to)) map.set(e.to, new Set());
			map.get(e.from)!.add(e.to);
			map.get(e.to)!.add(e.from);
		}
		return map;
	});

	let hovered = $state<string | null>(null);

	function nodeDimmed(id: string): boolean {
		return hovered !== null && hovered !== id && !neighbors.get(hovered)?.has(id);
	}
	function edgeDimmed(from: string, to: string): boolean {
		if (hovered === null) return false;
		return hovered !== from && hovered !== to;
	}

	function openNode(n: ConstellationNode): void {
		if (n.kind === 'hub') {
			goto(`/collections/${n.id.replace('hub:', '')}`);
		} else if (n.listingId !== undefined) {
			goto(`/listings/${n.listingId}`);
		}
	}

	function hubEdgeWidth(weight: number): number {
		return 0.8 + (Math.min(weight, 140) / 140) * 2.2;
	}

	let chartHeight = $state(620);
</script>

<div class="relative w-full" style="height: {chartHeight}px" bind:clientHeight={chartHeight}>
	{#if mounted}
		<Chart
			height={chartHeight}
			clip
			transform={{
				mode: 'canvas',
				scrollMode: 'scale',
				scaleExtent: [0.2, 6],
				inertia: true
			}}
		>
			{#snippet children({ context })}
				<Layer>
					<ForceSimulation
						data={{ nodes: simNodes, links: simLinks }}
						forces={{
							link: linkForce,
							charge: chargeForce,
							collide: collideForce,
							center: forceCenter<SimNode>(context.width / 2, context.height / 2)
						}}
					>
						{#snippet children({ nodes, linkPositions })}
							{#each simLinks as link, i}
								{@const lit = !edgeDimmed(link.edge.from, link.edge.to)}
								<Link
									data={link}
									{...linkPositions[i]}
									curve={curveLinear}
									stroke={link.edge.kind === 'co-occurs'
										? lit
											? 'var(--accent)'
											: 'var(--ink-soft)'
										: 'var(--ink-faint)'}
									stroke-width={(link.edge.kind === 'co-occurs'
										? hubEdgeWidth(link.edge.weight)
										: 0.7) / context.transform.scale}
									stroke-dasharray={link.edge.kind === 'contains' ? '2 3' : undefined}
									opacity={link.edge.kind === 'co-occurs' ? (lit ? 0.55 : 0.08) : lit ? 0.5 : 0.08}
									pointer-events="none"
								/>
							{/each}

							{#each nodes as n (n.id)}
								{@const sim = n as SimNode}
								{@const node = sim.node}
								{@const dim = nodeDimmed(n.id)}
								{@const slug = node.kind === 'hub' ? node.id.replace('hub:', '') : node.archetypes[0]}
								<!-- visible node: hit-transparent, so the enlarged hit circle below owns interactions -->
								<Circle
									cx={n.x}
									cy={n.y}
									r={sim.r}
									fill={node.kind === 'hub' ? hubFill(slug) : satFill(slug)}
									stroke="var(--canvas)"
									stroke-width={(node.kind === 'hub' ? 2 : 1) / context.transform.scale}
									opacity={dim ? 0.15 : 1}
									pointer-events="none"
								/>
								<!-- enlarged invisible hit area: easy hover/click on small satellites, touch friendly -->
								<Circle
									cx={n.x}
									cy={n.y}
									r={Math.max(sim.r + 5, 11)}
									fill="transparent"
									opacity={dim ? 0 : 1}
									class="cursor-pointer"
									onpointermove={(e) => {
										context.tooltip.show(e, n);
										hovered = n.id;
									}}
									onpointerleave={() => {
										context.tooltip.hide();
										hovered = null;
									}}
									onclick={() => openNode(node)}
								/>
								{#if node.kind === 'hub'}
									<Text
										x={n.x}
										y={(n.y ?? 0) + sim.r + 12 / context.transform.scale}
										fontSize={11 / context.transform.scale}
										textAnchor="middle"
										fill={dim ? 'var(--ink-faint)' : 'var(--ink-soft)'}
										value={node.label}
										pointer-events="none"
									/>
								{/if}
							{/each}
						{/snippet}
					</ForceSimulation>
				</Layer>

				<!-- zoom controls (HTML overlay inside the chart wrapper) -->
				<div class="absolute top-3 right-3 flex flex-col gap-1">
					<button
						class="flex h-8 w-8 items-center justify-center rounded-md border border-ink/15 bg-canvas/80 font-mono text-sm text-ink-soft backdrop-blur transition-colors duration-150 hover:border-accent hover:text-accent"
						aria-label="Zoom in"
						title="Zoom in"
						onclick={() => context.transform.zoomIn()}
					>+</button>
					<button
						class="flex h-8 w-8 items-center justify-center rounded-md border border-ink/15 bg-canvas/80 font-mono text-sm text-ink-soft backdrop-blur transition-colors duration-150 hover:border-accent hover:text-accent"
						aria-label="Zoom out"
						title="Zoom out"
						onclick={() => context.transform.zoomOut()}
					>−</button>
					<button
						class="flex h-8 w-8 items-center justify-center rounded-md border border-ink/15 bg-canvas/80 font-mono text-[10px] text-ink-soft backdrop-blur transition-colors duration-150 hover:border-accent hover:text-accent"
						aria-label="Reset view"
						title="Reset view"
						onclick={() => context.transform.reset()}
					>⟲</button>
				</div>

				<Tooltip.Root>
					{#snippet children({ data })}
						{@const sim = data as SimNode | undefined}
						{#if sim}
							{#if sim.node.kind === 'hub'}
								<Tooltip.Header>{sim.node.label}</Tooltip.Header>
								<Tooltip.List>
									<Tooltip.Item label="listings" value={sim.node.count ?? 0} />
									<Tooltip.Item
										label="open"
										value={`click → /collections/${sim.node.id.replace('hub:', '')}`}
									/>
								</Tooltip.List>
							{:else}
								<Tooltip.Header>{sim.node.label}</Tooltip.Header>
								<Tooltip.List>
									<Tooltip.Item
										label="constellations"
										value={sim.node.archetypes.map((a) => a.replaceAll('-', ' ')).join(', ')}
									/>
									{#if sim.node.purpose}
										<div class="mt-1 line-clamp-3 max-w-72 text-xs opacity-70">
											{sim.node.purpose}
										</div>
									{/if}
									<Tooltip.Item label="open" value="click → listing" />
								</Tooltip.List>
							{/if}
						{/if}
					{/snippet}
				</Tooltip.Root>
			{/snippet}
		</Chart>
	{:else}
		<div
			class="flex h-full items-center justify-center border border-ink/10 font-mono text-[12px] text-ink-faint"
		>
			rendering the constellation…
		</div>
	{/if}
</div>

<p class="mt-2 text-center font-mono text-[11px] text-ink-faint">
	drag to pan · scroll to zoom · hover to light up a constellation · click a hub for its collection,
	a satellite for its listing
</p>
