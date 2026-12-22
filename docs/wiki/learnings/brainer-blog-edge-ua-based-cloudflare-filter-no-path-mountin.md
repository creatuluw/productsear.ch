---
type: Learning
title: "Brainer blog edge: UA-based Cloudflare filter, no path mounting, empty shell"
description: "**Discovered 2026-12-14 while integrating blog.productsear.ch:**"
tags: [brainer, cloudflare, blog, dns, gotcha]
timestamp: "2026-12-14T08:45:07.899Z"
---

# Brainer blog edge: UA-based Cloudflare filter, no path mounting, empty shell

**Discovered 2026-12-14 while integrating blog.productsear.ch:**

- `blog.productsear.ch` is a CNAME to `sites.brainer.one` — a **Brainer** app (brainer.ceo AI site-builder). The Cloudflare zone fronting it is **Brainer's**, not ours (nameservers are GoDaddy/domaincontrol.com; the apex has no Cloudflare). We cannot change its WAF rules.
- The blog was an **empty shell** at inspection time: H1 "Tools for the work people do", a task-search CTA, zero articles ("No articles yet").
- **Brainer's Cloudflare filter is UA-based**: curl default UA and spoofed bot UAs (GPTBot, Googlebot, PerplexityBot) get 403/challenge; a plain Chrome UA gets 200 without JS. Server-side fetches from Railway therefore work *today* with a browser UA — but that's evasion, not a contract, and breaks silently if Brainer tightens fingerprinting. Don't build production dependencies on it.
- **Brainer can't mount a site at a path** (no productsear.ch/blog hosting on their side — confirmed in their own support text). Their suggested integration: main app redirects `/blog` → subdomain with 308.
- Gotcha when testing redirects locally: `node build` + `curl` with a `Host:` header is the only reliable way to exercise host-conditional hooks logic; `event.url.host` excludes the port on standard schemes.
