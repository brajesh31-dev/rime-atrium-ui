# Local verification

Run `npm ci --ignore-scripts`, `npm test`, `npm run build`, `npm run test:packages`, then `npm run test:browser`. Supply `CHROME_PATH` for a usable Chromium. The checks cover isolated routes, keyboard controls, real touch and pointer behavior, staged/reduced rendering, exact schedule and support control state, and offline packs. Hosted channels and other browser engines are not certified.
