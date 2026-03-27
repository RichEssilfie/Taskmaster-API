const express = require("express");
const mongoose = require("mongoose");
const Project = require("../../models/Project");
const Task = require("../../models/Task");
const authMiddleware = require("../../utils/auth");

const router = express.Router();

router.use(authMiddleware);

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const findOwnedProject = async (userId, projectId) => {
  return Project.findOne({ _id: projectId, user: userId });
};

const findOwnedTask = async (userId, taskId) => {
  const task = await Task.findById(taskId);
  if (!task) return { task: null, project: null };

  const project = await Project.findOne({ _id: task.project, user: userId });
  return { task, project };
};

router.post("/projects/:projectId/tasks", async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, status } = req.body;

    if (!isValidObjectId(projectId)) {
      return res.status(400).json({ success: false, message: "Invalid project ID format." });
    }

    const project = await findOwnedProject(req.user._id, projectId);
    if (!project) {
      return res.status(403).json({
        success: false,
        message: "Project not found or access denied.",
      });
    }

    const task = await Task.create({
      title,
      description,
      status,
      project: project._id,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      data: task,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: "Validation failed.", errors });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating task.",
      error: error.message,
    });
  }
});

router.get("/projects/:projectId/tasks", async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!isValidObjectId(projectId)) {
      return res.status(400).json({ success: false, message: "Invalid project ID format." });
    }

    const project = await findOwnedProject(req.user._id, projectId);
    if (!project) {
      return res.status(403).json({
        success: false,
        message: "Project not found or access denied.",
      });
    }

    const tasks = await Task.find({ project: project._id }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching tasks.",
      error: error.message,
    });
  }
});

router.put("/tasks/:taskId", async (req, res) => {
  try {
    const { taskId } = req.params;

    if (!isValidObjectId(taskId)) {
      return res.status(400).json({ success: false, message: "Invalid task ID format." });
    }

    const { task, project } = await findOwnedTask(req.user._id, taskId);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You do not own this task's project.",
      });
    }

    const updatedTask = await Task.findByIdAndUpdate(taskId, req.body, {
      new: true,
      runValidators: true,
    });

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      data: updatedTask,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: "Validation failed.", errors });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while updating task.",
      error: error.message,
    });
  }
});

router.delete("/tasks/:taskId", async (req, res) => {
  try {
    const { taskId } = req.params;

    if (!isValidObjectId(taskId)) {
      return res.status(400).json({ success: false, message: "Invalid task ID format." });
    }

    const { task, project } = await findOwnedTask(req.user._id, taskId);

    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "Access denied. You do not own this task's project.",
      });
    }

    await Task.findByIdAndDelete(taskId);

    return res.status(200).json({
      success: true,
      message: `Task \"${task.title}\" deleted successfully.`,
      deletedId: task._id,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while deleting task.",
      error: error.message,
    });
  }
});

module.exports = router;
