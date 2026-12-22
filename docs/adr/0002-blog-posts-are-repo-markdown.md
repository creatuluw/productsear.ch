# Blog posts live as repo markdown, not Postgres

Status: accepted

Blog posts are markdown files with YAML frontmatter committed to the repository and bundled at build time, mirroring the reference blog at `E:\patrick.te9.nl`. There is no admin UI and no blog-posts database table; publishing is a git change plus deploy. Chosen over a DB-backed editor (as Resolve and The Drum use) because the blog is human-authored prose and the owner asked to mirror the file-based pattern.
