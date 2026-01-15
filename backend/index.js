import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

import usersRouter from "./routes/users.js";
import elevenlabsRouter from "./routes/elevenlabs.routes.js";

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/users", usersRouter);
app.use("/api/elevenlabs", elevenlabsRouter);

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`backend up on ${port}`));
