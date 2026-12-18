# Jaytendo Network Discord Bot (Prototype)

This is the **Discord bot step** for Jaytendo Network (free tools only).

## Features in this version
- Bot online/offline console logs
- **Rotating presence/status states** (shows Jaytendo Wii U development states, **which game/service**, and more)
- Slash commands:
  - `/help`
  - `/status`
  - `/states` (shows the rotating status/game/service states list)
  - `/agreement`
  - `/support`
  - `/modpanel` (mod/owner roles only)
  - `/say` (mod/owner roles only, sends a bot message)
- Prefix commands (fallback): `!help`, `!status`, `!states`, `!agreement`, `!support`, `!modpanel`, `!say`
- Optional moderation notification message on startup (if `MOD_LOG_CHANNEL_ID` is set)

## Presence / states (which game and more)
The bot rotates presence messages automatically every `BOT_STATUS_INTERVAL_SECONDS` seconds (default 30).

Edit `src/presence.js` to customize:
- activity text
- activity type (`Playing`, `Watching`, `Listening`, `Competing`)
- bot status (`online`, `idle`, `dnd`)
- which game/service is shown (examples included: **Miiverse**, **Friends service**, **Mario Kart 8**, **Splatoon**, **Super Mario 3D World**, network status/support/agreement/moderation)

Use `/states` (or `!states`) in Discord to view the current configured rotation list.

## Important limitations (current step)
- No real backend connection yet (network status is manual/config-based).
- No account linking or real moderation database actions yet.
- Role checks use Discord role IDs from `.env` (simple first step). If no role IDs are set, it falls back to Discord `Manage Guild`/`Administrator` permission checks.
- Slash commands must be registered before they appear in Discord (script included).

## Setup (free)
1. Install Node.js 18+.
2. In Discord Developer Portal, create an application + bot and copy the bot token.
3. In the Bot settings, enable **Message Content Intent** (needed for prefix commands like `!help`). Slash commands still work without prefix usage.
4. Invite the bot to your server (scopes: `bot`, `applications.commands`).
5. In this folder:

```powershell
cd "C:\Users\dj783\OneDrive\Documents\Jaytendo network 2\bot"
copy .env.example .env
npm install
```

6. Edit `.env` and fill in at least:
- `DISCORD_TOKEN`
- `DISCORD_CLIENT_ID` (for command registration)
- `DISCORD_GUILD_ID` (recommended for instant guild command registration)

7. Register slash commands (guild-based, fast):

```powershell
npm run register-commands
```

8. Start the bot:

```powershell
npm start
```

## Run 24/7 on your PC (auto-restart + auto-start on login)

I added Windows launcher scripts in this folder:
- `run-bot.cmd` = runs the bot in a loop (auto-restarts if it crashes/exits) and writes logs
- `start-bot-background.cmd` = starts the launcher in a minimized background window
- `stop-bot.cmd` = stop instructions

### Start it now (background)
Double-click `start-bot-background.cmd`  
or run:

```powershell
cd "C:\Users\dj783\OneDrive\Documents\Jaytendo network 2\bot"
.\start-bot-background.cmd
```

### Auto-start when you log into Windows
A Startup folder launcher was created for your user:
- `C:\Users\dj783\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup\JaytendoNetworkDiscordBot.cmd`

That means when you log into Windows, it will start the bot launcher automatically.

### Important (24 hours every single day)
This setup runs on **your PC**. For it to be online 24/7 every day:
- your PC must be on
- Windows must be logged in (or at least your user session available for Startup)
- internet must be connected
- sleep/hibernate should be disabled if you want nonstop uptime

If the PC turns off, restarts, or loses internet, the bot goes offline until the PC is back on and the launcher starts again.

### Logs
- `bot/logs/bot-launcher.log` (start/restart events)
- `bot/logs/bot-runtime.log` (bot output/errors)

## Config (.env)
See `.env.example` for all options (links, role IDs, mod log channel, status text, rotation interval).

## Next bot step (after backend exists)
- Pull real network status from backend API
- Add real moderation commands (ban/unban/report review) with backend auth/permissions
- Add account support commands tied to Jaytendo accounts
- Add audit logging to a mod log channel and database
