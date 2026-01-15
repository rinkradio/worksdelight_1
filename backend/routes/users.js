import { Router } from "express";
import { db } from "../db.js";
import { requireAuth } from "../auth.js";

const router = Router();

router.post("/", requireAuth, async (req, res) => {
  const { email, name } = req.body;
  if (!email || !name) return res.status(400).json({ error: "email & name required" });

  try {
    const [r] = await db.query("INSERT INTO users (email, name) VALUES (?, ?)", [email, name]);
    res.json({ id: r.insertId });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// GET + SEARCH + PAGINATION
router.get("/", requireAuth, async (req, res) => {
  const search = req.query.search || "";
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 5;
  const offset = (page - 1) * limit;

  const [rows] = await db.query(
    `SELECT * FROM users
     WHERE active=1 AND (email LIKE ? OR name LIKE ?)
     ORDER BY id DESC
     LIMIT ? OFFSET ?`,
    [`%${search}%`, `%${search}%`, limit, offset]
  );

  res.json(rows);
});

// UPDATE
router.put("/:id", requireAuth, async (req, res) => {
  const { name } = req.body;
  await db.query("UPDATE users SET name=? WHERE id=?", [name, req.params.id]);
  res.json({ success: true });
});

// SOFT DELETE
router.delete("/:id", requireAuth, async (req, res) => {
  await db.query("UPDATE users SET active=0 WHERE id=?", [req.params.id]);
  res.json({ success: true });
});

export default router;
