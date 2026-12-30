# node-mongo-2

API REST Express 5 en JavaScript avec MongoDB/Mongoose, JWT, validation Zod, vérification e-mail par OTP, SMTP, sécurité HTTP, journalisation et Swagger UI.

## Pré-requis

- Node.js 20+
- MongoDB accessible
- Serveur SMTP réel et identifiants

```powershell
npm install
Copy-Item .env.example .env
```

Renseignez `.env` avec trois secrets aléatoires différents d'au moins 32 caractères, l'URI MongoDB et les vrais paramètres SMTP. Aucun secret réel n'est fourni. Ensuite :

```powershell
npm run dev
npm test
```

`GET /health` vérifie le processus, `GET /ready` vérifie la connexion base de données et `GET /docs` ouvre Swagger. Endpoints d'authentification : `POST /api/auth/register`, `/resend-code`, `/verify-email`, `/login`, `/refresh` et `GET /api/auth/me` (Bearer JWT). Le jeton d'accès expire après 15 minutes et le jeton de renouvellement après 7 jours. L'OTP est à usage unique et expire après 10 minutes. SMTP non configuré ou en échec renvoie une erreur explicite ; après configuration, un code peut être renvoyé.

Avant déploiement, configurez `NODE_ENV=production`, `CORS_ORIGINS`, un proxy HTTPS et des secrets forts. Le JWT d'accès expire après 15 minutes.
