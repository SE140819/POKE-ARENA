---
description: Generate a 3D .glb mesh for one or more Pokemon via TRELLIS HF Space
argument-hint: <pokemon-name> [more names...]
---

Generate 3D meshes for: $ARGUMENTS

Use the `pokemon-3d-mesh` skill. The user has not yet provided HF_TOKEN in this session — ask for one (HF read token from https://huggingface.co/settings/tokens) before running unless they confirm they want to use a previously-set env var.

After generation, verify each `public/models/<name>.glb` exists, and report sizes + total time. Suggest the user open `/pokemon/<name>/arena` to see the result.
