# Open Arena Online

Browser-based first-person sandbox with an optional WebSocket multiplayer room.

## Server
- Node.js 18+
- Install: `npm install`
- Start: `npm start`
- Health endpoint: `/`
- WebSocket endpoint: same deployed host using `wss://` in production.
- One shared room, maximum 10 connected players.

## Deploy on Render
1. Import this GitHub repository as a **Web Service** on Render.
2. Render detects `render.yaml`; use the Node runtime and the provided start command.
3. After deployment, copy the service hostname, for example `open-arena-online-server.onrender.com`.
4. In `index.html`, replace `wss://YOUR-RENDER-SERVICE.onrender.com` with `wss://` plus your real hostname.
5. Commit the updated `index.html` and publish the HTML using a static host (or open it locally for testing).

The Render free service may sleep when idle, so the first connection after inactivity can take time. A deployed server is not live until the hosting service finishes deployment.

## Multiplayer scope
Player positions and appearance are synchronized. Name labels are shown only for player IDs entered in the friends field. This first version does not synchronize shots, damage, or weapon state.
