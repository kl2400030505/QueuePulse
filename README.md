# QueuePulse

QueuePulse is a community-powered queue intelligence web application. Visitors can explore active locations, see recent queue estimates, and submit updates about the number of people waiting and estimated wait time.

## The problem and solution

Queue lengths and wait times are difficult to know before arriving. QueuePulse provides a simple way for people to share recent observations and view estimates submitted by other visitors. Queue figures are based on community reports, not live sensors, and may not reflect current conditions.

## Features

- Browse active locations with their names, categories, and addresses.
- View the average reported number of people waiting and estimated wait time for each location.
- See a crowd level (Low, Medium, or High) calculated from recent reports.
- Submit a queue report with the number of people waiting and estimated wait time.
- View dashboard totals for locations, recent reports, and locations with a high crowd level.
- See loading, error, retry, and empty states in the frontend.

Reports are considered recent for 30 minutes. The averages and crowd level are calculated from active reports in that time window. Crowd levels are Low for an average of up to 5 people, Medium for up to 15, and High for more than 15.

## Technology stack

- **MongoDB** — document database
- **Express.js** — backend HTTP API
- **React.js** — frontend user interface
- **Node.js** — JavaScript runtime for the backend and development tools
- **Mongoose** — MongoDB object modeling
- **Vite** — frontend development server and build tool

## Architecture

The React single-page application requests location and queue-report data from the Express API. Express routes delegate to controllers, which query or create MongoDB documents through the Mongoose `Location` and `QueueReport` models. The API connects to MongoDB before it starts listening.

```text
Browser
  └── React + Vite frontend
        └── HTTP requests to Express API (default: http://localhost:5000)
              ├── Location routes and controller ──┐
              └── Queue report routes and controller
                                                   └── Mongoose ── MongoDB
```

## Project structure

```text
QueuePulse/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── locationController.js
│   │   └── queueReportController.js
│   ├── models/
│   │   ├── Location.js
│   │   └── QueueReport.js
│   ├── routes/
│   │   ├── locationRoutes.js
│   │   └── queueReportRoutes.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
└── README.md
```

## API

The API listens on port `5000` by default; set `PORT` to use another port.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Returns a welcome message from the API. |
| `GET` | `/api/locations` | Returns active locations and a count. |
| `POST` | `/api/locations` | Creates a location. Requires `name`, `category`, and `address`. |
| `POST` | `/api/reports` | Submits a queue report. Requires `location`, `peopleWaiting`, and `estimatedWaitMinutes`. |
| `GET` | `/api/reports/:locationId` | Returns active reports created within the last 30 minutes and their calculated averages and crowd level. |

### Example request bodies

Create a location:

```json
{
  "name": "Central Library",
  "category": "Library",
  "address": "100 Main Street"
}
```

Submit a queue report:

```json
{
  "location": "<location-id>",
  "peopleWaiting": 12,
  "estimatedWaitMinutes": 25
}
```

Queue report values must be non-negative whole numbers, and the referenced location must exist and be active. A successful report submission returns HTTP `201`; validation failures return HTTP `400`, and a missing or inactive location returns HTTP `404`.

## Local setup

### Prerequisites

- Node.js and npm
- A running MongoDB instance, local or hosted

### 1. Configure the backend

From the repository root, install the backend dependencies:

```bash
cd backend
npm install
```

Create `backend/.env` with your own MongoDB connection string. Use placeholders in documentation and never commit real credentials:

```dotenv
PORT=5000
MONGO_URI=<your-mongodb-connection-string>
```

The `.env` file is ignored by Git. The backend requires `MONGO_URI` to connect and starts listening after a successful database connection.

Start the API in development mode:

```bash
npm run dev
```

Or start it without the development watcher:

```bash
npm start
```

### 2. Start the frontend

In a second terminal, from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open the local address printed by Vite. The current frontend requests the API at `http://localhost:5000`; when using a custom backend port or host, the frontend API URL must be updated to match.

### 3. Add locations

There is no seed script or location-management screen. To create a location for the frontend to display, send a request to the API while the backend is running:

```bash
curl -X POST http://localhost:5000/api/locations \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Central Library\",\"category\":\"Library\",\"address\":\"100 Main Street\"}"
```

## Testing and quality checks

The frontend provides ESLint and production-build checks. Run these from the `frontend/` directory:

```bash
npm run lint
npm run build
```

There is currently no automated test script or test suite configured for the backend. For a local end-to-end check, start MongoDB and both application parts, create a location using the API, confirm that it appears in the frontend, and submit a queue report.

## Future enhancements

These are not currently implemented:

- Automated backend and frontend behavior tests.
- Authentication, user accounts, or role-based access.
- Admin tools or report moderation.
- Location search, filters, maps, and geolocation.
- Automatic refresh or real-time queue updates.
- Deployment configuration and production hosting.
- A database seed utility and fuller setup documentation.

## AI Development Experience – Code0

Code0 was used as an AI development assistant during the development of QueuePulse.

### Tasks completed using Code0

1. **Project analysis:** Analyzed the existing MERN architecture, backend APIs, database models, and frontend structure.
2. **Loading indicators:** Added loading states while fetching location information.
3. **Error handling:** Implemented error messages and retry functionality when the backend is unavailable.
4. **Report feedback:** Added loading, success, and error feedback during queue report submission.
5. **Documentation:** Created this README with project architecture, API details, setup instructions, and future enhancements.

### Development approach

Code0 helped inspect the codebase, propose implementation plans, and make targeted changes. Plans were reviewed before execution. Frontend ESLint and production build checks passed after the frontend improvements.

The application was also manually checked locally for location loading, report submission, data persistence, and backend recovery.

## Application Screenshots

![QueuePulse Dashboard](./queueplus.png)git status