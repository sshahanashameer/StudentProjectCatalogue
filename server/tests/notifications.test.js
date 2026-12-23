import request from "supertest";
import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
  createAdminUser,
} from "./setup.js";
import app from "../app.js";
import User from "../models/User.js";
import Project from "../models/Project.js";

describe("Notifications API", () => {
  beforeAll(async () => {
    await connectTestDB();
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  it("creates notifications for admins on new request and for student on status update", async () => {
    const { token: adminToken } = await createAdminUser(User);
    const reg = await request(app).post("/api/auth/register").send({
      name: "Student Notif",
      username: "student_notif",
      email: "notif@example.com",
      password: "Password1!",
    });
    const studentToken = reg.body.data.token;

    const project = await Project.create({
      title: "Notif Project",
      slug: "notif-project",
      category: "Web Development",
      course: "Computer Science",
      level: "Beginner",
      description: "Notification test project.",
      published: true,
      isActive: true,
    });

    const reqRes = await request(app)
      .post("/api/requests")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ projectId: project._id.toString(), reason: "Testing notifications" });
    const reqId = reqRes.body.data.request._id;

    // Admin has 1 unread notification
    const adminNotifs = await request(app)
      .get("/api/notifications/mine")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(adminNotifs.status).toBe(200);
    expect(adminNotifs.body.data.unreadCount).toBe(1);

    // Approve request -> student receives notification
    await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Approved" });

    const studentNotifs = await request(app)
      .get("/api/notifications/mine")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(studentNotifs.status).toBe(200);
    expect(studentNotifs.body.data.unreadCount).toBe(1);

    const unreadRes = await request(app)
      .get("/api/notifications/unread-count")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(unreadRes.status).toBe(200);
    expect(unreadRes.body.data.unreadCount).toBe(1);

    const notifId = studentNotifs.body.data.notifications[0]._id;
    const markRes = await request(app)
      .patch(`/api/notifications/${notifId}/read`)
      .set("Authorization", `Bearer ${studentToken}`);
    expect(markRes.status).toBe(200);
    expect(markRes.body.data.notification.isRead).toBe(true);
  });
});
