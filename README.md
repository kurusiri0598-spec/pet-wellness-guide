# Pet Wellness Guide

A React + Vite web app to track vaccinations, diet and health records for dogs and cats, with an
educational AI assistant that leans on trusted veterinary sources.

Educational information only — not veterinary advice.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev       # start the dev server (http://localhost:5173)
npm run build     # build the production site into dist/
npm run preview   # preview the production build
```

## Project layout

```
index.html               Vite entry page (title, meta tags, fonts/links)
vite.config.js           React + Tailwind CSS v4 plugins
public/                  static files copied as-is: logo.svg, manifest.webmanifest, assets/*.jpg
src/
  main.jsx               mounts <App />
  App.jsx                routes and providers
  index.css              theme colours (clay palette), Tailwind, claymorphism helper classes
  pages/
    landing.jsx          home page (/) — hero, features, steps, testimonials, footer
    auth.jsx             sign-in page (/auth) — email code or guest
    dashboard.jsx        pet hub (/dashboard) — pet switcher and tabs
    billing.jsx          plans and Stripe checkout (/billing)
    not-found.jsx        404 page
  components/
    ui/                  small reusable UI parts (button, card, input, dialog, tabs, dropdown, OTP)
    dashboard/           dashboard tabs: vaccines, diet, health records, assistant, resources,
                         vet visit prep sheet, growth chart, add-pet form
    pet-photo.jsx        pet photos and pet-related icons
    splash-screen.jsx    orange welcome overlay (once per browser session)
    protected-route.jsx  sends signed-out visitors to /auth
    toaster.jsx          toast notifications (sonner)
    icons.js, logo data  small icons and the paw logo
  content/               plain text and lists: vaccine reference, trusted resources,
                         landing testimonials, assistant suggestions, diet options
  lib/
    auth.js              current user + sign-in/sign-out (Convex Auth)
    convex.js            Convex client (hosted backend)
    api.js               backend function references
    dates.js             date helpers
    utils.js             cn() class helper
```

## How the pages work

- **Home (`/`)** shows a short welcome overlay, then the landing page. "Sign in" goes to `/auth`.
- **Account (`/auth`)** signs in with an email one-time code or as a guest. The backend is the hosted
  Convex deployment `https://blessed-elephant-445.convex.cloud`, the same one the live site uses.
- **Dashboard (`/dashboard`)** needs a signed-in user. Visitors who are not signed in see the "Sign in
  to continue" card. Inside: pet switcher, core vaccine coverage, reminders, vaccinations, daily diet,
  health records with a Pro growth chart, the AI assistant and trusted resources.
- **Billing (`/billing`)** needs a signed-in user. Upgrade and "Manage subscription" open Stripe
  Checkout / the Stripe billing portal from the backend.

The Free plan allows 1 pet and 10 AI assistant questions per day; Pro unlocks more.

## Backend

The account, dashboard and billing pages need the Convex backend. The backend code
(Convex functions, auth setup, trigger tasks, Stripe and OpenAI keys) is not in this
repository. It runs on the hosted deployment above. If you change backend data or move
to a new deployment, update `CONVEX_URL` in `src/lib/convex.js`.

## Design notes

The look is a "claymorphism" style: soft rounded cards, inset/outset shadows and pastel clay
colours. Tokens are in `src/index.css` (`--clay-orange`, `--clay-sun`, `--clay-green`, ...) and the
helper classes are `.clay`, `.clay-sm`, `.clay-inset`, `.clay-btn`, `.clay-pill`, `.clay-highlight`,
`.font-script`, `.clay-float`.
