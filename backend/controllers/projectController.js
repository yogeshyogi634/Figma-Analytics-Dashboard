const { prisma } = require("../config/database");
const { asyncHandler } = require("../middleware/errorHandler");
const { getPaginationMeta, getSkipValue } = require("../utils/helpers");

// Temporary in-memory storage for development when DB is unavailable
let tempStorage = {
  users: [],
  projects: [],
  nextId: 1
};

// Helper function to generate ID
const generateId = () => String(tempStorage.nextId++);

// @desc    Create new project
// @route   POST /api/projects
// @access  Public (No auth needed for development)
const createProject = asyncHandler(async (req, res) => {
  // Validate request body
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Request body is required and cannot be empty"
    });
  }

  const { name, description, figmaFileId, figmaUrl, settings } = req.body;

  // Validate required fields
  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Project name is required"
    });
  }

  try {
    // Create a default user if none exists
    let defaultUser = await prisma.user.findFirst();
    if (!defaultUser) {
      defaultUser = await prisma.user.create({
        data: {
          email: "default@example.com",
          name: "Default User",
          password: "placeholder",
        },
      });
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        figmaFileId,
        figmaUrl,
        settings,
        ownerId: defaultUser.id,
      },
    });

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: { project },
    });

  } catch (dbError) {
    console.warn('Database unavailable, using temporary storage:', dbError.message);
    
    // Fallback to temporary storage
    let defaultUser = tempStorage.users[0];
    if (!defaultUser) {
      defaultUser = {
        id: generateId(),
        email: "default@example.com",
        name: "Default User",
        createdAt: new Date(),
      };
      tempStorage.users.push(defaultUser);
    }

    const project = {
      id: generateId(),
      name,
      description: description || null,
      figmaFileId: figmaFileId || null,
      figmaUrl: figmaUrl || null,
      settings: settings || null,
      status: "ACTIVE",
      ownerId: defaultUser.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    tempStorage.projects.push(project);

    res.status(201).json({
      success: true,
      message: "Project created successfully (using temporary storage)",
      data: { project },
      warning: "Database connection failed, data stored temporarily"
    });
  }
});

// @desc    Get all projects
// @route   GET /api/projects
// @access  Public (No auth needed for development)
const getProjects = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, status } = req.query;

  try {
    // Build filters
    const where = {};

    if (search) {
      where.AND = {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      };
    }

    if (status) {
      where.status = status;
    }

    // Get total count
    const total = await prisma.project.count({ where });

    // Get projects
    const projects = await prisma.project.findMany({
      where,
      skip: getSkipValue(page, limit),
      take: parseInt(limit),
      orderBy: { createdAt: "desc" },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            analyses: true,
            components: true,
            frames: true,
            teamMembers: true,
          },
        },
      },
    });

    const pagination = getPaginationMeta(page, limit, total);

    res.json({
      success: true,
      data: {
        projects,
        pagination,
      },
    });

  } catch (dbError) {
    console.warn('Database unavailable, using temporary storage');
    
    // Fallback to temporary storage
    let filteredProjects = [...tempStorage.projects];
    
    // Apply search filter
    if (search) {
      filteredProjects = filteredProjects.filter(project => 
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        (project.description && project.description.toLowerCase().includes(search.toLowerCase()))
      );
    }

    // Apply status filter
    if (status) {
      filteredProjects = filteredProjects.filter(project => project.status === status);
    }

    // Sort by creation date (newest first)
    filteredProjects.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = filteredProjects.length;
    const skip = (page - 1) * limit;
    const paginatedProjects = filteredProjects.slice(skip, skip + parseInt(limit));

    // Add owner info
    const projectsWithOwner = paginatedProjects.map(project => ({
      ...project,
      owner: tempStorage.users.find(u => u.id === project.ownerId),
      _count: {
        analyses: 0,
        components: 0,
        frames: 0,
        teamMembers: 0,
      }
    }));

    res.json({
      success: true,
      data: {
        projects: projectsWithOwner,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / parseInt(limit)),
        },
      },
      warning: "Database connection failed, using temporary storage"
    });
  }
});

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
const getProject = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const project = await prisma.project.findFirst({
    where: {
      id,
      OR: [
        { ownerId: req.user.id },
        { teamMembers: { some: { userId: req.user.id } } },
      ],
    },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      teamMembers: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
        },
      },
      analyses: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: {
          id: true,
          overallUsage: true,
          createdAt: true,
          user: {
            select: {
              name: true,
            },
          },
        },
      },
      _count: {
        select: {
          analyses: true,
          components: true,
          frames: true,
          teamMembers: true,
        },
      },
    },
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found or access denied",
    });
  }

  res.json({
    success: true,
    data: { project },
  });
});

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, description, figmaFileId, figmaUrl, status, settings } =
    req.body;

  // Check if user owns the project or is admin
  const existingProject = await prisma.project.findFirst({
    where: {
      id,
      OR: [
        { ownerId: req.user.id },
        {
          teamMembers: {
            some: {
              userId: req.user.id,
              role: { in: ["OWNER", "EDITOR"] },
            },
          },
        },
      ],
    },
  });

  if (!existingProject) {
    return res.status(404).json({
      success: false,
      message: "Project not found or insufficient permissions",
    });
  }

  const updatedProject = await prisma.project.update({
    where: { id },
    data: {
      ...(name && { name }),
      ...(description !== undefined && { description }),
      ...(figmaFileId !== undefined && { figmaFileId }),
      ...(figmaUrl !== undefined && { figmaUrl }),
      ...(status && { status }),
      ...(settings !== undefined && { settings }),
    },
    include: {
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      _count: {
        select: {
          analyses: true,
          components: true,
          frames: true,
          teamMembers: true,
        },
      },
    },
  });

  res.json({
    success: true,
    message: "Project updated successfully",
    data: { project: updatedProject },
  });
});

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Check if user owns the project
  const project = await prisma.project.findFirst({
    where: {
      id,
      ownerId: req.user.id,
    },
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found or insufficient permissions",
    });
  }

  await prisma.project.delete({
    where: { id },
  });

  res.json({
    success: true,
    message: "Project deleted successfully",
  });
});

// @desc    Add team member to project
// @route   POST /api/projects/:id/members
// @access  Private
const addTeamMember = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { userId, role = "VIEWER" } = req.body;

  // Check if user owns the project or is admin
  const project = await prisma.project.findFirst({
    where: {
      id,
      OR: [
        { ownerId: req.user.id },
        {
          teamMembers: {
            some: {
              userId: req.user.id,
              role: { in: ["OWNER", "EDITOR"] },
            },
          },
        },
      ],
    },
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found or insufficient permissions",
    });
  }

  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: "User not found",
    });
  }

  // Check if user is already a team member
  const existingMember = await prisma.teamMember.findFirst({
    where: {
      projectId: id,
      userId,
    },
  });

  if (existingMember) {
    return res.status(400).json({
      success: false,
      message: "User is already a team member",
    });
  }

  const teamMember = await prisma.teamMember.create({
    data: {
      projectId: id,
      userId,
      role,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
        },
      },
    },
  });

  res.status(201).json({
    success: true,
    message: "Team member added successfully",
    data: { teamMember },
  });
});

// @desc    Update team member role
// @route   PUT /api/projects/:id/members/:userId
// @access  Private
const updateTeamMemberRole = asyncHandler(async (req, res) => {
  const { id, userId } = req.params;
  const { role } = req.body;

  // Check if user owns the project
  const project = await prisma.project.findFirst({
    where: {
      id,
      ownerId: req.user.id,
    },
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found or insufficient permissions",
    });
  }

  const updatedMember = await prisma.teamMember.update({
    where: {
      userId_projectId: {
        userId,
        projectId: id,
      },
    },
    data: { role },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          avatar: true,
        },
      },
    },
  });

  res.json({
    success: true,
    message: "Team member role updated successfully",
    data: { teamMember: updatedMember },
  });
});

// @desc    Remove team member from project
// @route   DELETE /api/projects/:id/members/:userId
// @access  Private
const removeTeamMember = asyncHandler(async (req, res) => {
  const { id, userId } = req.params;

  // Check if user owns the project
  const project = await prisma.project.findFirst({
    where: {
      id,
      ownerId: req.user.id,
    },
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found or insufficient permissions",
    });
  }

  await prisma.teamMember.delete({
    where: {
      userId_projectId: {
        userId,
        projectId: id,
      },
    },
  });

  res.json({
    success: true,
    message: "Team member removed successfully",
  });
});

// @desc    Get project statistics
// @route   GET /api/projects/:id/stats
// @access  Private
const getProjectStats = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const project = await prisma.project.findFirst({
    where: {
      id,
      OR: [
        { ownerId: req.user.id },
        { teamMembers: { some: { userId: req.user.id } } },
      ],
    },
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: "Project not found or access denied",
    });
  }

  // Get latest analysis
  const latestAnalysis = await prisma.analysis.findFirst({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
  });

  // Get analysis trends (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const analyses = await prisma.analysis.findMany({
    where: {
      projectId: id,
      createdAt: { gte: thirtyDaysAgo },
    },
    orderBy: { createdAt: "asc" },
  });

  // Get component and frame counts
  const [componentCount, frameCount, analysisCount] = await Promise.all([
    prisma.component.count({ where: { projectId: id } }),
    prisma.frame.count({ where: { projectId: id } }),
    prisma.analysis.count({ where: { projectId: id } }),
  ]);

  res.json({
    success: true,
    data: {
      project,
      latestAnalysis,
      trends: analyses.map((a) => ({
        date: a.createdAt,
        usage: a.overallUsage,
      })),
      counts: {
        components: componentCount,
        frames: frameCount,
        analyses: analysisCount,
      },
    },
  });
});

module.exports = {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addTeamMember,
  updateTeamMemberRole,
  removeTeamMember,
  getProjectStats,
};
