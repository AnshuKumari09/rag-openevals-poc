import express from "express";
import { ask } from "./chat";

const app = express();

app.use(express.json());

app.post("/chat", async (req, res) => {
  try {
    const result = await ask(req.body.question);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: "Internal Server Error",
    });
  }
});

app.listen(8000, () => {
  console.log("Server running on port 8000");
});