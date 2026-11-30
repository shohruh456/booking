# Booking API

NestJS 12 API for accommodation cards and bookings. The application uses PostgreSQL + TypeORM, JWT access/refresh tokens, Argon2 hashes, and PostgreSQL exclusion constraints to prevent overlapping confirmed bookings.

## Run locally

For a local development run, `npm run dev:db` starts an embedded PostgreSQL 18 cluster bound to `127.0.0.1:5432`. It persists data in the ignored `.local-postgres/` folder and does not install a Windows service. Keep that terminal open. In a second terminal, run `npm run migration:run` once, then `npm run start:dev`. Swagger is at `http://localhost:3000/api/docs`.

The workspace `.env` is local and ignored by Git. It is configured for the embedded dev database with generated JWT secrets. For a normal PostgreSQL server, copy `.env.example` to `.env` and use its connection URL plus two different random JWT secrets (at least 32 characters). The embedded database is only for local development; use managed or separately installed PostgreSQL in production.

`POST /auth/register` always creates a `USER`; a submitted `role` is accepted only to be ignored. Promote an administrator out of band using a reviewed database operation, never through a public endpoint. Migrations run from the compiled `dist/database/data-source.js`; `synchronize` stays disabled.

## API outline

- `POST /auth/register`, `POST /auth/login`: return access JWT; refresh JWT is set as an HttpOnly, SameSite=Strict cookie (Secure in production).
- `POST /auth/refresh`: rotates the cookie token. A reused or invalid session token revokes the refresh session.
- `POST /auth/logout`: requires a valid access JWT and clears the refresh session and cookie.
- `GET /houses`, `GET /houses/:id`: public browse; optional city, price, check-in and check-out filters.
- `POST /houses`, `PATCH /houses/:id`, `DELETE /houses/:id`: ADMIN only.
- `POST /bookings`, `GET /bookings/mine`, `DELETE /bookings/:id`: authenticated user; reads and cancellation are scoped to the owner. ADMIN can cancel any booking and list all bookings at `GET /bookings`.

Booking date intervals are half-open (`checkIn` included, `checkOut` excluded). The database exclusion constraint is the final concurrency guard; a conflict returns HTTP 409. Prices are stored as `numeric` and computed using integer cents.

## Security notes

Helmet, explicit CORS origins, global strict DTO validation, request throttling, role guards, Argon2 password and refresh-token hashes, and distinct JWT secrets are configured. In production, use HTTPS, set `NODE_ENV=production`, provide only trusted `CORS_ORIGINS`, and keep secrets in a secret manager. Rate limiting uses the default in-memory store; use a shared store if running multiple API instances.
