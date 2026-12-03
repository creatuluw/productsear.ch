// Tests for the ballot email body (run: npx tsx --test src/lib/server/resolve/emails.test.ts).
// Covers the creation-date line the owner uses to tell ballots apart in the inbox,
// including the guard against an invalid/missing createdAt.

import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.DRUM_APPROVAL_SECRET ??= 'test-secret';

const { buildBallotHtml } = await import('./emails');
import type { SynopsisBallot } from './types';

function fixture(createdAt: string): SynopsisBallot {
	return {
		id: 'ballot-1',
		week: '2026-W49',
		createdAt,
		selectedKey: null,
		selectedAt: null,
		postId: null,
		synopses: [
			{
				key: 'a',
				title: 'Candidate one',
				synopsis: 'First candidate synopsis.',
				excerpt: 'A sharp detail.',
				archetype: 'tooling',
				source: 'reader'
			},
			{
				key: 'b',
				title: 'Candidate two',
				synopsis: 'Second candidate synopsis.',
				archetype: 'search',
				source: 'corpus'
			}
		]
	};
}

test('ballot email shows the formatted creation date', () => {
	const iso = '2026-12-03T12:00:00Z';
	const html = buildBallotHtml(fixture(iso));
	// Same formatting expression as the implementation, so the assertion is TZ-safe.
	const expected = new Date(iso).toLocaleDateString('en-US', {
		weekday: 'long',
		month: 'long',
		day: 'numeric',
		year: 'numeric'
	});
	assert.ok(html.includes(expected), `expected formatted date "${expected}" in email html`);
	assert.ok(html.includes('2026'));
});

test('ballot email omits the date line when createdAt is missing or invalid', () => {
	for (const createdAt of ['', 'not-a-date']) {
		const html = buildBallotHtml(fixture(createdAt));
		assert.ok(!html.includes('NaN'), 'invalid date must not leak as NaN');
		assert.ok(!html.includes('2026'), 'no date line should render');
	}
});

test('ballot email still renders candidates and choose links', () => {
	const html = buildBallotHtml(fixture('2026-12-03T12:00:00Z'));
	assert.ok(html.includes('2 resolve candidates'));
	assert.ok(html.includes('Candidate one'));
	assert.ok(html.includes('Candidate two'));
	assert.ok(html.includes('Draft this one'));
	assert.ok(html.includes('purpose=choose_synopsis'));
});
