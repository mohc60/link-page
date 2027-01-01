import express from 'express';

const app = express();
const PORT = 3000;

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.listen(PORT, "127.0.0.1", () => {
    console.log(`API running on http://127.0.0.1:${PORT}`);
});

