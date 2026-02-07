import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import authRoutes from "./api/routes/auth.routes.js";
import jobRoutes from "./api/routes/job.routes.js";
import cvRoutes from "./api/routes/cv.routes.js";
import applicationRoutes from "./api/routes/application.routes.js";
import dashboardRoutes from "./api/routes/dashboard.routes.js";
import linkedinRoutes from "./api/routes/linkedin.routes.js";
import adminRoutes from "./api/routes/admin.routes.js";

const app = express();
const PORT = process.env["PORT"] || 5000;

app.use(express.json());
app.use("/uploads", express.static("uploads"));

app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/cvs", cvRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/linkedin", linkedinRoutes);
app.use("/api/admin", adminRoutes);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

const mongoUri =
  process.env["MONGO_URI"] || "mongodb://localhost:27017/airesume";
mongoose
  .connect(mongoUri)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

export default app;
