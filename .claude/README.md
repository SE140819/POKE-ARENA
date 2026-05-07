# `.claude/` — project automation for Claude Code

This folder configures Claude Code's behavior when working inside POKE-ARENA. Anyone with Claude Code installed who clones the repo gets the same skills, commands, and permission policy automatically.

## Layout

```
.claude/
├── settings.json          Permissions, hooks, env (project-scope, committed)
├── README.md              This file
├── skills/                Reusable workflows the model can invoke by description
│   ├── pokemon-3d-mesh/SKILL.md
│   ├── pokemon-pixel-sprite/SKILL.md
│   └── pokemon-data-refresh/SKILL.md
└── commands/              Slash commands (typed by user as /name)
    ├── gen3d.md           /gen3d <name>
    ├── pixelize.md        /pixelize <name> [--gif]
    └── refresh-data.md    /refresh-data
```

## How each piece is used

**`settings.json`** — Pre-allows common dev commands (`npm run dev`, `git status`, the Python venv binary…) so Claude doesn't prompt for permission every time. Denies destructive operations explicitly. Project-scope; takes precedence over user-scope settings.

**`skills/<name>/SKILL.md`** — A self-contained workflow. The frontmatter `description` is what the model reads to decide whether to invoke it. The body is the playbook Claude follows. These are good for multi-step pipelines (fetch → process → wire into UI).

**`commands/<name>.md`** — A slash command typed by the user. The body is a prompt template; `$ARGUMENTS` (or `$1`, `$2`…) is substituted with the user's input. Use these for fast, frequent operations.

## When to add a skill vs a slash command vs a doc

| Need | Use |
|------|-----|
| Workflow Claude should follow autonomously when it sees a relevant task | **Skill** |
| Shortcut you want to type repeatedly with arguments | **Slash command** |
| Convention/structure Claude should always follow | **CLAUDE.md** at repo root |
| Permission to run a command without prompting | **settings.json** `permissions.allow` |
| Behavior tied to events (e.g., before commit) | **Hook** in `settings.json` |

## Reusing this config in a different project

The shape is generic. To port:
1. Copy `.claude/` into the new repo root.
2. Edit `settings.json` `permissions.allow` to match its build commands.
3. Update or remove the Pokemon-specific skills/commands.
4. Replace `CLAUDE.md` at the repo root with that project's conventions.

## Updating

When a new pipeline is added (e.g., a sound-effect generator), add:
- A `SKILL.md` if it's complex and Claude should auto-invoke
- A slash command if you'll trigger it manually with arguments
- A short paragraph in `CLAUDE.md` if it changes how the project is structured
