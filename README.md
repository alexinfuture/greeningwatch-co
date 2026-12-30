# Greening Watch Co. website

Static site for Greening Watch Company. There is no build step: the files in this folder are served as they are.

## Files

- `index.html` holds all six pages (home, the watches, passing it down, built by hand, wait list, questions). The page shown depends on the `#name` at the end of the address.
- `site.css` holds the styles.
- `site.js` holds the watch data, the detail panel, the handover calculator and the wait list form.
- `assets/` holds the photos, the watch renders and the Open Oak logo.

## Hosting

Deployed on Render as a static site from the `main` branch, with the repository root as the publish directory. A push to `main` redeploys it.

## Before launch

- `index.html` has `<meta name="robots" content="noindex">` so search engines skip the site while it is in review. Remove that line when the site goes on its real domain.
- The wait list form checks its fields and shows a confirmation, but it is not connected to anything yet, so nothing is sent or saved.
- Warranty, returns and water resistance are not on the site yet.
- The photos are 980 px wide. Swap in the full-size originals from OpenArt before launch.

## Revision preview

`/update-v/` holds a revision of the site for review. It is not linked from the main site and carries `noindex, nofollow`. It shares the images in `/assets/`.
