# GameVerse — LAN edition
Node.js 22+ required on host only. Run `npm install` once, then `npm run lan`. The terminal prints localhost and detected private IPv4 addresses. Friends on the same network open a reachable printed address (port 3000), enter a nickname and join with the six-character code. Allow Node.js on private networks in Windows Firewall. Guest Wi-Fi isolation may prevent access. Do not forward the port to the internet.
 
Phase 2: real in-memory private rooms, 12 players, host game selection, ready state, lobby updates and 60-second transport reconnection. Reloading or closing the lobby loses the session; server restart clears rooms. All 15 games remain previews; gameplay starts in Phase 3. No cloud services needed.
 
Tests: `npm test`. Build: `npm run build`. Development: run `npm run dev:server` and `npm run dev` in separate terminals.
