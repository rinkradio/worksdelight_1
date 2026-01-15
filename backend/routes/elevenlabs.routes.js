import { Router } from "express";
import { syncAgents, syncConversations } from "../services/elevenlabs.service.js";
import { requireAuth } from "../auth.js"; // assumes you already wrote this

const router = Router();

router.get("/agents", requireAuth, async (req, res) => {
  try {
    const rows = await syncAgents();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/conversations", requireAuth, async (req, res) => {
  try {
    const rows = await syncConversations();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
