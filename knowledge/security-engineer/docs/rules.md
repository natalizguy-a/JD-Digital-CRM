# Security rules in order

1. No secrets in the browser or repo. 2. RLS on every table. 3. Users can't change their role. 4. Functions verify token + super_admin. 5. Fine-grained GitHub token, one repo, Contents R/W, 90 days. 6. Server-side path allow-list + size limit. 7. Rate limits. 8. CSP and security headers. 9. Kill switches.

Sources: docs/07-security.md; OWASP Top 10 https://owasp.org/www-project-top-ten/ (read 2026-11-27).
