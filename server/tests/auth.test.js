import request from "supertest";
import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
  createAdminUser,
} from "./setup.js";
import app from "../app.js";
import User from "../models/User.js";

describe("Authentication & Authorization API", () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  const validStudent = {
    name: "Arjun Nair",
    username: "arjun_nair",
    email: "arjun@example.com",
    password: "Password1!",
  };

  it("registers a student with unique 6-digit studentId and ignores client-supplied role", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...validStudent, role: "Admin" });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.role).toBe("Student");
    expect(res.body.data.user.studentId).toMatch(/^\d{6}$/);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it("rejects duplicate email registration", async () => {
    await request(app).post("/api/auth/register").send(validStudent);

    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...validStudent, username: "arjun_2" });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it("rejects weak passwords on registration", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ ...validStudent, password: "weak" });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("logs in a registered student and returns safe profile + JWT", async () => {
    await request(app).post("/api/auth/register").send(validStudent);

    const res = await request(app).post("/api/auth/login").send({
      email: validStudent.email,
      password: validStudent.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe(validStudent.email);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  it("allows admin login using 6-digit admin code", async () => {
    await createAdminUser(User, { username: "654321", password: "AdminPass1!" });

    const res = await request(app).post("/api/auth/login").send({
      emailOrCode: "654321",
      password: "AdminPass1!",
    });

    expect(res.status).toBe(200);
    expect(res.body.data.user.role).toBe("Admin");
  });

  it("rejects wrong password with generic 401 error", async () => {
    await request(app).post("/api/auth/register").send(validStudent);

    const res = await request(app).post("/api/auth/login").send({
      email: validStudent.email,
      password: "WrongPassword1!",
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("revokes token on logout and rejects subsequent protected requests", async () => {
    const reg = await request(app).post("/api/auth/register").send(validStudent);
    const token = reg.body.data.token;

    const logoutRes = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${token}`);
    expect(logoutRes.status).toBe(200);

    const meRes = await request(app)
      .get("/api/users/me")
      .set("Authorization", `Bearer ${token}`);
    expect(meRes.status).toBe(401);
  });

  it("blocks students from accessing admin-only endpoints (403)", async () => {
    const reg = await request(app).post("/api/auth/register").send(validStudent);
    const token = reg.body.data.token;

    const res = await request(app)
      .get("/api/admin/stats")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
  });
});
