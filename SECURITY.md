# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| 0.x (pre-release) | Yes |

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Email: surya.deevi@gmail.com  
Subject line: `[SECURITY] claude-code-compass — brief description`

Include:
- Description of the vulnerability
- Steps to reproduce
- Affected versions
- Your assessment of severity (critical/high/medium/low)

You will receive acknowledgment within 72 hours. If you do not hear back, follow up in the same email thread.

## Disclosure Policy

- Vulnerabilities will be fixed before public disclosure
- Credit given to reporters (unless anonymity is requested)
- No bug bounty program at this time

## Security Model

The full security model is in [SECURITY_MODEL.md](SECURITY_MODEL.md). Key properties:

1. **Local-first** — no data leaves the machine by default
2. **Tier 1 data never transmitted** — secrets, file paths, API keys stay local
3. **Telemetry opt-in** — disabled by default; explicit user opt-in required
4. **No eval, no dynamic require** — the hooks runner sandboxes community hooks
5. **Registry integrity** — community templates and hooks are validated against a schema before use

## Known Limitations (Pre-1.0)

The security model requires two designated reviewer sign-offs before the 1.0 release. Until then, treat this software as a development tool and do not use it in automated pipelines with elevated credentials.
