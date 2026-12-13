# Security policy

## Reporting a vulnerability

Report vulnerabilities privately through
[GitHub private vulnerability reporting](https://github.com/Ronald-Cifuentes/tax-colombia-frontend/security/advisories/new).
Do not open a public issue. Include the affected version or commit, the steps to reproduce and the
impact you observed.

## Supported versions

Only the latest commit of the `main` branch receives security fixes.

## Secrets

The frontend needs no secrets: every credential lives in the backend, and the browser reaches it
through the same-origin proxy. No secret may be committed, baked into an image or written as a
default in a compose file. CI scans the full git history with gitleaks and `.gitleaks.toml`; tests
generate tokens and passwords at run time.

The demo API serves fictitious data only. It never reads request bodies, refuses every write and
must never be connected to real systems.

## Hardening

- Images are pinned by tag and sha256 digest; Dependabot proposes updates after a seven-day
  cooldown.
- Containers run as non-root users with a read-only root filesystem, `cap_drop: [ALL]`,
  `no-new-privileges`, CPU and memory limits and healthchecks; tmpfs mounts exist only where nginx
  or Node must write.
- The UI port binds to 127.0.0.1 and the Docker socket is never mounted.
- nginx sends a strict Content-Security-Policy with `frame-ancestors 'none'`, `nosniff`,
  `Referrer-Policy: no-referrer`, a restrictive `Permissions-Policy` and
  `Cross-Origin-Opener-Policy: same-origin`.
