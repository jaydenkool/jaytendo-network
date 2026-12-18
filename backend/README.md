# Jaytendo Backend Test Server (Free, Local)

This is a **free local test server** for Jaytendo Network plugin/server testing.
It runs on your own PC (no paid hosting).

## What it does now
- Starts a local HTTP server (default `http://127.0.0.1:8787`)
- Logs every incoming request to console and `backend/logs/requests.log`
- Returns simple JSON responses so you can confirm the plugin/server path is reaching a Jaytendo server
- Includes a basic health endpoint: `/health`

## What it does NOT do yet
- Real Jaytendo account system / NN auth
- Real Wii U service implementations (friends, eShop, Miiverse, etc.)
- HTTPS certificate setup for real Wii U console testing
- Public internet hosting / DNS

## Run (free, on your PC)

### Option A: Double-click
- `start-server.cmd`

### Option B: PowerShell
```powershell
cd "C:\Users\dj783\OneDrive\Documents\Jaytendo network 2\backend"
node src/server.js
```

Then test in a browser (while the server window is still running):
- `http://127.0.0.1:8787/health`
- `http://127.0.0.1:8787/`

## If the page says "can't be reached"
- Make sure the server is running (the command window must stay open).
- Try `http://localhost:8787/health`.
- If port `8787` is already used, start with a different port:

```powershell
cd "C:\Users\dj783\OneDrive\Documents\Jaytendo network 2\backend"
$env:PORT=8888; node src/server.js
```

Then open `http://127.0.0.1:8888/health`.

## Change port (optional)
PowerShell:

```powershell
$env:PORT=8787; node src/server.js
```

## Important limits (honest)
- “Free forever server” is not something any third-party host can truly guarantee. This local PC server is free to run, but it only works while your PC is on.
- For **real Wii U plugin testing**, your console must be able to reach the server using the domain configured in the plugin (`plugin/src/config.cpp`, default `jaytendo.network`) over the ports/protocols the Wii U expects (often HTTPS/443).
- To test from a real Wii U on your network/internet, you still need:
  - DNS that points Jaytendo hostnames (like `account.<domain>`) to your server
  - proper ports (80/443) and/or port forwarding
  - HTTPS certificates trusted/handled appropriately (the plugin scaffold includes NoSSL-style patching like Inkay, but real testing is still required)

## Next backend step (after this test server)
- Add real Python backend/API + database (accounts, agreement acceptance, moderation)
- Implement Jaytendo service endpoints needed by the Wii U plugin
- Add secure auth, logging, and deployment config
