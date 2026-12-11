
export const studentRequests = [
  {
    id: "campus-connect",
    projectId: "campus-connect",
    projectName: "Campus Connect",
    category: "Web Development",
    requestDate: "28 Nov 2026",
    lastUpdated: "28 Nov 2026",
    status: "Pending",
    student: "Arjun Nair",
    email: "arjun@example.com",
    reason:
      "I would like to explore the architecture and learn from the implementation of this project.",
  },
  {
    id: "smart-vision",
    projectId: "smart-vision",
    projectName: "Smart Vision",
    category: "Artificial Intelligence",
    requestDate: "25 Nov 2026",
    lastUpdated: "26 Nov 2026",
    status: "Approved",
    student: "Arjun Nair",
    email: "arjun@example.com",
    reason:
      "I am interested in understanding computer vision and image processing.",
  },
  {
    id: "autonomous-rover",
    projectId: "autonomous-rover",
    projectName: "Autonomous Rover",
    category: "Robotics",
    requestDate: "20 Nov 2026",
    lastUpdated: "22 Nov 2026",
    status: "Rejected",
    student: "Arjun Nair",
    email: "arjun@example.com",
    reason:
      "I would like to learn about autonomous navigation and robotics.",
  },
];

export const requestStatistics = [
  { label: "Total Requests", value: "07" },
  { label: "Pending", value: "02" },
  { label: "Approved", value: "04" },
  { label: "Rejected", value: "01" },
];

export const accessibleProjects = [
  {
    projectId: "campus-connect",
    lastOpened: "28 Nov 2026",
    resources: [
      {
        id: "campus-documentation",
        name: "Project Documentation.pdf",
        fileName: "Project Documentation",
        type: "PDF",
        size: "2.4 MB",
      },
      {
        id: "campus-source",
        name: "Source Files.zip",
        fileName: "Source Files",
        type: "ZIP",
        size: "18.2 MB",
      },
      {
        id: "campus-guide",
        name: "Setup Guide.pdf",
        fileName: "Setup Guide",
        type: "PDF",
        size: "840 KB",
      },
    ],
  },
  {
    projectId: "smart-vision",
    lastOpened: "25 Nov 2026",
    resources: [
      {
        id: "vision-source",
        name: "Source Code.zip",
        fileName: "Source Code",
        type: "ZIP",
        size: "12.5 MB",
      },
    ],
  },
  {
    projectId: "medical-assistant",
    lastOpened: "21 Nov 2026",
    resources: [
      {
        id: "medical-guide",
        name: "Setup Guide.pdf",
        fileName: "Setup Guide",
        type: "PDF",
        size: "840 KB",
      },
    ],
  },
];

export const downloadHistory = [
  {
    id: "download-1",
    projectId: "campus-connect",
    projectName: "Campus Connect",
    fileName: "Project Documentation",
    fileType: "PDF",
    date: "28 Nov 2026",
    category: "Web Development",
  },
  {
    id: "download-2",
    projectId: "smart-vision",
    projectName: "Smart Vision",
    fileName: "Source Code",
    fileType: "ZIP",
    date: "26 Nov 2026",
    category: "Artificial Intelligence",
  },
  {
    id: "download-3",
    projectId: "medical-assistant",
    projectName: "Medical Assistant",
    fileName: "Setup Guide",
    fileType: "PDF",
    date: "21 Nov 2026",
    category: "Internet of Things",
  },
];
