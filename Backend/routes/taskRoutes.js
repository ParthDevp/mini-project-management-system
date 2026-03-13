const express = require("express");
const Project = require("../models/Project");
const Task = require("../models/Task");

const router = express.Router();

router.post("/projects/:projectId/tasks", async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body;
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    if (!title || !description || !dueDate) {
      return res.status(400).json({
        error: "Title, description and due date are required"
      });
    }

    const task = new Task({
      projectId,
      title,
      description,
      status,
      priority,
      dueDate
    });

    await task.save();
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/projects/:projectId/tasks", async (req, res) => {
  try {
    const { projectId } = req.params;
    const { status, sort } = req.query;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    const query = { projectId };

    if (status) {
      query.status = status;
    }

    const sortOption = {};
    if (sort === "dueDate") {
      sortOption.dueDate = 1;
    } else {
      sortOption.createdAt = -1;
    }

    const tasks = await Task.find(query).sort(sortOption);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/tasks/:id", async (req, res) => {
  try {
    const allowedFields = ["title", "description", "status", "priority", "dueDate"];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedTask) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json(updatedTask);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete("/tasks/:id", async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({ error: "Task not found" });
    }

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;