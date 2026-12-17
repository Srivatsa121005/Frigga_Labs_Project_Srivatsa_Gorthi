import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import authRoutes from "../routes/authRoutes.js";
import issueRoutes from "../routes/issueRoutes.js";
import dashboardRoutes from "../routes/dashboardRoutes.js";
import userRoutes from "../routes/userRoutes.js";
import { errorHandler, notFound } from "../middleware/errorHandler.js";

test("registered protected routes reject requests without a token", async (t) => {
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use("/api/issues", issueRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/users", userRoutes);
  app.use(notFound);
  app.use(errorHandler);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));

  const base = `http://127.0.0.1:${server.address().port}`;
  for (const [method, path] of [
    ["GET", "/api/issues"],
    ["POST", "/api/issues"],
    ["GET", "/api/dashboard/stats"],
    ["GET", "/api/users"],
    ["GET", "/api/auth/me"],
  ]) {
    const response = await fetch(`${base}${path}`, { method });
    assert.equal(response.status, 401, `${method} ${path}`);
  }
});

test("registration and login reject empty request bodies", async (t) => {
  const app = express();
  app.use(express.json());
  app.use("/api/auth", authRoutes);
  app.use(notFound);
  app.use(errorHandler);
  const server = app.listen(0, "127.0.0.1");
  await new Promise((resolve) => server.once("listening", resolve));
  t.after(() => new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve())));

  const base = `http://127.0.0.1:${server.address().port}`;
  for (const path of ["register", "login"]) {
    const response = await fetch(`${base}/api/auth/${path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    });
    assert.equal(response.status, 400, path);
  }
});
