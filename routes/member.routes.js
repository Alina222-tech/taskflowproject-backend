const express = require("express");
const router = express.Router();
const { getMyTasks, updateTaskStatus, addComment } = require("../controllers/member.controller.js");
const { authMiddleware } = require("../middleware/auth.js");


router.get("/my-tasks", authMiddleware, getMyTasks);
router.put("/update-status", authMiddleware, updateTaskStatus);
router.post("/add-comment", authMiddleware, addComment);

module.exports = router;
