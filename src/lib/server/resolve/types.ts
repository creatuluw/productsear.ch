// Resolve — shared types (spec docs/specs/resolve.md).

/** The five tabs, in reader order. */
export const RESOLVE_TABS = ['problem', 'solutions', 'spec', 'your-take', 'suggest'] as const;
export type ResolveTab = (typeof RESOLVE_TABS)[number];

export type PostStatus = 'shortlisting' | 'shortlist' | 'drafting' | 'draft' | 'approved' | 'published' | 'rejected';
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
	/** selection funnel: the case frame (goal, acceptance criteria, requirements) */
	goal?: string;
	criteria?: string[];
	/** selection funnel: per-candidate verdicts from the analysis stage */
	verdicts?: Array<{ listing_id: number; title: string; verdict: string; fit: number; reason: string }>;
}

/** What "solving this problem" means — the bar every corpus candidate must
 * clear. Derived by the LLM before any candidate is judged. */
export interface CaseFrame {
	goal: string;
	acceptance_criteria: string[];
	requirements: string[];
}

export interface PickResult {
	listing_id: number;
	title: string;
	url: string;
	domain: string | null;
	note: string;
}

/** A judged candidate: pick data + the analysis verdict (fit 0-10 + reason). */
export interface CandidatePick extends PickResult {
	fit: number;
	reason: string;
}

/** The stored shortlist: the case frame, the LLM's picks, and the ranked
 * alternates — the owner chooses/edits/swaps before drafting. valid=false
 * means the selection failed the validity gate (fewer than 4 items above
 * 6/10) and drafting is blocked until a re-run passes. */
export interface CandidateSet {
	frame: CaseFrame;
	summary: string;
	picked: CandidatePick[];
	alternates: CandidatePick[];
	valid?: boolean;
	/** corpus-grounded collection tags (from the picked/alternate items' tags) */
	articleTags?: string[];
}

export interface ResolvePost {
	id: string;
	slug: string;
	title: string;
	archetype: string;
	status: PostStatus;
	tabs: Partial<ResolveTabs>;
	reasoningTrail: ReasoningEntry[];
	candidates: CandidateSet | null;
	readerSourced: boolean;
	/** corpus-grounded tags linking the article to its solution items */
	articleTags: string[];
	sourceSuggestionId: string | null;
	publishAt: string | null;
	approvedAt: string | null;
	publishedAt: string | null;
	createdAt: string;
}

export interface SynopsisOption {
	/** ballot key a–c (exactly 3 per ballot) */
	key: string;
	title: string;
	synopsis: string;
	/** 1 short sentence — the sharpest detail that makes the choice easy */
	excerpt?: string;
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
