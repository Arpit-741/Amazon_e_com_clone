# Amazon Clone (Frontend)

A college project frontend built with React and Vite. The first setup is intentionally small so each page can be added and understood step by step.

## Run locally

1. Install Node.js (LTS).
2. Open a terminal in the `frontend/` folder and run `npm install` once.
3. From that same folder, run `npm run dev` and open the local URL printed in the terminal.

## Useful commands

- `npm run dev` starts the development server with live updates.
- `npm run build` creates the production-ready site in `dist/`.
- `npm run preview` previews that production build locally.

## Project structure

- `index.html` is Vite's HTML entry point.
- `src/main.jsx` attaches the React application to the page.
- `src/App.jsx` contains the top-level screen; page components will be added here and in a future `src/pages/` folder.
- `src/styles.css` contains the starter styles.
- `vite.config.js` enables Vite's React support.
- `src/components/Navbar.jsx` and `src/components/Navbar.css` contain the reusable storefront navigation.
- `src/components/HomeHero.jsx` and `src/components/HomeHero.css` contain the New Year promotional carousel using `resourse/Hero/` and `resourse/Videos/`.
- `src/components/TodayDeals.jsx` and `src/components/TodayDeals.css` display only the images in `resourse/Today's Deal/`.
- `src/components/BazaarPage.jsx` and `src/components/BazaarPage.css` show the Bazaar banner as a dedicated page.
- `src/utils/media.js` resolves local media through Vite so images and videos are included in production builds.
- `AMAZON_COM_SURVEY.md` records the Amazon.com homepage survey and a proposed homepage section plan.

Hero offer text is sample frontend content until the backend promotion catalog is connected.

The original static page is retained as `legacy-static.html`, alongside its existing CSS and image assets, for reference while the React pages are built.
