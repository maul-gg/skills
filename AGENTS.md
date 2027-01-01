# AGENTS.md

Our projects install skills from this repository with the `skills` CLI and commit the copies.

## Rules

- Put each skill in `skills/<name>/SKILL.md`. Match its frontmatter `name` to the folder.
- Explain what the skill does and when to use it in `description`.
- Keep everything the skill needs in its folder. Only that folder is installed.
- Keep the skills table in `README.md` in sync with the names and descriptions.

## Checking your work

Run `npx skills add . --list` and compare the list with `README.md`.
