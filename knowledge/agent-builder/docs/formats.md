# Subagent and skill formats

Subagent: `.claude/agents/<name>.md`, YAML frontmatter (`name`, `description`, `model`, `tools` / `disallowedTools`, `skills`, `color`) + system prompt. Loaded at session start.
Skill: `.claude/skills/<name>/SKILL.md` with `name` + `description` frontmatter and instructions.

Sources: https://code.claude.com/docs/en/sub-agents ; https://code.claude.com/docs/en/skills (read 2026-11-27).
