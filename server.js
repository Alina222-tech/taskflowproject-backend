const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const userroute = require("./routes/user.routes.js");
const leaderroute = require("./routes/leader.routes.js");
const adminroute = require("./routes/admin.routes.js");
const memberroute = require("./routes/member.routes.js");

dotenv.config();
const app = express();


app.use(cors());

app.use(express.json());


let isConnected = false;
async function connect() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    isConnected = true;
    console.log("✅ Database is connected.");
  } catch (err) {
    console.error("❌ Database connection failed:", err.message);
  }
}

connect();


app.use("/user", userroute);
app.use("/leader", leaderroute);
app.use("/admin", adminroute);
app.use("/member", memberroute);


app.get("/", (req, res) => {
  res.send("Task Flow backend deployed successfully 🚀");
});


module.exports = app;

