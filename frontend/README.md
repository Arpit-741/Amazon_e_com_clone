# Amazon Clone (Frontend)

A college project frontend built with React and Vite. The first setup is intentionally small so each page can be added and understood step by step.

## Run locally

1. Install Node.js (LTS).
2. Open a terminal in the `frontend/` folder and run `npm install` once.
3. Copy `.env.example` to `.env` and set the Supabase project URL and publishable key.
4. Start the FastAPI service from `backend/` using its README instructions.
5. From `frontend/`, run `npm run dev` and open the local URL printed in the terminal.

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
- `src/components/HomeHero.jsx` and `src/components/HomeHero.css` contain the homepage hero carousel using `resourse/Hero/` and `resourse/Videos/`.
- `src/components/TodayDeals.jsx` and `src/components/TodayDeals.css` display only the images in `resourse/Today's Deal/`.
- `src/components/BazaarPage.jsx` and `src/components/BazaarPage.css` show the Bazaar banner as a dedicated page.
- `src/utils/media.js` resolves local media through Vite so images and videos are included in production builds.
- `src/utils/api.js` contains the Supabase Auth and FastAPI request helpers.
- `AMAZON_IN_SURVEY.md` records the Amazon.in homepage survey and a proposed homepage section plan.

Customer and seller sign-in/sign-up use Supabase Auth. Product search, seller listings, signed-in cart actions, checkout, order history, and seller order summaries use FastAPI; local products remain a fallback before the database has listings. The simulated card choice is for demonstration only and does not process real payments.

The original static page is retained as `legacy-static.html`, alongside its existing CSS and image assets, for reference while the React pages are built.
