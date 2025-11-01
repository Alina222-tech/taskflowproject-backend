const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  createTeamLeader,
  deleteUser,
  getAllProjects,
  deleteProject,
  updateProject,
  getAllTasks,
  deleteSpecificTask,
  getAdminStats,
} = require("../controllers/admin.controller.js");

const { authMiddleware } = require("../middleware/auth.js");


router.get("/users", authMiddleware, getAllUsers);
router.post("/create-leader", authMiddleware, createTeamLeader);
router.delete("/delete-user/:id", authMiddleware, deleteUser);


router.get("/projects", authMiddleware, getAllProjects);
router.delete("/delete-project/:id", authMiddleware, deleteProject);
router.put("/update-project/:id", authMiddleware, updateProject);


router.get("/tasks", authMiddleware, getAllTasks);
router.delete("/delete-task/:id",authMiddleware, deleteSpecificTask);


router.get("/stats", authMiddleware, getAdminStats);

module.exports = router;
