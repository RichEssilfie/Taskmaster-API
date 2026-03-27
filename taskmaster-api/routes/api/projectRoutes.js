const express = require("express");
const mongoose = require("mongoose");
const Project = require("../../models/Project");
const Task = require("../../models/Task");
const authMiddleware = require("../../utils/auth");

const router = express.Router();

router.use(authMiddleware);

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

router.post("/", async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      user: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully.",
      data: project,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: "Validation failed.", errors });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating project.",
      error: error.message,
    });
  }
});

router.get("/", async (req, res) => {
  try {
    const projects = await Project.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: projects.length, data: projects });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching projects.",
      error: error.message,
    });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid project ID format." });
    }

    const project = await Project.findOne({ _id: req.params.id, user: req.user._id });
    if (!project) {
      return res.status(403).json({
        success: false,
        message: "Project not found or access denied.",
      });
    }

    return res.status(200).json({ success: true, data: project });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while fetching project.",
      error: error.message,
    });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid project ID format." });
    }

    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(403).json({
        success: false,
        message: "Project not found or access denied.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project updated successfully.",
      data: project,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const errors = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: "Validation failed.", errors });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while updating project.",
      error: error.message,
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid project ID format." });
    }

    const project = await Project.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!project) {
      return res.status(403).json({
        success: false,
        message: "Project not found or access denied.",
      });
    }

    await Task.deleteMany({ project: project._id });

    return res.status(200).json({
      success: true,
      message: `Project \"${project.name}\" and its tasks were deleted successfully.`,
      deletedId: project._id,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server error while deleting project.",
      error: error.message,
    });
  }
});

module.exports = router;
