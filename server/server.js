import env, { validateRequiredEnv } from "./config/env.js";
import connectDB from "./config/db.js";
import app from "./app.js";

validateRequiredEnv();

const startServer = async () => {
  await connectDB();

  app.listen(env.port, () => {
    console.log(`Server running on port ${env.port}`);
    console.log(`Environment: ${env.nodeEnv}`);
  });
};

startServer();
