# Inflect

A 72-hour fasting protocol, instrumented. Part of the Rai Stack.

> A protocol, not a tracker.

## Stack

- Vite + React 18
- React Router (HashRouter — clean GitHub Pages routing without 404 fallbacks)
- lucide-react for icons
- No CSS framework — inline styles for design fidelity
- Auto-deploys to GitHub Pages via GitHub Actions

## Local development

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages

```bash
# 1. Create a new repo on GitHub called `inflect` (or whatever — the workflow uses the repo name)
# 2. Push:
git remote add origin git@github.com:YOUR_USERNAME/inflect.git
git branch -M main
git push -u origin main

# 3. On GitHub: Settings → Pages → Source: "GitHub Actions"
# 4. The workflow runs automatically on push to main
```

The live URL will be `https://YOUR_USERNAME.github.io/inflect/`.

If the repo name is not `inflect`, the workflow auto-sets the Vite `base` path from the GitHub repo name — no config changes needed.

## Structure

```
src/
├── main.jsx              # Router entry
└── pages/
    ├── Landing.jsx       # Long-scroll editorial marketing page
    └── Protocol.jsx      # The protocol dashboard (the app)
```

## Routes

- `/#/`         — Landing
- `/#/protocol` — The 72-hour protocol app

## Not medical advice.
