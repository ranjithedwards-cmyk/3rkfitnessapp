# 3rk Health

A responsive, browser-based fitness dashboard for 3rk Health. It includes a weekly movement plan, workout session flow, daily hydration tracker, and progress summary. Hydration and completed-session progress are saved in the current browser.

The site can be installed as a progressive web app and keeps its core screens available offline after the first visit.

## Run locally

Open `index.html` in a browser, or serve this folder with any static file server. No build step or package installation is required.

## Publish with GitHub Pages

1. Add the project files to the repository’s `main` branch.
2. 2. In the repository, open **Settings → Pages** and choose **GitHub Actions** as the build and deployment source if Pages is not already enabled.
   3. 3. The included workflow publishes the site on each push to `main`. Follow its run under **Actions** to find the live URL.
     
      4. The site is static and needs no secrets, server, or external API keys. The Google Fonts stylesheet is optional; the site falls back to system fonts if it cannot load.
