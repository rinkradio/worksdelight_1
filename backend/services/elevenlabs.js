import axios from "axios";
import { db } from "../db.js";

const client = axios.create({
  baseURL: "https://api.elevenlabs.io",
  headers: {
    "xi-api-key": process.env.ELEVENLABS_API_KEY
  },
  timeout: 10000
});

// Sync agents
export async function fetchAndStoreAgents() {
  try {
    const resp = await client.get("/v1/agents");
    const agents = resp.data;

    for (let item of agents) {
      const { id, name } = item;
      await db.query(
        `INSERT INTO agents (eleven_id, name)
         VALUES (?, ?)
         ON DUPLICATE KEY UPDATE name=VALUES(name), updated_at=CURRENT_TIMESTAMP`,
        [id, name]
      );
    }

    const [rows] = await db.query("SELECT * FROM agents ORDER BY updated_at DESC");
    return rows;

  } catch (err) {
    if (err.response?.status === 401 || err.response?.status === 403) {
      throw new Error("Unauthorized with ElevenLabs API");
    }
    throw new Error("Agents sync failed: " + err.message);
  }
}

// Sync conversations
export async function fetchAndStoreConversations() {
  try {
    const resp = await client.get("/v1/conversations");
    const convos = resp.data;

    for (let item of convos) {
      const { id, agent_id } = item;
      await db.query(
        `INSERT INTO conversations (eleven_id, agent_id, data)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE data=VALUES(data), updated_at=CURRENT_TIMESTAMP`,
        [id, agent_id, JSON.stringify(item)]
      );
    }

    const [rows] = await db.query("SELECT * FROM conversations ORDER BY updated_at DESC");
    return rows;

  } catch (err) {
    if (err.response?.status === 401 || err.response?.status === 403) {
      throw new Error("Unauthorized with ElevenLabs API");
    }
    throw new Error("Conversations sync failed: " + err.message);
  }
}
