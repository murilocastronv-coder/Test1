# Wingman
App de respostas prontas para conversas (PT / FR / EN). Sem IA.

- `server.js`: servidor Node (contas, idioma por conta, notificações push, lembretes). Banco Postgres no Render.
- `public/`: o app (PWA instalável, atualiza sozinho a cada deploy).
- `android/`: projeto Android (Trusted Web Activity) que abre o app do Render. Gerado pelo GitHub Actions em APK + AAB.

Env no Render: DATABASE_URL, VAPID_PUBLIC, VAPID_PRIVATE, CONTACT_EMAIL.
