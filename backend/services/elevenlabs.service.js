import axios from "axios";
import { db } from "../db.js";

const api = axios.create({
  baseURL: "https://api.elevenlabs.io/v1", // adjust if wrong
  headers: {
    "xi-api-key": process.env.ELEVENLABS_API_KEY
  },
  timeout: 10000
});

export async function syncAgents() {
  try {
    const { data } = await api.get("/agents"); // adjust endpoint if different

    for (const a of data) {
      await db.query(
        `INSERT INTO agents (eleven_id, name)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), updated_at=CURRENT_TIMESTAMP`,
        [a.id, a.name]
      );
    }

    const [rows] = await db.query("SELECT * FROM agents ORDER BY updated_at DESC");
    return rows;

  } catch (err) {
    if (err.response?.status === 401 || err.response?.status === 403) {
      throw new Error("Unauthorized: Invalid ELEVENLABS_API_KEY");
    }
    throw new Error("Agents sync failed: " + err.message);
  }
}

export async function syncConversations() {
  try {
    const { data } = await api.get("/conversations"); // adjust endpoint if different

    for (const c of data) {
      await db.query(
        `INSERT INTO conversations (eleven_id, agent_id, content)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE content=VALUES(content), updated_at=CURRENT_TIMESTAMP`,
        [c.id, c.agent_id, JSON.stringify(c)]
      );
    }

    const [rows] = await db.query("SELECT * FROM conversations ORDER BY updated_at DESC");
    return rows;

  } catch (err) {
    if (err.response?.status === 401 || err.response?.status === 403) {
      throw new Error("Unauthorized: Invalid ELEVENLABS_API_KEY");
    }
    throw new Error("Conversations sync failed: " + err.message);
  }
}
