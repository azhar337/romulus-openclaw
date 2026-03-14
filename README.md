# romulus-openclaw (MVP)

Next.js MVP dashboard with:
- Clerk auth guard
- provider key management (OpenAI/Gemini) with encrypted-at-rest storage abstraction
- skill selection/install placeholder UI
- deployment state machine mock flow + logs/status panel + health-check hook display

## Local run

```bash
npm install
cp /home/azhar/.openclaw/workspace/subagents/testingops/.env.local .env.local
# add SECRET_ENCRYPTION_KEY for production-grade key separation
npm run dev
```

## Notes

- Secret storage abstraction is implemented in `src/lib/secrets.ts` using AES-256-GCM.
- MVP uses file-backed storage under `data/` for fast iteration.
- Deployment flow is a mocked state machine in `src/lib/deploy-state.ts`.
