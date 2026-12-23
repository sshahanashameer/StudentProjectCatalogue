import mongoose from "mongoose";
import Project from "../models/Project.js";
import ApiError from "../utils/ApiError.js";
import { generateUniqueSlug } from "../utils/slugify.js";
import {
  uploadPublicImage,
  uploadPrivateResource,
  deleteCloudinaryAsset,
} from "./cloudinaryService.js";

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseStringArray(input) {
  if (!input) return [];
  if (Array.isArray(input)) {
    return input.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // Fallback to newline/comma splitting
      }
    }
    return trimmed
      .split(/\r?\n|,/)
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

export async function listProjects({
  page = 1,
  limit = 12,
  q = "",
  course = "",
  category = "",
  technology = "",
  level = "",
  sort = "newest",
  includeUnpublished = false,
} = {}) {
  const filter = { isActive: true };
  if (!includeUnpublished) {
    filter.published = true;
  }

  if (course) {
    filter.course = new RegExp(`^${escapeRegex(course.trim())}$`, "i");
  }
  if (category) {
    filter.category = new RegExp(`^${escapeRegex(category.trim())}$`, "i");
  }
  if (level) {
    filter.level = level;
  }
  if (technology) {
    filter.techStack = new RegExp(escapeRegex(technology.trim()), "i");
  }
  if (q && q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), "i");
    filter.$or = [
      { title: regex },
      { description: regex },
      { keywords: regex },
      { techStack: regex },
      { category: regex },
      { course: regex },
    ];
  }

  const sortMap = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    rating: { rating: -1, reviewCount: -1 },
    title: { title: 1 },
  };

  const skip = (page - 1) * limit;
  const [projects, total] = await Promise.all([
    Project.find(filter)
      .sort(sortMap[sort] || sortMap.newest)
      .skip(skip)
      .limit(limit),
    Project.countDocuments(filter),
  ]);

  return {
    projects,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit) || 1,
    },
  };
}

export async function getProjectByIdOrSlug(
  idOrSlug,
  { includeResources = false, includeUnpublished = false } = {}
) {
  const query = mongoose.isValidObjectId(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: String(idOrSlug).trim().toLowerCase() };

  if (!includeUnpublished) {
    query.isActive = true;
    query.published = true;
  }

  let dbQuery = Project.findOne(query);
  if (includeResources) {
    dbQuery = dbQuery.select("+resources");
  }

  const project = await dbQuery;
  if (!project) {
    throw new ApiError(404, "Project not found.");
  }

  return project;
}

export async function createProject(payload, files = {}, adminId) {
  const slug = await generateUniqueSlug(payload.title, (candidate) =>
    Project.exists({ slug: candidate })
  );

  const imageFiles = [
    ...(files.images || []),
    ...(files.screenshots || []),
  ];
  const resourceFiles = [
    ...(files.resources || []),
    ...(files.projectFile || []),
  ];

  const uploadedImages = await Promise.all(
    imageFiles.map((file) => uploadPublicImage(file))
  );
  const uploadedResources = await Promise.all(
    resourceFiles.map((file) => uploadPrivateResource(file))
  );

  const techStack = parseStringArray(payload.techStack || payload.technologies);
  const objectives = parseStringArray(payload.objectives);
  const keyFeatures = parseStringArray(payload.keyFeatures);

  const project = await Project.create({
    title: payload.title,
    slug,
    category: payload.category,
    course: payload.course,
    level: payload.level,
    owner: payload.owner || "Student Project Team",
    contributors: payload.contributors || 1,
    description: payload.description,
    publicDescription: payload.publicDescription || payload.description,
    detailsDescription: payload.detailsDescription || payload.description,
    objectives,
    keyFeatures,
    techStack,
    keywords: payload.keywords || "",
    images: uploadedImages,
    resources: uploadedResources,
    published: payload.published !== undefined ? Boolean(payload.published) : true,
    createdBy: adminId,
  });

  return project;
}

export async function updateProject(idOrSlug, payload, files = {}) {
  const project = await getProjectByIdOrSlug(idOrSlug, {
    includeResources: true,
    includeUnpublished: true,
  });

  const updatableFields = [
    "title",
    "category",
    "course",
    "level",
    "owner",
    "contributors",
    "description",
    "publicDescription",
    "detailsDescription",
    "keywords",
    "published",
    "isActive",
  ];

  for (const field of updatableFields) {
    if (payload[field] !== undefined) {
      project[field] = payload[field];
    }
  }

  if (payload.title !== undefined && payload.title.trim()) {
    const baseSlug = await generateUniqueSlug(payload.title, async (candidate) => {
      const existing = await Project.exists({
        slug: candidate,
        _id: { $ne: project._id },
      });
      return Boolean(existing);
    });
    project.slug = baseSlug;
  }

  if (payload.techStack !== undefined || payload.technologies !== undefined) {
    project.techStack = parseStringArray(payload.techStack ?? payload.technologies);
  }
  if (payload.objectives !== undefined) {
    project.objectives = parseStringArray(payload.objectives);
  }
  if (payload.keyFeatures !== undefined) {
    project.keyFeatures = parseStringArray(payload.keyFeatures);
  }

  const imageFiles = [
    ...(files.images || []),
    ...(files.screenshots || []),
  ];
  const resourceFiles = [
    ...(files.resources || []),
    ...(files.projectFile || []),
  ];

  if (imageFiles.length > 0) {
    const uploadedImages = await Promise.all(
      imageFiles.map((file) => uploadPublicImage(file))
    );
    project.images.push(...uploadedImages);
  }

  if (resourceFiles.length > 0) {
    const uploadedResources = await Promise.all(
      resourceFiles.map((file) => uploadPrivateResource(file))
    );
    project.resources.push(...uploadedResources);
  }

  await project.save();
  return project;
}

export async function deactivateProject(idOrSlug) {
  const project = await getProjectByIdOrSlug(idOrSlug, {
    includeResources: true,
    includeUnpublished: true,
  });

  project.isActive = false;
  project.published = false;
  await project.save();

  return project;
}

export async function removeProjectAsset(idOrSlug, assetId, assetType = "image") {
  const project = await getProjectByIdOrSlug(idOrSlug, {
    includeResources: true,
    includeUnpublished: true,
  });

  if (assetType === "resource") {
    const asset = project.resources.id(assetId);
    if (!asset) throw new ApiError(404, "Resource not found.");
    await deleteCloudinaryAsset(asset.publicId, asset.resourceType || "raw");
    asset.deleteOne();
  } else {
    const asset = project.images.id(assetId);
    if (!asset) throw new ApiError(404, "Image not found.");
    await deleteCloudinaryAsset(asset.publicId, "image");
    asset.deleteOne();
  }

  await project.save();
  return project;
}
