# TapDesk Global Static Site (`https://wangyanshang.github.io/tapdesk/`)

Pure English-first, zero-cookie, zero-account static site for **TapDesk** — Pocket AI Agent Cockpit & Zero-Knowledge Mac Remote Control, deployed to GitHub Pages (`wangyanshang/tapdesk` `main` branch `/`) and ready for zero-config Cloudflare Pages (`dist/`).

## Structure

- `dist/index.html` — Main landing page: device-aware primary CTA, above-the-fold 15.967s real-capture demo video (`assets/tapdesk-demo-15s.mp4`) + switchable 4-step native screenshot walkthrough, App Store Launch & $14.99 Early Bird Waitlist form, Apple Notarized Mac v2.5.5 DMG, iOS + Watch Public TestFlight LIVE (`YtPqT7DB`, v2.9.8 internal beta verified), LIVE Android v2.1.0 Google Play & HarmonyOS v2.0.0 AppGallery links, AI Agent Cockpit (`ade.v1`), Apple Watch Standalone Companion (`system.v1`) four-scenario coverage, Competitor Comparison Table, Self-Hosted MIT Relay, Free Forever vs TapDesk Pro Pricing, dedicated `#windows` MIT Open-Source Companion (`v1.1.3`, SignPath Foundation signing pending), 6-item FAQ, and bottom `#release-history` section.
- `dist/security/index.html` — Zero-Knowledge Cryptographic Whitepaper (`MT3E` Curve25519 + HKDF-SHA256 + AES-256-GCM + `MTP2`).
- `dist/privacy/index.html` — Privacy Policy (zero-account/zero-telemetry/zero-cookie apps & MIT relay + honest optional website Launch Waitlist & cookieless aggregate counter disclosure).
- `dist/terms/index.html` — Terms of Service (Free Forever vs TapDesk Pro, MIT open-source relay, managed 5G relay fair-use, experimental preview disclaimer).
- `dist/support/index.html` — Setup & Troubleshooting Guide (Mac v2.5.5, Windows `v1.1.3` MIT, iOS TestFlight LIVE / v2.9.8 internal beta, Android v2.1.0 Google Play LIVE, HarmonyOS v2.0.0 AppGallery LIVE, macOS permissions, Global Edge Relay & MIT self-host).
- `dist/assets/` — Authentic 15.967s web demo video (`tapdesk-demo-15s.mp4`, `0.843 MiB`) + poster (`tapdesk-demo-poster.png`), PII-free native screenshots (`screen-pair-mac.png`, `screen-agent-cockpit.png`, `screen-desktop-loupe.png`, `screen-desktop-classic.png`, `screen-watch-cockpit.png`, `screen-watch-remote.png`), `github-social-preview.png` (`1280×640`), `styles.css`, `app.js`.
- `dist/og-tapdesk.png` (`1200×630`), `dist/llms.txt`, `dist/robots.txt`, `dist/sitemap.xml`, `dist/_headers`, `dist/favicon.svg`.

## Local Preview

```bash
python3 -m http.server 8788 --directory dist
```
