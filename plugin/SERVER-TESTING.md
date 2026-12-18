# Jaytendo Plugin Server Testing (Wii U)

This is the first plugin testing step for **Jaytendo Network (Wii U only)**.

## Goal
Test whether the Wii U plugin/module redirects Nintendo Network URLs to **Jaytendo** servers (not Pretendo).

## Current plugin behavior (scaffold)
- WPS plugin name: `Inkay-Jaytendonetwork`
- WMS module name: `inkay-jaytendo`
- Target network: **Jaytendo only**
- Default domain: `jaytendo.network` (set in `plugin/src/config.cpp`)
- URL patch source list: Nintendo hostnames in `plugin/src/iosu_url_patches.h` (rewritten to Jaytendo domain at patch time)

## Before building
1. Confirm your Jaytendo server domain (or test domain you own/control).
2. Edit `plugin/src/config.cpp` and set:
   - `Config::network_domain = "your-jaytendo-domain.example";`
3. Keep it Jaytendo-only (do **not** set Pretendo domains).

## Build (requires Wii U devkitPro toolchain)
This PC does not have `make`/devkitPro installed, so build on a dev machine with Aroma/WUPS/WUMS toolchain.

```bash
cd plugin
make
```

Expected outputs:
- `plugin/Inkay-Jaytendonetwork.wps`
- `plugin/inkay-Jaytendonetwork.wms`

## Install on Wii U (Aroma)
- Copy `.wps` to `sd:/wiiu/environments/aroma/plugins/`
- Copy `.wms` to `sd:/wiiu/environments/aroma/modules/`
- Reboot console

## Test checklist (manual)
1. Boot Wii U with Aroma.
2. Open plugin config and confirm:
   - "Connect to Jaytendo Network" is enabled
   - status shows Jaytendo target (after restart/module load)
3. Watch for startup notification: should say `Using Jaytendo Network (<domain>)`.
4. Test a network feature that hits patched services (friends/account/NN endpoints) and monitor your Jaytendo server logs.
5. Confirm requests arrive at your Jaytendo server domain (not Nintendo, not Pretendo).
6. If no requests arrive, capture:
   - Aroma logs (UDP/syslog if enabled)
   - Wii U error code shown
   - which app/service was tested

## What this does NOT prove yet
- Full account authentication compatibility
- Full eShop/Miiverse/game matchmaking compatibility
- Security hardening / production readiness

Those need backend endpoints + real hardware traces and iterative patching.
