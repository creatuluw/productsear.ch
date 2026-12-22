const mods = import.meta.glob('../../content/blog/skill.md', {
	query: '?raw',
	import: 'default',
	eager: true
}) as Record<string, string>;

// The blog-writing skill is a committed repo file (src/content/blog/skill.md)
// bundled into the build via Vite's raw glob — fully self-contained, no
// filesystem reads (see docs/adr/0003).
export function blogSkillMd(): string {
	return Object.values(mods)[0] ?? '# blog-writing skill not found';
}
