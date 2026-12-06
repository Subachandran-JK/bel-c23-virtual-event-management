# Virtual Event Management API

Backend for a virtual event platform, built with Node.js and Express.

Users sign up as an **organizer** or an **attendee** and log in to get a JWT token. Organizers create, update and delete their events. Any logged in user can see events, register for them, see their registrations and cancel them. After registering for an event, the user gets a confirmation email.

## Features

- Register and login with bcrypt password hashing and JWT tokens
- Two roles: `organizer` and `attendee`
- Event CRUD, only for organizers, and only on their own events
- Register for an event, view my registrations, cancel a registration
- Confirmation email on event registration (fake sender that logs to the console, see below)
- Input validation and JSON error messages for every error
- Unit tests with Jest and Supertest

## Tech stack

- Node.js, Express 5
- bcrypt, jsonwebtoken, dotenv
- Jest, Supertest, nodemon (dev)
- Data is stored in memory (arrays), as the assignment asks. It resets when the server restarts.

## Getting started

### 1. Install

```bash
git clone <repo-url>
cd bel-c23-virtual-event-management
npm install
```

### 2. Environment variables

Copy `.env.example` to `.env` and fill it in:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | Port for the server (default `3000`) |
| `JWT_SECRET` | Secret used to sign tokens. Any long random string, e.g. from `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |

The server won't start without `JWT_SECRET`.

### 3. Run

```bash
npm run dev     # with nodemon
npm start       # plain node
```

The server runs on `http://localhost:3000`.

### 4. Test

```bash
npm test
```

This runs all the tests and prints a coverage report. The HTML report is written to `coverage/`.

## API

All event routes need the header `Authorization: Bearer <token>` (the token from `/login`).

| Method | Endpoint | Who | Description |
|---|---|---|---|
| POST | `/register` | anyone | Create an account |
| POST | `/login` | anyone | Log in, returns a token |
| GET | `/events` | logged in | List all events |
| GET | `/events/:id` | logged in | Get one event |
| POST | `/events` | organizer | Create an event |
| PUT | `/events/:id` | organizer (owner) | Update an event |
| DELETE | `/events/:id` | organizer (owner) | Delete an event |
| POST | `/events/:id/register` | logged in | Register for an event (sends an email) |
| GET | `/events/registrations` | logged in | Events I registered for |
| DELETE | `/events/:id/register` | logged in | Cancel my registration |

### Examples

**Register**

```
POST /register
{
  "name": "Asha",
  "email": "asha@test.com",
  "password": "secret123",
  "role": "organizer"
}
```

`role` is optional and defaults to `attendee`. Password must be at least 6 characters.

Response `201`:

```json
{ "id": 1, "name": "Asha", "email": "asha@test.com", "role": "organizer" }
```

**Login**

```
POST /login
{ "email": "asha@test.com", "password": "secret123" }
```

Response `200`:

```json
{ "token": "eyJhbGciOi..." }
```

The token is valid for 1 hour.

**Create an event**

```
POST /events
Authorization: Bearer <organizer token>
{
  "title": "Node meetup",
  "description": "Talks on Express",
  "date": "2027-01-20",
  "time": "18:30"
}
```

`date` is `YYYY-MM-DD` and `time` is `HH:MM` (24 hour). `PUT /events/:id` takes the same body.

Response `201`:

```json
{
  "id": 1,
  "title": "Node meetup",
  "description": "Talks on Express",
  "date": "2027-01-20",
  "time": "18:30",
  "organizerId": 1,
  "participants": []
}
```

**Register for an event**

```
POST /events/1/register
Authorization: Bearer <token>
```

Response `201`:

```json
{ "message": "Registered for event", "event": { "id": 1, "participants": [2], "...": "..." } }
```

### Errors

Errors always come back as JSON, e.g. `{ "message": "Event not found" }`.

| Status | When |
|---|---|
| 400 | Missing or invalid fields, invalid JSON |
| 401 | No token, invalid or expired token, wrong email or password |
| 403 | Attendee trying to manage events, or organizer changing someone else's event |
| 404 | Event or route not found, cancelling a registration that doesn't exist |
| 409 | Email already registered, already registered for the event |

## About the email

The assignment asks for an email on successful registration. `src/utils/sendEmail.js` is an async function that waits a bit and logs the email to the console instead of sending a real one. It returns a Promise, so the controller uses `await` on it like it would with a real mail service. If sending fails, the registration is still kept and the error is logged.

To send real emails, only this file would need to change (for example to use nodemailer).

## Project structure

```
src/
  app.js              wiring: middleware, routes, error handler, listen
  controller/         business logic (no req/res)
  middleware/         logger, auth, validation, error handling
  models/             in-memory data (users, events)
  routes/             HTTP layer
  utils/              createError, sendEmail
tests/                same folders as src/
```
