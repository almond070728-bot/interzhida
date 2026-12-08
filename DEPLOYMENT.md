# GitHub Pages deployment

This repository is prepared as a static GitHub Pages demo.

1. Create a **public** GitHub repository named `internzhida` under the `almond070728-bot` account.
2. Push the contents of this folder to the repository's `main` branch.
3. In the repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
4. Open **Actions** and wait for **Deploy Intern职达 to GitHub Pages** to finish successfully.
5. The public URL will be `https://almond070728-bot.github.io/internzhida/`.

## Static demo limitations

- This deployment serves the HTML/CSS/JavaScript front end only. The Python `server/demo_server.py` local demo backend is not hosted by GitHub Pages.
- Profile drafts, saved jobs, and other browser-side data stay in each visitor's own browser and are not shared between visitors.
- The project does not include a production authentication system, cross-user messaging backend, or a real LLM analysis endpoint.
- The original Windows `.bat` launchers are for local use and are not used by GitHub Pages.
