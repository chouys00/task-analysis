# Project skills

This folder holds **Cursor Agent skills** for this repository. Each skill is a directory with a required `SKILL.md`.

## Layout

```
.cursor/skills/
├── README.md
└── <skill-name>/
    ├── SKILL.md          # required: YAML frontmatter + instructions
    ├── reference.md      # optional: long reference
    ├── examples.md       # optional: examples
    └── scripts/          # optional: helper scripts
```

## Adding a skill

1. Create `.cursor/skills/<skill-name>/` using **kebab-case**; folder name should match the `name` field in frontmatter.
2. Add `SKILL.md` with:
   - **name**: lowercase letters, numbers, hyphens; max 64 characters.
   - **description**: third person; include **what** it does and **when** to use it (trigger terms help discovery).
3. Keep `SKILL.md` under ~500 lines; move bulky content to `reference.md` or `examples.md` and link one level deep from `SKILL.md`.
4. Use forward slashes in paths (e.g. `scripts/validate.ts`), not Windows backslashes.

Do not put custom skills in `~/.cursor/skills-cursor/` (reserved for Cursor built-ins). Use this project folder for repo-specific skills.
