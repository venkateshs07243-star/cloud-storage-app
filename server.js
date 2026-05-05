const express = require("express");
const cors = require("cors");
const app = express();
const authRoutes = require("./routes/authRoutes");
app.use(express.json());
app.use(cors())
const fileRoutes = require("./routes/fileRoutes");
app.use("/api/files", fileRoutes);
app.use("/api/auth", authRoutes);
app.listen(5000, () => {
  console.log("Server running on port 5000");
});