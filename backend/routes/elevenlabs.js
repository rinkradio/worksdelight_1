import { Router } from "express";
import { fetchAndStoreAgents, fetchAndStoreConversations } from "../services/elevenlabs.js";
import { requireAuth } from "../auth.js";

const router = Router();

router.get("/agents", requireAuth, async (req, res) => {
  try {
    const data = await fetchAndStoreAgents();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get("/conversations", requireAuth, async (req, res) => {
  try {
    const data = await fetchAndStoreConversations();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
