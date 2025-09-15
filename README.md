Multi-Tenant SaaS Notes Application

A multi-tenant SaaS Notes application built with Next.js, TypeScript, Prisma, and SQLite, supporting multiple tenants (companies) with role-based access and subscription limits. Users can create, edit, and delete notes, while admins can manage subscriptions and users.

This project is deployable on Vercel and comes with a minimal frontend and backend APIs.

Features
Multi-Tenancy

Supports multiple tenants (e.g., Acme, Globex)

Tenant isolation ensures data separation: one tenant cannot access another tenant’s notes or users

Database design: shared schema with tenantId column

Authentication & Authorization

JWT-based login

Roles:

Admin: can invite users, upgrade subscription

Member: can manage notes only

Predefined test accounts:

admin@acme.test (Admin, Acme)

user@acme.test (Member, Acme)

admin@globex.test (Admin, Globex)

user@globex.test (Member, Globex)

Notes Management

CRUD endpoints for notes with tenant isolation:

POST /api/notes → create note

GET /api/notes → list notes for tenant

GET /api/notes/:id → fetch a single note

PUT /api/notes/:id → update note

DELETE /api/notes/:id → delete note

Subscription & Feature Gating

Free Plan: max 3 notes per tenant

Pro Plan: unlimited notes

Admin can upgrade tenant via:

POST /api/tenants/:slug/upgrade

Frontend

Login page with test accounts

Notes page with create, delete, and upgrade functionalities

Shows Upgrade to Pro button when Free plan limit is reached

Minimal and responsive design using inline styles

Backend

Built with Next.js API routes

Database: SQLite via Prisma

Health endpoint for monitoring: GET /api/health → { "status": "ok" }

CORS enabled

Getting Started
Prerequisites

Node.js >= 18

npm >= 9

Installation
git clone <repo-url>
cd saas-notes-app
npm install

Environment Variables

Create a .env file in the root:

DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"

Database Setup
npx prisma migrate dev --name init
npx prisma db seed


This will create tenants, users, and initial data.

Running Locally
npm run dev


Frontend: http://localhost:3000

Login with test accounts

Deployment

Deploy both frontend and backend to Vercel

Ensure environment variables are set in Vercel project

API Endpoints
Method	Endpoint	Description
POST	/api/auth/login	Login and get JWT token
GET	/api/notes	Get all notes for tenant
POST	/api/notes	Create a new note
PUT	/api/notes/:id	Update note
DELETE	/api/notes/:id	Delete note
POST	/api/tenants/:slug/upgrade	Upgrade tenant plan (Admin only)
GET	/api/health	Health check
Project Structure
/pages
  /api
    /auth/login.ts
    /notes/index.ts
    /notes/[id].ts
    /tenants/[slug]/upgrade.ts
    /health.ts
  index.tsx          # Login page
  notes.tsx          # Notes page
/lib
  api.ts             # Frontend API helpers
  auth.ts            # JWT helpers
  prisma.ts          # Prisma client
/prisma
  schema.prisma
  seed.ts

Notes

Tenant isolation is enforced by adding tenantId filters in all queries.

Only Admins can upgrade subscription or invite users.

Free tenants are limited to 3 notes.

Test Accounts
Email	Password	Role	Tenant
admin@acme.test
	password	Admin	Acme
user@acme.test
	password	Member	Acme
admin@globex.test
	password	Admin	Globex
user@globex.test
	password	Member	Globex