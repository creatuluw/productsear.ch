// Resolve — shared types (spec docs/specs/resolve.md).

/** The five tabs, in reader order. */
export const RESOLVE_TABS = ['problem', 'solutions', 'spec', 'your-take', 'suggest'] as const;
export type ResolveTab = (typeof RESOLVE_TABS)[number];

export type PostStatus = 'drafting' | 'draft' | 'approved' | 'published' | 'rejected';
export type SuggestionKind = 'solution' | 'future_problem';
export type SuggestionStatus = 'pending' | 'approved' | 'rejected' | 'ballot_used';

/** Tab body of a resolve post — stored as one jsonb in resolve_posts.tabs. */
export interface ResolveTabs {
	problem: {
		intro: string;
		synopsis: string;
	};
	solutions: {
		intro: string;
		items: Array<{
			listing_id: number;
			title: string;
			url: string;
			domain: string | null;
			/** why this listing helps with the problem */
			note: string;
		}>;
	};
	spec: {
		/** high-level spec, copy-feedable to an LLM */
		body: string;
	};
	'your-take': {
		/** grilling prompt derived from the full article — publish-time, stored */
		prompt: string;
	};
}

/** One entry of the draft's reasoning trail — what was searched, what came
 * back, and why the drafter kept what it kept. */
export interface ReasoningEntry {
	step: string;
	/** corpus searches run for tab-2 candidates */
	query?: string;
	candidates?: Array<{ title: string; listing_id: number }>;
	picked?: Array<{ listing_id: number; title: string }>;
	/** why these picks / why this content */
	rationale?: string;
}

export interface ResolvePost {
	id: string;
	slug: string;
	title: string;
	archetype: string;
	status: PostStatus;
	tabs: Partial<ResolveTabs>;
	reasoningTrail: ReasoningEntry[];
	readerSourced: boolean;
	sourceSuggestionId: string | null;
	publishAt: string | null;
	approvedAt: string | null;
	publishedAt: string | null;
	createdAt: string;
}

export interface SynopsisOption {
	/** ballot key a–e */
	key: string;
	title: string;
	synopsis: string;
	archetype: string;
	/** where this candidate came from */
	source: 'reader' | 'corpus';
	suggestion_id?: string;
}

export interface SynopsisBallot {
	id: string;
	week: string;
	synopses: SynopsisOption[];
	selectedKey: string | null;
	selectedAt: string | null;
	postId: string | null;
	createdAt: string;
}

export interface ArticleSuggestion {
	id: string;
	kind: SuggestionKind;
	body: string;
	archetype: string | null;
	status: SuggestionStatus;
	postId: string | null;
	createdAt: string;
}

/** Per-article anonymous metrics (lifetime). */
export interface ArticleMetrics {
	views: number;
	tabClicks: number;
	/** total read time in minutes, rounded */
	readMinutes: number;
	copies: number;
	/** clicks per tab key */
	perTab: Record<string, number>;
}
