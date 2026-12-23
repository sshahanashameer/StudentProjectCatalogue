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

describe("Downloads & Reviews API", () => {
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

  it("blocks download/review before approval, then allows download & review after approval", async () => {
    const { token: adminToken } = await createAdminUser(User);
    const reg = await request(app).post("/api/auth/register").send({
      name: "Student Reviewer",
      username: "reviewer_1",
      email: "reviewer@example.com",
      password: "Password1!",
    });
    const studentToken = reg.body.data.token;

    const project = await Project.create({
      title: "MedAssist",
      slug: "medassist",
      category: "IoT",
      course: "Computer Science",
      level: "Intermediate",
      description: "IoT medical assistant.",
      published: true,
      isActive: true,
      resources: [
        {
          publicId: "mock/resources/medassist.zip",
          resourceType: "raw",
          fileName: "medassist.zip",
          fileType: "ZIP",
          sizeBytes: 1024,
        },
      ],
    });

    const reqRes = await request(app)
      .post("/api/requests")
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ projectId: project._id.toString(), reason: "Study architecture" });
    const reqId = reqRes.body.data.request._id;

    // Download before approval -> 403
    const earlyDownload = await request(app)
      .post(`/api/projects/${project._id}/download`)
      .set("Authorization", `Bearer ${studentToken}`);
    expect(earlyDownload.status).toBe(403);

    // Review before download -> 403
    const earlyReview = await request(app)
      .post(`/api/projects/${project._id}/reviews`)
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ rating: 5, comment: "Great project!" });
    expect(earlyReview.status).toBe(403);

    // Admin approves
    await request(app)
      .patch(`/api/requests/${reqId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Approved" });

    // Student downloads -> 200 + signed URL + Delivered status
    const downloadRes = await request(app)
      .post(`/api/projects/${project._id}/download`)
      .set("Authorization", `Bearer ${studentToken}`);
    expect(downloadRes.status).toBe(200);
    expect(downloadRes.body.data.downloadUrl).toContain("expires=300");

    const historyRes = await request(app)
      .get("/api/downloads/mine")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.data.downloads).toHaveLength(1);

    // Student submits review -> 201 + updates project rating
    const reviewRes = await request(app)
      .post(`/api/projects/${project._id}/reviews`)
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ rating: 4, comment: "Well documented codebase." });
    expect(reviewRes.status).toBe(201);
    expect(reviewRes.body.data.projectRating.rating).toBe(4);

    // Duplicate review -> 409
    const dupReview = await request(app)
      .post(`/api/projects/${project._id}/reviews`)
      .set("Authorization", `Bearer ${studentToken}`)
      .send({ rating: 5, comment: "Trying again" });
    expect(dupReview.status).toBe(409);
  });
});
