import mongoose from "mongoose";

const projectImageSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true },
    url: { type: String, required: true },
    fileName: { type: String, default: "" },
  },
  { _id: true }
);

const projectResourceSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true },
    resourceType: { type: String, default: "raw" },
    fileName: { type: String, required: true },
    fileType: { type: String, required: true },
    sizeBytes: { type: Number, default: 0 },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      minlength: 2,
      maxlength: 150,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      maxlength: 100,
    },

    course: {
      type: String,
      required: [true, "Course is required"],
      trim: true,
      maxlength: 120,
    },

    level: {
      type: String,
      required: [true, "Difficulty level is required"],
      enum: ["Beginner", "Intermediate", "Advanced"],
    },

    owner: {
      type: String,
      trim: true,
      maxlength: 120,
      default: "Student Project Team",
    },

    contributors: {
      type: Number,
      min: 1,
      default: 1,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: 1000,
    },

    publicDescription: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    detailsDescription: {
      type: String,
      trim: true,
      maxlength: 4000,
      default: "",
    },

    objectives: {
      type: [String],
      default: [],
    },

    keyFeatures: {
      type: [String],
      default: [],
    },

    techStack: {
      type: [String],
      default: [],
    },

    keywords: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    images: {
      type: [projectImageSchema],
      default: [],
    },

    resources: {
      type: [projectResourceSchema],
      default: [],
      select: false,
    },

    rating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },

    reviewCount: {
      type: Number,
      min: 0,
      default: 0,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    published: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        ret.technologies = ret.techStack;
        delete ret.__v;
        return ret;
      },
    },
  }
);

projectSchema.index({ isActive: 1, published: 1, course: 1, level: 1 });
projectSchema.index({ title: "text", description: "text", keywords: "text", techStack: "text" });

const Project = mongoose.model("Project", projectSchema);

export default Project;
