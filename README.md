# BugTrail

BugTrail is a MERN issue-tracking application for reporting and managing bugs. It includes a React and Vite client and an Express API backed by MongoDB and Mongoose.

## Features

- Register and sign in with JWT-based authentication.
- View issue totals and recent issues on the dashboard.
- Search and filter issues by title, status, and priority.
- Create, edit, assign, and delete issues.
- Add comments and review issue activity history.
- Restrict issue editing and deletion to the reporter or an administrator.

## Screenshots

### Dashboard
![BugTrail dashboard](docs/screenshots/dashboard.png)

### Issues
![Issue list with search and filters](docs/screenshots/issues.png)

### Issue details
![Editable issue details](docs/screenshots/bug-details.png)

### Read-only issue view
![Issue details in read-only view](docs/screenshots/readonly-view.png)

### Sign in
![BugTrail sign-in page](docs/screenshots/login.png)

## Requirements

- Node.js `^20.19.0` or `>=22.12.0` (the installed Vite version is `8.4.4`, whose package engine requirement specifies this range).
- MongoDB, available locally or through a hosted connection string.

## Run locally

1. Configure the API environment in `server/.env`. Start from `server/.env.example` and set `MONGO_URI` and `JWT_SECRET`. `PORT` defaults to `5000`; `CLIENT_URL` defaults to `http://localhost:5173`.
2. Install and start the API:

	```powershell
	cd server
	npm install
	npm run dev
	```

3. In a second terminal, install and start the client:

	```powershell
	cd client
	npm install
	npm run dev
	```

The client uses `http://localhost:5000/api/v1` by default. Set `VITE_API_URL` in the client environment to use a different API base URL.

## CodeZero and model verification

CodeZero was used for the initial BugTrail MVP plan and the model task recorded as complete in that plan. It generated the four Mongoose model files: `User`, `Bug`, `Comment`, and `Activity`. I independently inspected those files and verified their schema definitions, relationships, validation constraints, and indexes against the model responsibilities represented in the source. No other CodeZero usage is claimed here.