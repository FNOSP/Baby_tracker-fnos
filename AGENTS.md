## Go development

Before any Go coding, review, debugging, troubleshooting, or setup task, load the `samber/cc-skills-golang@golang-how-to` skill first — it routes to whichever other Go skills the task needs.

## Release metadata

- Keep the manifest `desc` field at the approved content from commit `77411b8`. Do not add feature announcements, implementation details, compatibility notes, or version-specific changes there.
- Record only software functionality, behavior, and interface changes in `CHANGELOG.md`. Exclude documentation, build and release workflow, packaging metadata, version-only, and repository maintenance changes unless they directly change user-facing software behavior.
- Mirror the same software-only scope in the manifest `changelog` field.
- By default, `CHANGELOG.md` and the manifest `changelog` should contain only the latest release. Preserve older release entries only when the user explicitly asks to retain them.

## fnOS customization

- Before syncing upstream or changing gateway, authentication, packaging, data persistence, or release files, read `docs/FNOS_CUSTOMIZATION.md` and preserve its protected fnOS behavior and regression checks.
