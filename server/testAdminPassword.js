import "./config/env.js";
import readline from "node:readline";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./models/User.js";
import connectDB from "./config/db.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function main() {
  try {
    await connectDB();
    console.log("Connected database:", mongoose.connection.name);
console.log("Users collection count:", await User.countDocuments());
    const user = await User.findOne({
      username: "100001",
    }).select("+passwordHash");

    if (!user) {
      console.log("FAIL: Admin account not found.");
      return;
    }

    console.log("Admin account found.");
    console.log("Role:", user.role);
    console.log("Active:", user.isActive);

    rl.question("Enter your actual Admin password: ", async (password) => {
      try {
        const matches = await bcrypt.compare(password, user.passwordHash);

        console.log(
          matches
            ? "PASS: Password matches the stored hash."
            : "FAIL: Password does not match the stored hash."
        );
      } finally {
        rl.close();
        await mongoose.disconnect();
      }
    });
  } catch (error) {
    console.error("Test failed:", error.message);
    rl.close();
    await mongoose.disconnect();
  }
}

main();