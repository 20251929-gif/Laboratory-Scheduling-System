# Laboratory Scheduling System

A web application for managing laboratory room reservations. Users can create, view, update, and delete reservations while checking room schedules and availability.

## Technologies Used

- Angular
- Node.js
- Express.js
- MongoDB Atlas

## Features

- View room schedules
- Create reservations
- Edit reservations
- Delete reservations
- Check room availability
- Store reservation records in MongoDB
- Includes 10 sample seed records

## Installation

1. Clone the repository:

```bash
git clone https://github.com/20251929-gif/Laboratory-Scheduling-System.git
```

2. Open the project folder:

```bash
cd Laboratory-Scheduling-System
```

3. Install dependencies:

```bash
npm install
```

4. Configure MongoDB in `src/backend/.env`:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=3000
```

## Running the Project

Open two terminals in the project folder.

**Terminal 1 – Backend**

```bash
npm run dev:api
or
npx.cmd nodemon --legacy-watch --watch src/backend --ext js,json src/backend/server.js
```

**Terminal 2 – Frontend**

```bash
npx ng serve
```

Open the application at:

http://localhost:4200

## Seed Database

To insert the 10 sample reservations, run:

```bash
npm run seed
```

## API Endpoints

| Method | Endpoint                | Description                    |
| ------ | ----------------------- | ------------------------------ |
| GET    | `/api/reservations`     | View reservations              |
| GET    | `/api/reservations/:id` | View one reservation           |
| POST   | `/api/reservations`     | Add reservation                |
| PUT    | `/api/reservations/:id` | Update reservation             |
| DELETE | `/api/reservations/:id` | Delete reservation             |
| GET    | `/api/schedule`         | View room schedules            |
| GET    | `/api/meta`             | Get room and time-slot options |

## Developers

Developed as an academic project for laboratory room scheduling and reservation management.
