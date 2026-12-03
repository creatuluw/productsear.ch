import { fail } from '@sveltejs/kit';
import { requireAdmin } from '$lib/server/admin-guard';
import { db } from '$lib/server/db';
import { sql } from 'drizzle-orm';
import type { PageServerLoad } from './$types';

const SCHEMA = 'te9_dev';
const PAGE_SIZE = 25;

async function listTables(): Promise<string[]> {
	const rows = await db.execute<{ table_name: string }>(sql`
		SELECT table_name FROM information_schema.tables
		WHERE table_schema = ${SCHEMA} AND table_type = 'BASE TABLE'
		ORDER BY table_name`);
	return rows.map((r) => r.table_name);
}

async function getColumns(table: string): Promise<Array<{ name: string; type: string }>> {
	const rows = await db.execute<{ column_name: string; data_type: string }>(sql`
		SELECT column_name, data_type FROM information_schema.columns
		WHERE table_schema = ${SCHEMA} AND table_name = ${table}
		ORDER BY ordinal_position`);
	return rows.map((r) => ({ name: r.column_name, type: r.data_type }));
}

export const load: PageServerLoad = async ({ url }) => {
	const tables = await listTables();
	const table = url.searchParams.get('table') ?? '';
	const page = Math.max(1, Number(url.searchParams.get('page') ?? 1) || 1);

	if (!table || !tables.includes(table)) {
		return { tables, table: '', columns: [], rows: [] as Record<string, unknown>[], total: 0, page: 1, pageCount: 1 };
	}

	// safe: table is validated against the information_schema list
	const quoted = `"${SCHEMA}"."${table}"`;
	const countRows = await db.execute<{ n: number }>(sql.raw(`SELECT count(*)::int AS n FROM ${quoted}`));
	const total = countRows[0]?.n ?? 0;
	const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
	const safePage = Math.min(page, pageCount);

	const columns = await getColumns(table);
	const offset = (safePage - 1) * PAGE_SIZE;
	const dataRows = await db.execute<Record<string, unknown>>(
		sql.raw(`SELECT * FROM ${quoted} ORDER BY 1 LIMIT ${PAGE_SIZE} OFFSET ${offset}`)
	);

	return {
		tables,
		table,
		columns,
		rows: dataRows,
		total,
		page: safePage,
		pageCount
	};
};
