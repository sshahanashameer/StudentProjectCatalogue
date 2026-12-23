import mongoose from "mongoose";

const adminSettingsSchema = new mongoose.Schema(
  {
    allowAccessRequests: { type: Boolean, default: true },
    showPublishedProjects: { type: Boolean, default: true },
    notifyNewRequests: { type: Boolean, default: true },
    notifyRequestUpdates: { type: Boolean, default: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: 3,
      maxlength: 30,
      validate: {
        validator: function (value) {
          if (this.role === "Admin") {
            return /^\d{6}$/.test(value);
          }

          return /^[a-zA-Z0-9_]+$/.test(value);
        },
        message: "Invalid username format for this account type.",
      },
    },

    studentId: {
      type: String,
      unique: true,
      sparse: true,
      match: [/^\d{6}$/, "Student ID must be a 6-digit number"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },

    passwordHash: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },

    role: {
      type: String,
      enum: ["Student", "Admin"],
      default: "Student",
      required: true,
    },

    course: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },

    department: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "",
    },

    yearOfStudy: {
      type: String,
      trim: true,
      maxlength: 40,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    settings: {
      type: adminSettingsSchema,
      default: () => ({}),
    },

    resetPasswordTokenHash: {
      type: String,
      select: false,
    },

    resetPasswordExpiresAt: {
      type: Date,
      select: false,
    },
  },
  {
    collection: "users",
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.resetPasswordTokenHash;
        delete ret.resetPasswordExpiresAt;
        delete ret.__v;
        return ret;
      },
    },
  }
);

const User = mongoose.model("User", userSchema);

export default User;
