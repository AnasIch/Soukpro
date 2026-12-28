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

Backend (http://localhost:8081/api/health) :

```bash
cd backend
./mvnw spring-boot:run
```

Tant que `REACT_APP_API_URL` n’est pas défini, le frontend fonctionne avec ses données de démonstration (dans le navigateur). Pour qu’il appelle l’API : créer `frontend/.env.local` avec `REACT_APP_API_URL=http://localhost:8081/api`.


 

## Architecture du projet

SoukPro est une plateforme Marketplace B2B qui met en relation les fournisseurs et les commerçants au Maroc.

Le projet est composé de deux parties principales :

- **Frontend :** application web développée avec React.
- **Backend :** API REST développée avec Spring Boot et Java 21.

## Backend – API REST

Le backend assure la gestion des données, des utilisateurs et des fonctionnalités métier de la plateforme.

### Technologies utilisées

- Java 21
- Spring Boot
- Spring Data JPA
- Spring Security
- Maven
- MySQL 8
- H2 pour les tests et le développement
- BCrypt pour le hachage des mots de passe

### Fonctionnalités principales

- Gestion des utilisateurs et des rôles.
- Authentification et sécurité.
- Gestion des fournisseurs et des commerçants.
- Gestion des catégories et des produits.
- Gestion du panier et des commandes.
- Gestion des stocks et des prix.
- Gestion des notifications.
- Messagerie entre les utilisateurs.
- Administration de la plateforme.

### Structure du Backend

```text
backend/
├── src/
│   ├── main/
│   │   ├── java/
│   │   │   └── ma/soukpro/api/
│   │   │       ├── config/
│   │   │       ├── controller/
│   │   │       ├── entity/
│   │   │       ├── enums/
│   │   │       ├── exception/
│   │   │       ├── repository/
│   │   │       ├── security/
│   │   │       ├── service/
│   │   │       └── util/
│   │   └── resources/
│   └── test/
└── pom.xml
```

### Communication Frontend / Backend

Le frontend communique avec le backend à travers des requêtes HTTP vers les endpoints de l'API REST.

URL de base :

```text
http://localhost:8081/api
```

Pour connecter le frontend au backend, créer le fichier `frontend/.env.local` :

```env
REACT_APP_API_URL=http://localhost:8081/api
```

### Base de données

Le backend utilise MySQL 8 pour stocker les données de l'application, dans la base `soukpro_b2b` (créée et remplie avec les données de démonstration au premier démarrage).

La configuration de la connexion se trouve dans :

```text
backend/src/main/resources/application.properties
```

Le projet propose également un profil H2 pour les tests et le développement.

### Tests

Les tests backend permettent de vérifier le fonctionnement des endpoints et des fonctionnalités de l'API.

Pour exécuter les tests :

```bash
cd backend
./mvnw test
```

## Documentation

- [Guide technique complet du Backend](BACKEND_GUIDE.md)
