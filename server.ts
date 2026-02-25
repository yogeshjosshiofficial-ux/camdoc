import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("scans.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    image_data TEXT NOT NULL,
    ocr_text TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get("/api/scans", (req, res) => {
    const scans = db.prepare("SELECT * FROM scans ORDER BY created_at DESC").all();
    res.json(scans);
  });

  app.post("/api/scans", (req, res) => {
    const { name, image_data, ocr_text } = req.body;
    const info = db.prepare("INSERT INTO scans (name, image_data, ocr_text) VALUES (?, ?, ?)").run(name, image_data, ocr_text);
    res.json({ id: info.lastInsertRowid });
  });

  app.delete("/api/scans/:id", (req, res) => {
    db.prepare("DELETE FROM scans WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
