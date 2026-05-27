# HydroAlert

HydroAlert is a Vite + React website for exploring utility outage data, checking location-based status, and reporting water or power issues in a cleaner dashboard-style interface.

## Run locally

1. Install dependencies:
   `npm install`
2. Start the dev server:
   `npm run dev`
3. Optional: start the local WebSocket server for real-time report syncing:
   `npm run realtime:server`
4. Create a production build:
   `npm run build`
5. Preview the production build:
   `npm run preview`

## Real-time WebSockets

- The app now supports live syncing for `Community Reports` and `Outage Reporting`.
- By default, the frontend tries to connect to `ws://localhost:8787`.
- You can override the socket endpoint with `VITE_WS_URL` in a local `.env` file. See [.env.example](./.env.example).
- When the WebSocket server is offline, the app still works in local-only mode and stores reports in `localStorage`.

## Project structure

- `src/` contains the React app.
- `public/assets/` contains the image assets used by the pages.
- `dist/` is generated during builds and should not be committed.

## Moving to another computer

1. Push this folder to a Git repository.
2. On the other computer, clone the repository.
3. Run `npm install`.
4. Run `npm run dev`.

## Notes

- This repo is configured to lint the website source in `src/`.
- Build and preview scripts use Vite's native config loader for better reliability in this Windows environment.
