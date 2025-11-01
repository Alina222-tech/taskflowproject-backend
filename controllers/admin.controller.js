const User = require("../models/user.model.js");
const Project = require("../models/project.model.js");
const Task = require("../models/task.model.js");
const bcrypt = require("bcrypt");

const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    if (!users || users.length === 0) {
      return res.status(404).json({ success: false, message: "No users found." });
    }
    return res.status(200).json({ success: true, users });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createTeamLeader = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required." });
    }
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "A Team Leader with this email already exists." });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({
      name,
      email,
      password: hashedPassword,
      role: "Team Leader",
    });
    return res.status(201).json({ success: true, message: "Team Leader created successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedUser = await User.findByIdAndDelete(id);
    if (!deletedUser) {
      return res.status(404).json({ success: false, message: "User not found." });
    }
    return res.status(200).json({ success: true, message: "User deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllProjects = async (req, res) => {
  try {
    const allProjects = await Project.find()
      .populate("leader", "name email")
      .populate("Member", "name email");
    if (!allProjects || allProjects.length === 0) {
      return res.status(404).json({ success: false, message: "No projects found." });
    }
    return res.status(200).json({ success: true, projects: allProjects });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProject = await Project.findByIdAndDelete(id);
    if (!deletedProject) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }
    await Task.deleteMany({ project: id });
    return res.status(200).json({ success: true, message: "Project and related tasks deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, progress } = req.body;
    const existingProject = await Project.findById(id);
    if (!existingProject) {
      return res.status(404).json({ success: false, message: "Project not found." });
    }
    if (status) existingProject.status = status;
    if (progress !== undefined) existingProject.progress = progress;
    await existingProject.save();
    return res.status(200).json({ success: true, message: "Project updated successfully.", project: existingProject });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAllTasks = async (req, res) => {
  try {
    const allTasks = await Task.find()
      .populate("project", "name")
      .populate("assignedto", "name email role");
    return res.status(200).json({ success: true, tasks: allTasks });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteSpecificTask = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedTask = await Task.findByIdAndDelete(id);
    if (!deletedTask) {
      return res.status(404).json({ success: false, message: "Task not found." });
    }
    return res.status(200).json({ success: true, message: "Task deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getAdminStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalLeaders = await User.countDocuments({ role: "Team Leader" });
    const totalMembers = await User.countDocuments({ role: "Team Member" });
    const totalProjects = await Project.countDocuments();
    const totalTasks = await Task.countDocuments();
    const projects = await Project.find();
    const avgProgress =
      projects.length > 0
        ? projects.reduce((sum, p) => sum + (p.progress || 0), 0) / projects.length
        : 0;
    const completedTasks = await Task.countDocuments({ status: "Done" });
    const inProgressTasks = await Task.countDocuments({ status: "In Progress" });
    const todoTasks = await Task.countDocuments({ status: "To-Do" });
    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalLeaders,
        totalMembers,
        totalProjects,
        totalTasks,
        avgProgress: avgProgress.toFixed(2),
        taskBreakdown: {
          todo: todoTasks,
          inProgress: inProgressTasks,
          done: completedTasks,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllUsers,
  createTeamLeader,
  deleteUser,
  getAllProjects,
  deleteProject,
  updateProject,
  getAllTasks,
  deleteSpecificTask,
  getAdminStats,
};
