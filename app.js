import express from "express";
import db from "#db/client";

const app = express();

// Body parsing middleware
app.use(express.json());

// GET /files - sends array of all files with folder_name
app.get("/files", async (req, res, next) => {
  try {
    const sql = `
      SELECT 
        files.*,
        folders.name AS folder_name
      FROM 
        files
        JOIN folders ON files.folder_id = folders.id
    `;
    const { rows } = await db.query(sql);
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// GET /folders - sends array of all folders
app.get("/folders", async (req, res, next) => {
  try {
    const { rows } = await db.query("SELECT * FROM folders");
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// GET /folders/:id - sends folder with files array
app.get("/folders/:id", async (req, res, next) => {
  try {
    const folderId = parseInt(req.params.id);
    
    // Check if folder exists
    const folderResult = await db.query(
      "SELECT * FROM folders WHERE id = $1",
      [folderId]
    );
    
    if (folderResult.rowCount === 0) {
      return res.status(404).json({ error: "Folder not found" });
    }
    
    const folder = folderResult.rows[0];
    
    // Get files in the folder using json_agg
    const filesResult = await db.query(
      "SELECT json_agg(files.*) AS files FROM files WHERE folder_id = $1",
      [folderId]
    );
    
    folder.files = filesResult.rows[0].files || [];
    res.json(folder);
  } catch (error) {
    next(error);
  }
});

// POST /folders/:id/files - creates a new file in the specified folder
app.post("/folders/:id/files", async (req, res, next) => {
  try {
    const folderId = parseInt(req.params.id);
    
    // Check if folder exists
    const folderResult = await db.query(
      "SELECT * FROM folders WHERE id = $1",
      [folderId]
    );
    
    if (folderResult.rowCount === 0) {
      return res.status(404).json({ error: "Folder not found" });
    }
    
    // Check if request body is provided
    if (!req.body) {
      return res.status(400).json({ error: "Request body is required" });
    }
    
    const { name, size } = req.body;
    
    // Check if required fields are provided
    if (!name || size === undefined || size === null) {
      return res.status(400).json({ error: "Missing required fields: name and size" });
    }
    
    // Create the new file
    const result = await db.query(
      "INSERT INTO files (name, size, folder_id) VALUES ($1, $2, $3) RETURNING *",
      [name, size, folderId]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

export default app;
