# Registro de comandos ejecutados

Comandos principales reproducibles:

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run format:check
npm run test:e2e
npm audit --audit-level=moderate
npm run audit:deliverables
npm run screenshots
```

Auditoría Lighthouse:

```bash
npx lighthouse http://127.0.0.1:4173/ \
  --output=html --output=json \
  --output-path=evidence/lighthouse/mobile \
  --chrome-flags='--headless=new --no-sandbox' --quiet

npx lighthouse http://127.0.0.1:4173/ \
  --preset=desktop --output=html --output=json \
  --output-path=evidence/lighthouse/desktop \
  --chrome-flags='--headless=new --no-sandbox' --quiet
```

Control de versiones:

```bash
git init
git add .
git commit -m "chore: baseline v10 corregida"
git add .
git commit -m "fix: certify PWA persistence and cross-browser delivery"
```

Commit base preservado: `e498eb64add3921c4a7e5ca71a85f775908ae4f6`.
