import request from "supertest";
import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
  createAdminUser,
} from "./setup.js";
import app from "../app.js";
import User from "../models/User.js";

describe("Admin Dashboard, User Management & Settings API", () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  it("returns admin stats, student list, and protects last admin account", async () => {
    const { admin, token: adminToken } = await createAdminUser(User);
    const reg = await request(app).post("/api/auth/register").send({
      name: "Student User",
      username: "student_user",
      email: "studentuser@example.com",
      password: "Password1!",
    });
    const studentId = reg.body.data.user._id;

    const statsRes = await request(app)
      .get("/api/admin/stats")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.students.total).toBe(1);

    const usersRes = await request(app)
      .get("/api/admin/users?role=Student")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(usersRes.status).toBe(200);
    expect(usersRes.body.data.users).toHaveLength(1);

    const detailsRes = await request(app)
      .get(`/api/admin/users/${studentId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(detailsRes.status).toBe(200);
    expect(detailsRes.body.data.user.email).toBe("studentuser@example.com");

    // Protect last admin from demotion
    const demoteRes = await request(app)
      .patch(`/api/admin/users/${admin._id}/role`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ role: "Student" });
    expect(demoteRes.status).toBe(400);

    // Update admin settings
    const settingsRes = await request(app)
      .patch("/api/admin/settings")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ allowAccessRequests: false });
    expect(settingsRes.status).toBe(200);
    expect(settingsRes.body.data.settings.allowAccessRequests).toBe(false);

    // Deactivate & reactivate student account
    const deactivateRes = await request(app)
      .patch(`/api/admin/users/${studentId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isActive: false });
    expect(deactivateRes.status).toBe(200);
    expect(deactivateRes.body.data.user.isActive).toBe(false);

    const reactivateRes = await request(app)
      .patch(`/api/admin/users/${studentId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ isActive: true });
    expect(reactivateRes.status).toBe(200);
    expect(reactivateRes.body.data.user.isActive).toBe(true);

    // Test SMTP endpoint without exposing credentials
    const smtpRes = await request(app)
      .post("/api/admin/settings/test-smtp")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(smtpRes.status).toBe(200);
    expect(smtpRes.body.data).toHaveProperty("configured");

    // Test public contact endpoint
    const contactRes = await request(app)
      .post("/api/contact")
      .send({
        name: "Test Visitor",
        email: "visitor@example.com",
        subject: "Catalogue Inquiry",
        message: "Hello SafeDrive360 team, I have a question about a project.",
      });
    expect(contactRes.status).toBe(200);
    expect(contactRes.body.success).toBe(true);
  });
});
