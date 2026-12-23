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

describe("Projects CRUD, Search, Filter & Upload API", () => {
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

  it("allows Admin to create, update, and soft-delete a project", async () => {
    const { token: adminToken } = await createAdminUser(User);

    const createRes = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("title", "Campus Connect")
      .field("category", "Web Development")
      .field("course", "Computer Science")
      .field("level", "Intermediate")
      .field("description", "A platform connecting students and clubs.")
      .field("techStack", "React, Node.js, MongoDB")
      .attach("images", Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), {
        filename: "cover.png",
        contentType: "image/png",
      })
      .attach("resources", Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]), {
        filename: "source.zip",
        contentType: "application/zip",
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.project.slug).toBe("campus-connect");
    expect(createRes.body.data.project.images).toHaveLength(1);

    const projectId = createRes.body.data.project._id;

    // Public GET should not expose private resources array
    const publicGet = await request(app).get(`/api/projects/${projectId}`);
    expect(publicGet.status).toBe(200);
    expect(publicGet.body.data.project.resources).toBeUndefined();

    // Update project
    const updateRes = await request(app)
      .patch(`/api/projects/${projectId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ level: "Advanced" });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.project.level).toBe("Advanced");

    // Soft-delete project
    const deleteRes = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(200);
    expect(deleteRes.body.data.project.isActive).toBe(false);

    const afterDelete = await request(app).get(`/api/projects/${projectId}`);
    expect(afterDelete.status).toBe(404);
  });

  it("rejects invalid file signature uploads", async () => {
    const { token: adminToken } = await createAdminUser(User);

    const res = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${adminToken}`)
      .field("title", "Fake File Project")
      .field("category", "Web Development")
      .field("course", "Computer Science")
      .field("level", "Beginner")
      .field("description", "Testing invalid file signature rejection.")
      .attach("images", Buffer.from("not-really-a-png"), {
        filename: "evil.png",
        contentType: "image/png",
      });

    expect(res.status).toBe(400);
  });

  it("supports search, filtering, and pagination", async () => {
    await Project.create([
      {
        title: "Smart Vision",
        slug: "smart-vision",
        category: "Artificial Intelligence",
        course: "Computer Science",
        level: "Advanced",
        techStack: ["Python", "OpenCV"],
        description: "Computer vision system",
        published: true,
        isActive: true,
      },
      {
        title: "Inventory Manager",
        slug: "inventory-manager",
        category: "Web Development",
        course: "Information Systems",
        level: "Beginner",
        techStack: ["React", "MongoDB"],
        description: "Manage stock levels",
        published: true,
        isActive: true,
      },
    ]);

    const res = await request(app).get("/api/projects?q=vision&level=Advanced");
    expect(res.status).toBe(200);
    expect(res.body.data.projects).toHaveLength(1);
    expect(res.body.data.projects[0].title).toBe("Smart Vision");
  });
});
