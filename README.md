# Event Ticket Booking System

A full-stack web application that allows users to discover events, search events, book tickets, view their bookings, and cancel reservations.

## Project Overview

The Event Ticket Booking System is developed using React.js, Node.js, Express.js, and SQLite. It provides user authentication, event discovery, ticket booking, and booking management.

## Technologies Used

### Frontend
- React.js
- Vite
- HTML
- CSS
- JavaScript

### Backend
- Node.js
- Express.js
- SQLite
- JWT Authentication
- bcryptjs

### Testing
- Vitest
- Supertest

## Features

### User Features
- User Registration and Login
- JWT-based Authentication
- Browse Events
- Search and Filter Events
- Book Event Tickets
- View My Bookings
- Cancel Bookings
- Automatic Seat Availability Updates

### Admin Features
- Admin-protected Event APIs
- Create Events
- Update Events
- Delete Events

## Project Structure

```text
Incubyte_Event_Booking/
├── frontend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── app.js
│   └── server.js
├── tests/
├── prompts/
├── TEST_REPORT.md
├── package.json
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/neetazore/Incubyte_Event_Booking.git
cd Incubyte_Event_Booking
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Start Backend Server

```bash
node src/server.js
```

Backend runs at:

`http://localhost:3000`

### 4. Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### 5. Start Frontend

```bash
npm run dev
```

Open the local URL shown by Vite, usually:

`http://localhost:5173`

## API Endpoints

### Authentication
- POST `/api/auth/register`
- POST `/api/auth/login`

### Events
- GET `/api/events`
- GET `/api/events/search`
- POST `/api/events`
- PUT `/api/events/:id`
- DELETE `/api/events/:id`

### Bookings
- POST `/api/events/:id/book`
- GET `/api/bookings/me`
- POST `/api/bookings/:id/cancel`

Admin-protected event operations require an authenticated admin account.

## Testing

Run the backend test suite:

```bash
npm test -- --run --no-file-parallelism
```

Test Results:
- Test Files Passed: 9
- Total Tests Passed: 32
- Failed Tests: 0

See [TEST_REPORT.md](TEST_REPORT.md) for the test report.

## Screenshots

Add screenshots of the following application pages before submission:
- Login and Registration
- Event Listing and Search
- Ticket Booking
- My Bookings

## My AI Usage

### AI Tool Used
ChatGPT

### How AI Was Used
- Assistance with project planning and implementation.
- Help with debugging backend and frontend issues.
- Guidance on API routes and JWT authentication.
- Assistance with writing and running tests.
- Help with project documentation and README preparation.

### Reflection
AI helped me understand errors, improve my implementation, and organize the project. I reviewed and tested the code while building the application and learned more about full-stack development.

## Author

**Neeta Zore**

B.Sc. Information Technology | 2026 Graduate

GitHub: https://github.com/neetazore
