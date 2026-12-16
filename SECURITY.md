# Security

## Supported versions

Corbi is pre-release (scaffolded foundation). Fixes land on the main
development line; there are no supported release branches yet.

## Reporting a vulnerability

Please report privately — do not open a public issue.

- Preferred (once published): GitHub private vulnerability reporting
  via the repository's Security tab.
- Until then: contact the maintainers through the channel listed in
  the repository profile. (Owner: replace this line with the real
  contact before publishing.)

Include: affected component, reproduction steps, impact assessment,
and any suggested fix. Expect acknowledgement within a few days.

## Scope notes

- Never commit secrets (tokens, keys, `.env` files). `.env.example`
  documents required variables without values.
- Browser research tooling binds CDP to loopback only; do not expose
  browser control ports beyond your machine.
