# GameVerse ✦
A 15-mini-game party platform for friends. Built with React, TypeScript and Vite. Game engines (Phaser + Three.js) will power the individual games in later milestones.

## Phase 1
- Responsive game catalog with categories and search
- Private room **UI prototypes** with preview codes (not live multiplayer)
- Shared catalog and room domain logic with tests
- Game adapter interface for future Phaser/Three.js integration
- GitHub Actions CI

**Important:** The 15 games are listed in the catalog; they are **not playable yet**. Room codes shown in this phase are local demonstrations; they are not stored or accessible to other visitors.

## Run locally
Requires Node.js 22+.
```bash
npm install
npm run dev
```
Open the URL printed by Vite (normally http://localhost:5173).

## Test / production build
```bash
npm run test
npm run build
```

## Development milestones
1. **Foundation (this branch):** catalog, UI, room model, adapter contract, tests, CI.
2. **Private multiplayer:** server-authoritative Express + Socket.IO server, persistent rooms, invitations, ready state, reconnect handling.
3. **First playable games:** Tank Wars, Neon Snake Battle, Bomb Arena.
4. **Remaining games:** add Phaser/Three.js implementations, individual rules and tests.
5. **Party championship:** scoring, rounds, leaderboards, polish.

Max room size: 12, with each game enforcing its own smaller limit if needed.

## Branch policy
Feature development takes place on `gameverse-foundation`. The `main` branch remains the minimal initialization until changes are reviewed.
