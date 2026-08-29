import { Hono } from "hono";

import { getText, setText } from "./text.ts";

const app = new Hono();

app.get("/api/text", getText);
app.post("/api/text", setText);

export default app;
