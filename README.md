# Startup Pivot Simulator

You have $300K and a dream. The dream is dog walking. For now.

A satirical real-time startup simulator: keep the company alive as your bank
account drains, grind **Traction** (makes revenue) and **Hype** (raises money —
these are unrelated), survive random events, and pivot through seven
increasingly unhinged eras — from DogWalkr to $WOOF to K9-X — before the money
hits zero. Any exit counts. Please.

**Play it: <https://calvintirrell.github.io/startup-game-sim/>**

## Development

```bash
npm install
npm run dev      # local dev server
npm test         # run the test suite
npm run build    # production build to dist/
npm run preview  # serve the production build locally
```

## Stack

- [React 19](https://react.dev/) — the whole game lives in
  [`src/startup-pivot-simulator.jsx`](src/startup-pivot-simulator.jsx)
- [Vite 6](https://vite.dev/) with `base: /startup-game-sim/` for GitHub Pages
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Vitest](https://vitest.dev/) + React Testing Library

## Deployment

Every push to `main` runs the test suite, builds, and deploys to GitHub Pages
via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). The repo's
Pages source is set to "GitHub Actions".
