import { db } from "./db.js";

export async function writeLog(action, metadata = {}) {
  await db.query(
    "INSERT INTO logs (action, metadata) VALUES (?, ?)",
    [action, JSON.stringify(metadata)]
  );
}
