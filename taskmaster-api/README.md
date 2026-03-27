# TaskMaster API

Backend API for **Productivity Inc.**'s TaskMaster application, built with Node.js, Express, MongoDB, Mongoose, bcrypt, and JWT.

## Features
- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- Full CRUD for projects
- Full CRUD for tasks
- Ownership-based authorization for projects and tasks
- Modular folder structure

## Project Structure

```text
taskmaster-api/
├── config/
│   └── connection.js
├── models/
│   ├── User.js
│   ├── Project.js
│   └── Task.js
├── routes/
│   └── api/
│       ├── userRoutes.js
│       ├── projectRoutes.js
│       └── taskRoutes.js
├── utils/
│   ├── auth.js
│   └── generateToken.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Data Models

### User
- `username` — required
- `email` — required, unique
- `password` — required, hashed with pre-save hook

### Project
- `name` — required
- `description` — optional
- `user` — required ObjectId ref to `User`

### Task
- `title` — required
- `description` — optional
- `status` — `To Do`, `In Progress`, or `Done`
- `project` — required ObjectId ref to `Project`

## API Endpoints

### Authentication
- `POST /api/users/register`
- `POST /api/users/login`

### Projects (protected)
- `POST /api/projects`
- `GET /api/projects`
- `GET /api/projects/:id`
- `PUT /api/projects/:id`
- `DELETE /api/projects/:id`

### Tasks (protected)
- `POST /api/projects/:projectId/tasks`
- `GET /api/projects/:projectId/tasks`
- `PUT /api/tasks/:taskId`
- `DELETE /api/tasks/:taskId`

## Security Rules
- Protected routes require `Authorization: Bearer <token>`
- Users can only read/update/delete their own projects
- Users can only create or read tasks within their own projects
- Users can only update/delete tasks that belong to projects they own

## Setup

```bash
npm install
cp .env.example .env
# fill in MONGO_URI and JWT_SECRET
npm run dev
```

## Example Environment Variables

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/taskmaster?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
PORT=5000
```

## Example Register Request

```json
POST /api/users/register
{
  "username": "richard",
  "email": "richard@example.com",
  "password": "password123"
}
```

## Example Login Response

```json
{
  "success": true,
  "message": "Login successful.",
  "token": "<jwt>",
  "user": {
    "_id": "...",
    "username": "richard",
    "email": "richard@example.com"
  }
}
```
