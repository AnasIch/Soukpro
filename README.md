# SoukPro

Marketplace B2B pour les commerçants et fournisseurs au Maroc.

| Dossier | Contenu |
|---------|---------|
| [`frontend/`](frontend) | Application web React (site public, espaces admin, fournisseur et commerçant) |
| [`backend/`](backend) | API REST Spring Boot (Java 21) |

## Démarrer

Frontend (http://localhost:3000) :

```bash
cd frontend
npm install
npm start
```

Backend (http://localhost:8080/api/health) :

```bash
cd backend
./mvnw spring-boot:run
```

Tant que `REACT_APP_API_URL` n’est pas défini, le frontend fonctionne avec ses données de démonstration (dans le navigateur). Pour qu’il appelle l’API : créer `frontend/.env.local` avec `REACT_APP_API_URL=http://localhost:8080/api`.
