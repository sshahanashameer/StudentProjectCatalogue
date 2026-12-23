import request from "supertest";
import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
  createAdminUser,
  mockCloudinary,
} from "./setup.js";
import cloudinary from "../config/cloudinary.js";
import app from "../app.js";
import User from "../models/User.js";
import Project from "../models/Project.js";

describe("Access Requests & Drafts API", () => {
  beforeAll(async () => {
    await connectTestDB();
    mockCloudinary(cloudinary);
  });

  afterEach(async () => {
    await clearTestDB();
  });

  afterAll(async () => {
    await disconnectTestDB();
  });

  async function setupStudentAndProject() {
    const reg = await request(app).post("/api/auth/register").send({
      name: "Student One",
      username: "student_one",
      email: "student1@example.com",
      password: "Password1!",
    });
    const project = await Project.create({
      title: "Autonomous Rover",
      slug: "autonomous-rover",
      category: "Robotics",
      course: "Electronics",
      level: "Advanced",
      description: "Autonomous mobile robot.",
      published: true,
      isActive: true,
    });
    return { studentToken: reg.body.data.token, project };
  }

  it("allows student to save draft, submit request, and blocks duplicate requests", async () => {
    const { studentToken, project } = await setupStudentAndProject();

    // Save draft
    const draftRes = await request(app)
      .post("/api/requests/drafts")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        projectId: project._id.toString(),
        reason: "Draft reason",
        intendedUse: "Academic study",
      });
    expect(draftRes.status).toBe(200);
    expect(draftRes.body.data.draft.status).toBe("Draft");

    // Submit request
    const submitRes = await request(app)
      .post("/api/requests")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        projectId: project._id.toString(),
        reason: "Final reason for access",
        intendedUse: "Academic study",
      });
    expect(submitRes.status).toBe(201);
    expect(submitRes.body.data.request.status).toBe("Pending");

    // Draft should be cleared after submission
    const draftsAfter = await request(app)
      .get("/api/requests/drafts")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(draftsAfter.body.data.drafts).toHaveLength(0);

    // Duplicate request blocked
    const dupRes = await request(app)
      .post("/api/requests")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({
        projectId: project._id.toString(),
        reason: "Duplicate attempt",
      });
    expect(dupRes.status).toBe(409);
  });

  it("prevents Student B from reading Student A's request", async () => {
    const { studentToken: tokenA, project } = await setupStudentAndProject();
    const regB = await request(app).post("/api/auth/register").send({
      name: "Student Two",
      username: "student_two",
      email: "student2@example.com",
      password: "Password1!",
    });
    const tokenB = regB.body.data.token;

    const created = await request(app)
      .post("/api/requests")
      .set("Authorization", `Bearer ${tokenA}`)
      .send({ projectId: project._id.toString(), reason: "Need access" });

    const res = await request(app)
      .get(`/api/requests/${created.body.data.request._id}`)
      .set("Authorization", `Bearer ${tokenB}`);

    expect(res.status).toBe(403);
  });

  it("allows Admin to reject with reason and blocks invalid transitions", async () => {
    const { studentToken, project } = await setupStudentAndProject();
    const { token: adminToken } = await createAdminUser(User);

    const created = await request(app)
      .post("/api/requests")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ projectId: project._id.toString(), reason: "Need access" });
    const reqId = created.body.data.request._id;

    // Reject without reason fails validation
    const noReasonRes = await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Rejected" });
    expect(noReasonRes.status).toBe(400);

    // Reject with reason succeeds
    const rejectRes = await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Rejected", adminReason: "Incomplete justification" });
    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.data.request.status).toBe("Rejected");

    // Re-approving a rejected request fails
    const reApprove = await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Approved" });
    expect(reApprove.status).toBe(400);
  });
});
