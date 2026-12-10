# Domain Docs

How the engineering skills consume this repository's domain documentation. The repository is single-context: one `GLOSSARY.md` and one `docs/adr/` at the root.

## Before exploring, read these

- **`GLOSSARY.md`**: the terms of the repository.
- **`docs/adr/README.md`**: the decisions, one row each. Read the ADRs that touch the area you are about to work in.

If a file does not exist, proceed silently. The `/domain-modeling` skill creates them when a term or a decision gets resolved.

## Use the glossary's vocabulary

Name a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name) by its `GLOSSARY.md` term, never by a synonym under its `_Avoid_` line.

A concept missing from the glossary is either language the project does not use (reconsider) or a real gap (note it for `/domain-modeling`).

## Flag ADR conflicts

Output that contradicts an ADR says so instead of overriding it silently:

> _Contradicts ADR 0003 (one MMKV registry), but worth reopening because…_
