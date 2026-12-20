# BugTrail – MERN Issue Tracking Application

**BugTrail** is a full-stack issue-tracking application built using the MERN stack. It provides a centralised workspace where users can report bugs, manage issue lifecycles, assign issues, collaborate through comments, and track changes through an activity history.

The application focuses on practical issue-management workflows, authenticated access, ownership-based permissions, and a responsive user interface.

---

## 1. Key Features

### Authentication and Access Control
- User registration and login using JWT-based authentication.
- Password hashing using bcrypt.
- Protected frontend routes and authenticated backend API endpoints.
- Ownership-based authorization for issue management.
- Only the issue reporter or an administrator can edit, assign, or delete an issue.
- Other authenticated users can view issues and contribute comments.

### Issue Management
- Create, view, update, and delete issues.
- Manage issue priorities: Low, Medium, and High.
- Track issue statuses: Open, In Progress, Resolved, and Closed.
- Assign issues to registered users and remove assignments.
- Search issues and filter them by status and priority.
- Paginated issue listing.

### Collaboration and Activity Tracking
- Add comments to issues and maintain discussion history.
- Track important issue events through an activity log.
- Record events such as issue creation, status changes, assignments, and comments.
- Preserve relevant issue history for better visibility.

### Dashboard
- View issue statistics and status distribution.
- Access recently created or updated issues.
- Get an overview of the current issue-management workspace.

### User Interface
- Dark-themed, responsive interface.
- Dashboard layout with navigation.
- Dedicated pages for authentication, issue listing, creation, and issue details.
- Read-only issue views for users without modification permissions.

---

## 2. Screenshots

### Dashboard
![BugTrail Dashboard](docs/screenshots/dashboard.png)

### All Issues
![BugTrail Issues](docs/screenshots/issues.png)

### Issue Details
![BugTrail Issue Details](docs/screenshots/bug-details.png)

### Read-Only Issue View
![BugTrail Read-Only View](docs/screenshots/readonly-view.png)

### Authentication
![BugTrail Login](docs/screenshots/login.png)

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8 |
| Styling | Tailwind CSS 4 |
| Routing | React Router 7 |
| HTTP Communication | Axios |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB, Mongoose 9 |
| Authentication | JWT, bcryptjs |
| Icons | Lucide React |
| Development | Git, GitHub, VS Code |

---

## 4. Application Architecture

BugTrail follows a client-server architecture.

The React frontend communicates with the Express REST API using HTTP requests. The backend handles authentication, request validation, authorization, business logic, and database operations through Mongoose models.

### High-Level Architecture

```text
                 USER
                   |
                   v
          React + Vite Frontend
                   |
            Axios HTTP Requests
                   |
                   v
           Express.js REST API
                   |
          Authentication Middleware
                   |
          Controllers and Services
                   |
                   v
             Mongoose Models
                   |
                   v
                MongoDB
```

### Backend Architecture

The backend follows a modular structure, separating responsibilities across models, controllers, middleware, routes, and database configuration.

```text
server/
└── src/
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── authController.js
    │   ├── bugController.js
    │   ├── commentController.js
    │   ├── activityController.js
    │   └── userController.js
    ├── middleware/
    │   └── authMiddleware.js
    ├── models/
    │   ├── User.js
    │   ├── Bug.js
    │   ├── Comment.js
    │   └── Activity.js
    ├── routes/
    │   ├── authRoutes.js
    │   ├── bugRoutes.js
    │   ├── commentRoutes.js
    │   ├── activityRoutes.js
    │   └── userRoutes.js
    ├── app.js
    └── server.js
```

### Frontend Architecture

```text
client/
└── src/
    ├── components/
    ├── context/
    ├── layouts/
    ├── pages/
    ├── services/
    ├── App.jsx
    ├── index.css
    └── main.jsx
```

The frontend separates reusable components, authentication context, application layouts, page-level components, and API communication.

---

## 5. Database Design

MongoDB is used as the primary database, with Mongoose providing schema definitions, validation, and data modelling.

The application uses four main models:

| Model | Responsibility |
|---|---|
| User | Stores user account information and authentication-related data. |
| Bug | Stores issue details, reporter, assignee, priority, and status. |
| Comment | Stores comments associated with issues and their authors. |
| Activity | Maintains a history of important issue-related events. |

### Data Relationships

- A user can report multiple issues.
- An issue is associated with its reporter and can optionally have an assigned user.
- An issue can have multiple comments.
- An issue can have multiple activity records.
- Comments and activity records reference their associated issue and user.

When an issue is deleted, its associated comments and activity records are also cleaned up to prevent orphaned records.

---

## 6. Authentication and Authorization

BugTrail implements authentication and ownership-based authorization.

### Authentication Flow

1. A user registers with account details.
2. The password is hashed before being stored.
3. During login, the supplied credentials are validated.
4. A JWT is generated after successful authentication.
5. Protected API requests are authenticated using the token.
6. The frontend uses authentication context to manage the authenticated user and protected application access.

### Authorization Rules

| Operation | Reporter / Admin | Other Authenticated Users |
|---|---|---|
| View issues | Allowed | Allowed |
| Create issue | Allowed | Allowed |
| Edit issue | Allowed | Not allowed |
| Assign issue | Allowed | Not allowed |
| Delete issue | Allowed | Not allowed |
| Add comments | Allowed | Allowed |

The backend enforces permissions rather than relying exclusively on frontend visibility controls.

---

## 7. Issue Lifecycle

Each issue follows a manageable status lifecycle:

```text
Open
  |
  v
In Progress
  |
  v
Resolved
  |
  v
Closed
```

Users can update issue status as work progresses. Important changes are recorded in the activity history.

Issues can also be prioritised as Low, Medium, or High to help users organise and manage work.

---

## 8. API and Backend Capabilities

The Express backend exposes REST API endpoints organised by feature.

| API Module | Responsibility |
|---|---|
| Authentication | Registration, login, and authenticated user information. |
| Bugs | Issue creation, retrieval, updates, deletion, search, filtering, and pagination. |
| Comments | Adding and retrieving issue comments. |
| Activities | Retrieving issue activity history. |
| Users | Retrieving users for assignment workflows. |
| Health | Checking API availability. |

The backend includes authentication middleware, request validation, authorization checks, error handling, and MongoDB integration.

---

## 9. Testing and Verification

The application was verified through frontend, backend, API, database, and browser-level checks.

### Backend and API Verification
- Registration and login workflows.
- Duplicate email and input validation.
- Protected route authentication.
- Issue creation, retrieval, updating, and deletion.
- Search, filtering, and pagination.
- Reporter-based authorization restrictions.
- Assignment and unassignment workflows.
- Comment persistence and activity history.
- Cleanup of related records when an issue is deleted.
- API error handling and health checks.

### Frontend Verification
- Protected route redirection.
- Dashboard and issue listing.
- Issue creation and details views.
- Read-only permissions for non-owners.
- Comment submission and persistence.
- Status updates and assignment workflows.
- Responsive layout checks.
- Browser console and network-error checks.

The live API verification completed with 23 successful checks, and the browser workflow verification covered both owner and non-owner scenarios.

---

## 10. Local Setup and Installation

### Prerequisites

- Node.js `^20.19.0` or `>=22.12.0` (Vite 8.4.4 requirement).
- npm.
- MongoDB local instance or MongoDB Atlas connection.

### Step 1: Clone the Repository

```bash
git clone https://github.com/Gaurangchavan2005/BugTrail.git
cd BugTrail
```

### Step 2: Configure the Backend

Create a `.env` file inside the `server/` directory using `server/.env.example` as a reference.

Configure the following environment variables:

```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Never commit your actual `.env` file or credentials.

### Step 3: Install and Start the Backend

```bash
cd server
npm install
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### Step 4: Install and Start the Frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

The frontend uses the following API base URL by default:

```text
http://localhost:5000/api/v1
```

Set `VITE_API_URL` in the client environment if a different API base URL is required.

---

## 11. CodeZero Usage and Independent Verification

CodeZero was used during the initial planning and data-modelling phase of BugTrail.

### Activity 1: Initial MVP Planning

CodeZero was used to structure the initial BugTrail MVP plan and organise the project's foundational development scope.

The planning established the core issue-tracking requirements and identified the main data models needed for the application.

### Activity 2: Mongoose Model Generation

The completed model-generation task in the CodeZero plan produced four Mongoose model files:

- `User.js`
- `Bug.js`
- `Comment.js`
- `Activity.js`

These models provide the foundational data structures for authentication, issue management, collaboration, and activity tracking.

### Independent Verification

The generated model files were independently inspected before being used in the application.

The verification focused on:

- Schema fields and their data types.
- Required fields and validation constraints.
- References and relationships between models.
- Relevant schema indexes.
- Whether the model responsibilities aligned with the application's requirements.

The models were also considered in the context of the surrounding backend implementation.

**Scope of CodeZero usage:** The documented CodeZero contribution is limited to initial MVP planning and generation of the four Mongoose models. The remaining frontend, backend integration, feature implementation, debugging, and verification were completed separately. No additional CodeZero usage is claimed.

---

## 12. Future Improvements

Potential future enhancements include:

- Email notifications for issue assignments and status updates.
- File attachments for bug reports.
- Advanced analytics and reporting dashboards.
- Real-time collaboration and notifications.
- More granular administrative roles and permissions.
- Deployment with a production CI/CD workflow.

These are potential extensions and are not part of the current implementation.

---

## 13. Project Information

**Project:** BugTrail  
**Category:** Full-Stack Web Application  
**Architecture:** MERN Stack  
**Repository:** https://github.com/Gaurangchavan2005/BugTrail

Built as a practical full-stack application demonstrating authentication, REST API development, database modelling, authorization, issue-management workflows, and frontend-backend integration.
