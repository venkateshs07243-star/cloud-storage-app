const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");

const {
  uploadFile,
  getFiles,
  deleteFile
} = require("../controllers/fileController");

// Upload file
router.post("/upload", upload.single("file"), uploadFile);

// Get all files
router.get("/", getFiles);

// Delete file
router.delete("/:id", deleteFile);

module.exports = router;