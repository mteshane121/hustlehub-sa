# HydroAlert

HydroAlert is a Vite + React website for exploring utility outage data, checking location-based status, and reporting water or power issues in a cleaner dashboard-style interface.

## Run locally

1. Install dependencies:
   `npm install`
2. Start the dev server:
   `npm run dev`
3. Create a production build:
   `npm run build`
4. Preview the production build:
   `npm run preview`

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
