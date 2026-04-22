# Portfolio — Full-Stack

A personal portfolio built with a dark, typographic frontend and a Node.js/Express + PostgreSQL backend.

---

## Stack

| Layer     | Tech                            |
|-----------|---------------------------------|
| Frontend  | HTML, CSS, Vanilla JS (or swap to React) |
| Backend   | Node.js, Express.js             |
| Database  | PostgreSQL                      |
| Auth      | JWT (admin routes)              |
| Email     | Nodemailer (contact form)       |
| Deploy    | Vercel (frontend), Railway/Render (backend) |

---

## Project Structure

```
portfolio/
├── portfolio-backend/
│   ├── config/
│   │   └── database.js     # PostgreSQL pool + schema creation
│   ├── middleware/
│   │   └── auth.js         # JWT guard
│   ├── routes/
│   │   ├── projects.js     # CRUD for projects
│   │   └── contact.js      # Contact form + email
│   ├── server.js
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── .env.example
└── index.html              # Frontend (single file, self-contained)
```

---

## Local Development

### 1. Clone & install

```bash
git clone https://github.com/you/portfolio.git
cd portfolio/portfolio-backend
npm install
```

### 2. Set up environment

```bash
cp .env.example .env
# Edit .env with your values
```

### 3a. Run with Docker (recommended)

```bash
docker compose up --build
```

Database is auto-created and seeded on first run.

### 3b. Run manually (requires local Postgres)

```bash
# Create DB
createdb portfolio_db

# Start server
npm run dev
```

---

## API Reference

### Projects

| Method | Endpoint              | Auth | Description        |
|--------|-----------------------|------|--------------------|
| GET    | `/api/projects`       | No   | List all projects  |
| GET    | `/api/projects?featured=true` | No | Featured only |
| GET    | `/api/projects/:slug` | No   | Single project     |
| POST   | `/api/projects`       | Yes  | Create project     |
| PATCH  | `/api/projects/:id`   | Yes  | Update project     |
| DELETE | `/api/projects/:id`   | Yes  | Delete project     |

### Contact

| Method | Endpoint        | Auth | Description           |
|--------|-----------------|------|-----------------------|
| POST   | `/api/contact`  | No   | Submit contact form   |

### Auth header for protected routes

```
Authorization: Bearer <your-jwt-token>
```

Generate a token via any JWT tool using your `JWT_SECRET`, e.g.:

```js
const jwt = require('jsonwebtoken');
const token = jwt.sign({ admin: true }, process.env.JWT_SECRET, { expiresIn: '7d' });
```

---

## Deploy

### Frontend → Vercel

1. Push `index.html` to a GitHub repo.
2. Import repo in [vercel.com](https://vercel.com).
3. Done — Vercel auto-deploys on push.

### Backend → Railway

1. Push the `portfolio-backend/` folder to GitHub.
2. Create a new project at [railway.app](https://railway.app).
3. Add a **PostgreSQL** plugin (Railway provisions the DB and sets `DATABASE_URL` automatically).
4. Set environment variables in Railway's dashboard.
5. Deploy — Railway detects Node.js and runs `npm start`.

### Backend → Render (alternative)

1. Create a new **Web Service** at [render.com](https://render.com).
2. Connect your repo, set build command `npm install`, start command `npm start`.
3. Add a **PostgreSQL** database service, copy the connection string to `DATABASE_URL`.

---

## Customisation Checklist

- [ ] Update name, bio, and photo placeholder in `index.html`
- [ ] Replace sample projects in `database.js` seed or via the API
- [ ] Set your real `SMTP_USER` / `SMTP_PASS` for contact form emails
- [ ] Add your GitHub, LinkedIn, Twitter links in the contact section
- [ ] Generate a strong `JWT_SECRET` for production (`openssl rand -hex 32`)
