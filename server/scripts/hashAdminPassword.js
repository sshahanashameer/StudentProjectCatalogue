// ==========================================
// 1. IMPORTS
// ==========================================
import readline from "node:readline";
import bcrypt from "bcrypt";

// ==========================================
// 2. CONFIGURATION
// ==========================================
const BCRYPT_SALT_ROUNDS = 12;

// ==========================================
// 3. VALIDATION
// ==========================================
function validateAdminPassword(password) {
  if (typeof password !== "string" || password.length < 8 || password.length > 128) {
    return "Password must be between 8 and 128 characters long.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must contain at least one digit.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "Password must contain at least one special character.";
  }
  return null;
}

// ==========================================
// 4. SECURE INPUT HELPER
// ==========================================
function createPrompter() {
  if (process.stdin.isTTY) {
    return {
      ask(promptText) {
        return new Promise((resolve) => {
          const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
            terminal: true,
          });
          const originalWrite = rl._writeToOutput;
          let muted = false;
          rl._writeToOutput = function writeToOutput(stringToWrite) {
            if (!muted) {
              originalWrite.call(rl, stringToWrite);
            }
          };
          process.stdout.write(promptText);
          muted = true;
          rl.question("", (answer) => {
            muted = false;
            process.stdout.write("\n");
            rl.close();
            resolve(answer);
          });
        });
      },
      close() {},
    };
  }

  const lines = [];
  let lineIndex = 0;
  let loaded = false;

  return {
    async ask(promptText) {
      if (!loaded) {
        const chunks = [];
        for await (const chunk of process.stdin) {
          chunks.push(chunk);
        }
        const raw = Buffer.concat(chunks).toString("utf8");
        lines.push(...raw.split(/\r?\n/));
        loaded = true;
      }
      process.stdout.write(promptText);
      const val = lines[lineIndex] ?? "";
      lineIndex += 1;
      return val;
    },
    close() {},
  };
}

// ==========================================
// 5. MAIN EXECUTION
// ==========================================
async function main() {
  const prompter = createPrompter();
  try {
    const password = await prompter.ask("Enter Admin password: ");
    const validationError = validateAdminPassword(password);

    if (validationError) {
      console.error(`Validation error: ${validationError}`);
      process.exitCode = 1;
      return;
    }

    const confirmPassword = await prompter.ask("Confirm Admin password: ");
    if (password !== confirmPassword) {
      console.error("Validation error: Passwords do not match.");
      process.exitCode = 1;
      return;
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

    const sampleAdminDocument = {
      name: "System Administrator",
      username: "100001",
      email: "admin@safedrive360.local",
      passwordHash,
      role: "Admin",
      isActive: true,
      settings: {
        allowAccessRequests: true,
        showPublishedProjects: true,
        notifyNewRequests: true,
        notifyRequestUpdates: true,
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    console.log("\nGenerated bcrypt hash:");
    console.log(passwordHash);
    console.log("\nMongoDB Atlas document template (insert into StudentProjectCatalogue.users):");
    console.log(JSON.stringify(sampleAdminDocument, null, 2));
  } catch (error) {
    console.error("Failed to generate Admin password hash:", error.message);
    process.exitCode = 1;
  }
}

main();
