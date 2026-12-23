import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { jest } from "@jest/globals";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-key-for-safedrive360";
process.env.JWT_EXPIRES_IN = "1h";
process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
process.env.CLOUDINARY_API_KEY = "test-key";
process.env.CLOUDINARY_API_SECRET = "test-secret";

let mongoServer;

export async function connectTestDB() {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}

export async function clearTestDB() {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

export async function disconnectTestDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}

export async function createAdminUser(User, overrides = {}) {
  const passwordHash = await bcrypt.hash(overrides.password || "AdminPass1!", 10);
  const admin = await User.create({
    name: overrides.name || "System Admin",
    username: overrides.username || "123456",
    email: overrides.email || "admin@safedrive360.test",
    passwordHash,
    role: "Admin",
  });
  const token = jwt.sign(
    { sub: admin._id.toString(), role: "Admin" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );
  return { admin, token };
}

export function mockCloudinary(cloudinary) {
  jest.spyOn(cloudinary.uploader, "upload_stream").mockImplementation((options, cb) => {
    const publicId = `mock/${options.folder || "uploads"}/${Date.now()}`;
    process.nextTick(() => {
      cb(null, {
        public_id: publicId,
        secure_url: `https://res.cloudinary.com/test-cloud/${options.resource_type || "image"}/upload/${publicId}`,
        resource_type: options.resource_type || "image",
      });
    });
    return {
      end: () => {},
    };
  });

  jest.spyOn(cloudinary.uploader, "destroy").mockResolvedValue({ result: "ok" });
  jest.spyOn(cloudinary, "url").mockImplementation((publicId) => {
    return `https://res.cloudinary.com/test-cloud/raw/authenticated/s--signed--/${publicId}?expires=300`;
  });
}
