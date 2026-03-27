require("dotenv").config();
const express = require("express");
const connectDB = require("./config/connection");
const userRoutes = require("./routes/api/userRoutes");
const projectRoutes = require("./routes/api/projectRoutes");
const taskRoutes = require("./routes/api/taskRoutes");

if (!process.env.MONGO_URI) {
  console.error("❌ MONGO_URI is missing in .env");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("❌ JWT_SECRET is missing in .env");
  process.exit(1);
}

connectDB();

const app = express();
app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    app: "TaskMaster API",
    company: "Productivity Inc.",
    endpoints: {
      register: "POST /api/users/register",
      login: "POST /api/users/login",
      createProject: "POST /api/projects",
      getProjects: "GET /api/projects",
      getProject: "GET /api/projects/:id",
      updateProject: "PUT /api/projects/:id",
      deleteProject: "DELETE /api/projects/:id",
      createTask: "POST /api/projects/:projectId/tasks",
      getProjectTasks: "GET /api/projects/:projectId/tasks",
      updateTask: "PUT /api/tasks/:taskId",
      deleteTask: "DELETE /api/tasks/:taskId"
    }
  });
});

app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api", taskRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 TaskMaster API running on http://localhost:${PORT}`);
});
