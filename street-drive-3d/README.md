# STREET DRIVE 3D — Online prototype

A playable browser prototype: low-poly 3D city, driving controls, a 12-car market, local saved garage/credits, player presence and chat over WebSockets.

## Run locally
1. Install Node.js 18 or newer.
2. In this folder run:
   ```bash
   npm install
   npm start
   ```
3. Open http://localhost:8080 in a browser.
4. Open the same address in another browser/device on the same network to test multiplayer. For phones on the same Wi-Fi, use the computer's LAN IP and port 8080.

## Public multiplayer
Deploy this folder to a Node.js host that supports persistent WebSocket connections (for example a VPS or a WebSocket-capable app host). Set the start command to `npm start` and expose the assigned port. Use HTTPS/WSS in production. GitHub Pages alone cannot run the WebSocket server.

## Controls
- W / Up: accelerate
- S / Down: reverse/brake
- A / Left and D / Right: steer
- R: reset position
- Touch buttons on mobile
- Market: buy/select cars using demo credits

## Important prototype limits
This is an early playable prototype, not a finished commercial release. Multiplayer currently synchronizes player positions and chat; accounts, authoritative physics, persistent cloud inventory, anti-cheat, moderation, matchmaking, polished vehicle models/audio, and mobile store builds are not implemented. Credits and purchases are stored locally in the browser and are not real-money transactions. Three.js is loaded from unpkg, so an internet connection is needed.
