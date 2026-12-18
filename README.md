# Jaytendo Network (New Project)

This repository is the starting workspace for **Jaytendo Network**, an independently developed Wii U online network project.

## Current status
- **Project state:** New project scaffold + website prototype + Discord bot prototype created.
- **Approved plan:** Yes (user approved).
- **Current focus:** Website prototype improved; Discord bot prototype built (presence states + basic commands).

## What is included now
- `website/` — Static website prototype (Home, Agreement, Login/Register, Support, Status, Docs, Mod Panel)
- `bot/` — Discord bot prototype (rotating presence states, slash/prefix commands, mod notification hook)
- `docs/` — Project documentation (including approved Agreement v1 text record)
- `backend/` — Placeholder for future Python backend
- `plugin/` — Wii U Aroma plugin/module scaffold (Inkay-style, Jaytendo-only target names)

## Important notes
- The **Mod Panel** is currently a **local demo/prototype** (no real backend authentication yet).
- The **Discord bot** is a prototype (no real backend/database moderation actions yet).
- Real moderation/security enforcement (secure login, roles, bans, reports, audit logs) will be implemented in the backend phase.
- The Account Agreement shown on the website is the **user-approved v1 rule set** (20 rules) and must not be changed without approval.

## Run the website locally (free)
Because this is a static site right now, you can open the files directly or run a simple local server.

### Option A: Open directly
Open `website/index.html` in your browser.

### Option B: Python local server (recommended)
From the project folder:

```powershell
cd ".\website"
python -m http.server 8000
```

Then open: `http://localhost:8000`

## Run the Discord bot (prototype)
See `bot/README.md` for full setup. Quick version:

```powershell
cd ".\bot"
copy .env.example .env
npm install
npm run register-commands
npm start
```

You must set `DISCORD_TOKEN` (and client/guild IDs for command registration) in `bot/.env`.

## Next planned steps
1. Build Python backend foundation (API, DB, logging, validation, config)
2. Implement account system (register/login/logout, secure password hashing, account DB)
3. Implement agreement acceptance tracking/enforcement (version + acceptance date)
4. Connect website mod panel and Discord bot to real backend auth/roles/permissions
5. Add moderation, Wii U plugin integration, and verified error-code documentation

## Development rules followed
- Existing project inspected before changes
- No existing plugins/modules deleted
- No unnecessary rewrites
- Step-by-step development
- Free tools only
