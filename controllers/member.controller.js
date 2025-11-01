const mongoose = require("mongoose");
const Task = require("../models/task.model.js");

// ✅ Get My Tasks
const getMyTasks = async (req, res) => {
  try {
    const userId = req.user._id;

    const tasks = await Task.find({ assignedto: userId })
      .populate("project", "name deadline")
      .populate("assignedto", "name email")
      .populate("comments.user", "name email") // Populate user inside embedded comments
      .sort({ duedate: 1 });

    res.status(200).json({ success: true, tasks });
  } catch (error) {
    console.error("getMyTasks Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Update Task Status
const updateTaskStatus = async (req, res) => {
  try {
    const userId = req.user._id;
    const { taskId, status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    // Only assigned member can update
    if (task.assignedto.toString() !== userId.toString()) {
      return res.status(403).json({ success: false, message: "You can only update your own tasks" });
    }

    task.status = status;
    await task.save();

    res.status(200).json({ success: true, message: "Status updated successfully", task });
  } catch (error) {
    console.error("updateTaskStatus Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Add Comment to Task
const addComment = async (req, res) => {
  try {
    const userId = req.user._id;
    const { taskId, text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({ success: false, message: "Comment cannot be empty" });
    }

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return res.status(400).json({ success: false, message: "Invalid task ID" });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ success: false, message: "Task not found" });
    }

    // Add embedded comment
    task.comments.push({ user: userId, text });
    await task.save();

    // Populate the user info for frontend
    const populatedTask = await Task.findById(taskId).populate("comments.user", "name email");

    res.status(201).json({ success: true, message: "Comment added successfully", task: populatedTask });
  } catch (error) {
    console.error("addComment Error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getMyTasks, updateTaskStatus, addComment };
