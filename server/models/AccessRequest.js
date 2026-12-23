import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true },
    url: { type: String, required: true },
    fileName: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: { type: Number, required: true },
  },
  { _id: false }
);

const accessRequestSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },

    reason: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    intendedUse: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    note: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },

    attachment: {
      type: attachmentSchema,
      default: null,
    },

    status: {
      type: String,
      enum: ["Draft", "Pending", "Approved", "Rejected", "Delivered"],
      default: "Pending",
      index: true,
    },

    adminReason: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

accessRequestSchema.index({ userId: 1, projectId: 1, status: 1 });

const AccessRequest = mongoose.model("AccessRequest", accessRequestSchema);

export default AccessRequest;
