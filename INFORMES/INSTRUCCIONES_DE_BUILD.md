# Instrucciones de build

Requisitos: Node.js 22 o posterior y npm.

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run serve
```

Abre `http://127.0.0.1:4173`. La build publicable queda en `dist/`.

Pruebas de navegador:

```bash
npx playwright install chromium firefox webkit
npm run test:e2e
```

Comprobación completa de código:

```bash
npm run check
npm run format:check
```
