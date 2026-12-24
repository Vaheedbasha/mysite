# Vaheed Basha portfolio

Live: https://vaheed.vercel.app/ (Vercel builds and deploys `main` automatically)

## Run it locally

    npm install
    npm run dev

`npm run build` creates the final site in `dist/`; `npm run preview` serves that build.

## Where things are

| To change | Edit |
|---|---|
| Text, projects, services, contact details | `src/config.js` |
| Page structure | `src/render.js` |
| Colours, type, layout, light and dark mode | `src/styles.css` |
| 3D name and service objects | `src/scene.js` |
| Interactions and contact form | `src/main.js` |
| Contact email sending (Vercel) | `api/contact.js` |

## Add a project

1. Save a 1600x1000 screenshot as `public/images/projects/<slug>.webp` and an 800x500 copy as `<slug>-800.webp`.
2. Add an entry with the same `slug` to `projects` in `src/config.js`. Add `case` only if you have a true story to tell.

## Contact form

Set `SMTP_USER`, `SMTP_PASS` and optionally `MAIL_TO` in Vercel under Settings > Environment Variables. Never put them in the code.

## Changing the domain

Update `url` in `src/config.js`, then `public/robots.txt` and `public/sitemap.xml`.
