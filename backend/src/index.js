import "dotenv/config";
import express from "express";

const app = express()
app.use(express.json());

// routes
import healthRouter from "./routes/health.routes.js";
import pushRouter from "./routes/push.routes.js";

app.use("/health", healthRouter);
app.use("/api/push", pushRouter);

// Serve Admin UI static files
app.use(express.static("src/public"));

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
})