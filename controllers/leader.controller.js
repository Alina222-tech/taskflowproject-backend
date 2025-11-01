const mongoose = require("mongoose");
const Project = require("../models/project.model.js");
const Task = require("../models/task.model.js");
const User = require("../models/user.model.js"); // ✅ import User model

// ✅ Create Project
const createProject = async (req, res) => {
  try {
    const { name, description, deadline, members } = req.body;

    if (!name || !description || !deadline || !members) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    // ✅ Convert member emails → ObjectIds
    const memberIds = [];
    for (const email of members) {
      const user = await User.findOne({ email: email.trim() });
      if (user) memberIds.push(user._id);
    }

    if (memberIds.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No valid members found." });
    }

    const newProject = await Project.create({
      name,
      description,
      deadline,
      leader: req.user._id,
      Member: memberIds, // ✅ save as ObjectIds
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully.",
      project: newProject,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Assign Task
const assignTask = async (req, res) => {
  try {
    const { name, description, duedate, assignedto, projectId } = req.body;

    const project = await Project.findOne({
      _id: projectId,
      leader: req.user.id,
    });

    if (!project) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized for this project." });
    }

    const newTask = await Task.create({
      name,
      description,
      assignedto,
      duedate,
      project: projectId,
    });

    return res.status(201).json({
      success: true,
      message: "Task assigned successfully.",
      task: newTask,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get My Projects
const getMyProjects = async (req, res) => {
  try {
    const projects = await Project.find({ leader: req.user.id })
      .populate("Member", "name email")
      .populate({ path: "leader", select: "name email" });

    res.json({ success: true, projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Get Project Tasks
const getProjectTasks = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findOne({
      _id: projectId,
      leader: req.user.id,
    });

    if (!project) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized." });
    }

    const tasks = await Task.find({ project: projectId })
      .populate("assignedto", "name email")
      .sort({ duedate: 1 });

    const grouped = {
      todo: tasks.filter((t) => t.status === "To-Do"),
      inprogress: tasks.filter((t) => t.status === "In Progress"),
      done: tasks.filter((t) => t.status === "Done"),
    };

    res.json({ success: true, grouped });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Update Task Status
const updateTaskStatus = async (req, res) => {
  try {
    const { taskId, status } = req.body;

    const task = await Task.findById(taskId).populate("project");

    if (!task || task.project.leader.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ success: false, message: "You are not allowed to do this." });
    }

    task.status = status;
    await task.save();

    res.json({
      success: true,
      message: "Task status updated successfully.",
      task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Add Member by ID (if already known)
const addMember = async (req, res) => {
  try {
    const { projectId, memberId } = req.body;

    const updatedProject = await Project.findOneAndUpdate(
      { _id: projectId, leader: req.user.id },
      { $addToSet: { Member: memberId } },
      { new: true }
    ).populate("Member", "name email");

    if (!updatedProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found or not authorized.",
      });
    }

    res.json({
      success: true,
      message: "Member added successfully.",
      project: updatedProject,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ✅ Add Comment to a Task
const addComment = async (req, res) => {
  try {
    const { taskId, text } = req.body;

    const task = await Task.findById(taskId).populate("project");
    if (!task || task.project.leader.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ success: false, message: "Not authorized." });
    }

    const comment = {
      user: req.user.name,
      text,
      createdAt: new Date(),
    };

    task.comments.push(comment);
    await task.save();

    res.json({
      success: true,
      message: "Comment added successfully.",
      task,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


module.exports = {
  createProject,
  assignTask,
  getMyProjects,
  getProjectTasks,
  updateTaskStatus,
  addMember,
  addComment
};
