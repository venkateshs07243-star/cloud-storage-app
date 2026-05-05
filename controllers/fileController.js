const pool = require("../config/db");
const cloudinary = require("../config/cloudinary");
const streamifier = require("streamifier");

// ================= UPLOAD FILE =================
exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const streamUpload = () => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          { resource_type: "auto" },
          (error, result) => {
            if (result) resolve(result);
            else reject(error);
          }
        );

        streamifier.createReadStream(req.file.buffer).pipe(stream);
      });
    };

    const result = await streamUpload();

    // Save in DB
    const dbResult = await pool.query(
      "INSERT INTO files (file_url, public_id) VALUES ($1, $2) RETURNING *",
      [result.secure_url, result.public_id]
    );

    res.json(dbResult.rows[0]);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

// ================= GET ALL FILES =================
exports.getFiles = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM files ORDER BY created_at DESC"
    );

    res.json(result.rows);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
// ================= DELETE FILE =================
exports.deleteFile = async (req, res) => {
  try {
    const { id } = req.params;

    // Get file details from DB
    const fileResult = await pool.query(
      "SELECT * FROM files WHERE id = $1",
      [id]
    );

    // Check file exists
    if (fileResult.rows.length === 0) {
      return res.status(404).json({
        error: "File not found"
      });
    }

    const file = fileResult.rows[0];

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(file.public_id);

    // Delete from Database
    await pool.query(
      "DELETE FROM files WHERE id = $1",
      [id]
    );

    res.json({
      message: "File deleted successfully"
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: err.message
    });
  }
};