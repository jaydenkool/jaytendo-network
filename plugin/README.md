# Jaytendo Network Wii U Plugin (Aroma / WUPS + WUMS)

This folder contains a **Jaytendo-branded Inkay-style plugin scaffold** for Aroma (Wii U only).

## Output targets (what you asked for)
- `Inkay-Jaytendonetwork.wps` (Wii U Plugin System plugin, user-facing config in Aroma plugin menu)
- `inkay-Jaytendonetwork.wms` (Wii U Module System module, applies patches)

The code is structured like Inkay:
- `wps/` builds the `.wps` plugin (config menu + calls module exports)
- `src/` builds the `.wms` module (patch logic / network selection)

## Important note (honest)
- This build is intended for **Jaytendo Network on Wii U only** (not Pretendo).
This environment does **not** have devkitPro/wut/WUPS/WUMS toolchains installed, so I could **not compile** the `.wps/.wms` binaries here.
I created the source/build files so you can build them on a Wii U homebrew dev setup (or with Docker like Inkay).

## What this scaffold currently does
- Rebrands module/plugin names to Jaytendo
- Provides a Jaytendo config toggle (`Connect to Jaytendo Network`) in the WPS (Jaytendo-only, no Pretendo/custom network selection)
- Forces `network_selection` to `jaytendo` in the WMS config (Jaytendo-only build)
- Applies the **same IOSU URL patching approach** as Inkay (rewrites `nintendo.net` -> configured network domain) and the 5.5.5/5.5.6 NoSSL kernel patch
- Shows a Jaytendo startup notification

## What still needs real Jaytendo server work
- Actual Jaytendo service endpoints/domains and backend compatibility
- Account/auth flows for Jaytendo
- Game-specific patches/testing
- Real Wii U hardware testing

## Build (same style as Inkay)
### Docker (recommended)
Use an Inkay-like dev container setup and run `make` in `plugin/`.

### Native devkitPro
You need devkitPPC/wut/WUMS/WUPS + required libs (same family as Inkay: libmocha/libkernel/libfunctionpatcher/libnotifications etc.). Then run:

```powershell
cd ".\plugin"
make
```

Expected outputs (after successful build):
- `plugin/Inkay-Jaytendonetwork.wps`
- `plugin/inkay-Jaytendonetwork.wms`

## Files to review/change for Jaytendo
- `src/config.h` / `src/config.cpp` (Jaytendo-only network selection + defaults)
- `wps/src/main.cpp` (plugin menu text)
- `src/main.cpp` (notifications/version/module metadata)
- `src/iosu_url_patches.h` (URL patch list; currently same structure as Inkay)
