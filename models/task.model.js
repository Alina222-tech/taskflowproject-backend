const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["To-Do", "In Progress", "Done","Completed"],
      default: "To-Do",
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project", // ✅ fixed: should match your actual Project model name
      required: true,
    },
    assignedto: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    duedate: {
      type: Date,
      required: true,
    },
    comments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId, // ✅ changed to ObjectId
          ref: "User", // ✅ allows populate for user name/email
          required: true,
        },
        text: {
          type: String,
          required: true,
          trim: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Task", taskSchema); 
