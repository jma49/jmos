# 0031. Cloudflare Workers with static assets

A shared hosting quota can take the site offline even when its build
succeeds. Serve the Astro output as static assets on Cloudflare and use
one Worker for the API, redirects, the room policy and the scheduled
database read. This keeps most asset requests outside compute quotas.

Keep Supabase in place. Moving storage and identities would add a data
migration without addressing hosting availability. Retain the Vercel
configuration for rollback and reuse its security policies and redirects
to avoid maintaining two lists.
