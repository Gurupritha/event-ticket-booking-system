# Event Ticket Booking System

A full-stack event ticket booking application built with React, Vite, Node.js, Express and SQLite.

## Features
- User registration and login with bcrypt password hashing and JWT authentication.
- Public event listing, search and location filtering.
- Admin-only event creation, update, deletion and adding seats.
- Ticket booking with seat availability checks and transactional updates.
- My Bookings and booking cancellation with seat restoration.
- Unique event codes and booking codes.
- Past-event booking restriction.
- Jest and Supertest API tests.

## Project structure
- `frontend/` — React + Vite application.
- `backend/` — Express API, SQLite database and tests.
- `prompts/` — assessment AI usage/chat-history materials.

## Run locally
Requirements: Node.js 20+ and npm.

### Backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `.env` and set a strong `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`. Then:
```bash
npm run dev
```
API runs at `http://localhost:5000`.

### Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Vite prints the local URL. If the API is hosted elsewhere, create `frontend/.env` with:
```env
VITE_API_URL=http://localhost:5000/api
```

## Tests
```bash
cd backend
npm test
```

## Admin account
The first server start creates the admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD` if it does not already exist. Public registration always creates a normal user; users cannot self-assign the admin role.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/events?search=&location=&date=`
- `GET /api/events/:id`
- `POST /api/events` (admin)
- `PUT /api/events/:id` (admin)
- `DELETE /api/events/:id` (admin)
- `POST /api/events/:id/seats` (admin)
- `POST /api/bookings` (authenticated)
- `GET /api/bookings/mine` (authenticated)
- `POST /api/bookings/:id/cancel` (booking owner)

## Important notes
- SQLite database is created automatically as `backend/event_booking.db`.
- The six sample events are seeded on first server startup.
- The supplied sample dates are assessment demo data; update them as needed.
- Change the development JWT secret before deployment.
- For production, use HTTPS, secure secret management, rate limiting, and stronger operational monitoring.

## My AI Usage
AI assistance was used to help plan the application structure, explain implementation steps, draft code, and prepare documentation. All generated code must be reviewed, run, tested, and understood by the project owner before submission. The final submission should include the complete, unedited AI conversation history required by the assessment in the `prompts/` folder.

## Assessment verification checklist
- [ ] Configure environment variables and admin credentials.
- [ ] Run backend tests.
- [ ] Build frontend with `npm run build`.
- [ ] Test registration, login, search, booking, cancellation and admin actions manually.
- [ ] Add the complete unedited AI chat history to `prompts/`.
- [ ] Review and push the final source to GitHub.
