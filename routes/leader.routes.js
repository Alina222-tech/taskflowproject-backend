const express = require("express");
const router = express.Router();

const {
  createProject,
  assignTask,
  getMyProjects,
  getProjectTasks,
  updateTaskStatus,
  addMember,
  addComment
} = require("../controllers/leader.controller.js");

const { authMiddleware } = require("../middleware/auth.js")

router.post("/create",authMiddleware,createProject);
router.post("/assign-task", authMiddleware, assignTask);
router.get("/my-projects", authMiddleware, getMyProjects);
router.get("/:projectId/tasks", authMiddleware, getProjectTasks);
router.put("/update-task-status", authMiddleware, updateTaskStatus);
router.put("/add-member", authMiddleware, addMember);
router.post("/add-comment", authMiddleware, addComment);

module.exports = router;
