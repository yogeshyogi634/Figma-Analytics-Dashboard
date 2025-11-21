const { prisma } = require("../config/database");
const { asyncHandler } = require("../middleware/errorHandler");

// Temporary in-memory storage for development when DB is unavailable
let tempStorage = {
  users: [],
  projects: [],
  analyses: [],
  nextId: 1
};

// Helper function to generate ID
const generateId = () => String(tempStorage.nextId++);

// @desc    Create new analysis
// @route   POST /api/analytics
// @access  Public (No auth needed)
const createAnalysis = asyncHandler(async (req, res) => {
  // Validate request body
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      message: "Request body is required and cannot be empty"
    });
  }

  const {
    projectName = "Default Project",
    figmaFileId,
    overallUsage,
    totalNodes,
    componentInstances,
    masterComponents,
    textNodes,
    frameNodes,
    analysisData,
    metadata,
  } = req.body;

  try {
    // Try to use Prisma first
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

    let project;
    if (figmaFileId) {
      project = await prisma.project.findUnique({
        where: { figmaFileId },
      });
    }

    if (!project) {
      project = await prisma.project.create({
        data: {
          name: projectName,
          description: `Auto-created project for analysis`,
          figmaFileId,
          ownerId: defaultUser.id,
        },
      });
    }

    const analysis = await prisma.analysis.create({
      data: {
        projectId: project.id,
        userId: defaultUser.id,
        overallUsage: parseFloat(overallUsage) || 0,
        totalNodes: parseInt(totalNodes) || 0,
        componentInstances: parseInt(componentInstances) || 0,
        masterComponents: parseInt(masterComponents) || 0,
        textNodes: parseInt(textNodes) || 0,
        frameNodes: parseInt(frameNodes) || 0,
        analysisData,
        metadata,
      },
    });

    res.status(201).json({
      success: true,
      message: "Analysis created successfully",
      data: { analysis, project },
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

    let project = tempStorage.projects.find(p => p.figmaFileId === figmaFileId);
    if (!project) {
      project = {
        id: generateId(),
        name: projectName,
        description: `Auto-created project for analysis`,
        figmaFileId,
        ownerId: defaultUser.id,
        createdAt: new Date(),
      };
      tempStorage.projects.push(project);
    }

    const analysis = {
      id: generateId(),
      projectId: project.id,
      userId: defaultUser.id,
      overallUsage: parseFloat(overallUsage) || 0,
      totalNodes: parseInt(totalNodes) || 0,
      componentInstances: parseInt(componentInstances) || 0,
      masterComponents: parseInt(masterComponents) || 0,
      textNodes: parseInt(textNodes) || 0,
      frameNodes: parseInt(frameNodes) || 0,
      analysisData,
      metadata,
      createdAt: new Date(),
    };
    tempStorage.analyses.push(analysis);

    res.status(201).json({
      success: true,
      message: "Analysis created successfully (using temporary storage)",
      data: { analysis, project },
      warning: "Database connection failed, data stored temporarily"
    });
  }
});

// @desc    Get all analyses
// @route   GET /api/analytics
// @access  Public (No auth needed)
const getAnalyses = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, projectId, startDate, endDate } = req.query;

  try {
    const skip = (page - 1) * limit;

    const where = {};
    if (projectId) where.projectId = projectId;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const [analyses, total] = await Promise.all([
      prisma.analysis.findMany({
        where,
        skip: parseInt(skip),
        take: parseInt(limit),
        orderBy: { createdAt: "desc" },
        include: {
          project: {
            select: { id: true, name: true },
          },
        },
      }),
      prisma.analysis.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        analyses,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });

  } catch (dbError) {
    console.warn('Database unavailable, using temporary storage');
    
    // Fallback to temporary storage
    let filteredAnalyses = [...tempStorage.analyses];
    
    // Apply filters
    if (projectId) {
      filteredAnalyses = filteredAnalyses.filter(a => a.projectId === projectId);
    }
    if (startDate) {
      filteredAnalyses = filteredAnalyses.filter(a => new Date(a.createdAt) >= new Date(startDate));
    }
    if (endDate) {
      filteredAnalyses = filteredAnalyses.filter(a => new Date(a.createdAt) <= new Date(endDate));
    }

    // Sort by creation date (newest first)
    filteredAnalyses.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const total = filteredAnalyses.length;
    const skip = (page - 1) * limit;
    const paginatedAnalyses = filteredAnalyses.slice(skip, skip + parseInt(limit));

    // Add project info
    const analysesWithProjects = paginatedAnalyses.map(analysis => ({
      ...analysis,
      project: tempStorage.projects.find(p => p.id === analysis.projectId)
    }));

    res.json({
      success: true,
      data: {
        analyses: analysesWithProjects,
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

// @desc    Get single analysis
// @route   GET /api/analytics/:id
// @access  Public (No auth needed)
const getAnalysis = asyncHandler(async (req, res) => {
  const analysis = await prisma.analysis.findUnique({
    where: { id: req.params.id },
    include: {
      project: {
        select: { id: true, name: true, description: true },
      },
    },
  });

  if (!analysis) {
    return res.status(404).json({
      success: false,
      message: "Analysis not found",
    });
  }

  res.json({
    success: true,
    data: { analysis },
  });
});

// @desc    Delete analysis
// @route   DELETE /api/analytics/:id
// @access  Public (No auth needed)
const deleteAnalysis = asyncHandler(async (req, res) => {
  const analysis = await prisma.analysis.findUnique({
    where: { id: req.params.id },
  });

  if (!analysis) {
    return res.status(404).json({
      success: false,
      message: "Analysis not found",
    });
  }

  await prisma.analysis.delete({
    where: { id: req.params.id },
  });

  res.json({
    success: true,
    message: "Analysis deleted successfully",
  });
});

// @desc    Get dashboard data
// @route   GET /api/analytics/dashboard
// @access  Public (No auth needed)
const getDashboard = asyncHandler(async (req, res) => {
  const { projectId, timeRange = "30d" } = req.query;

  // Calculate date range
  const now = new Date();
  const daysBack = timeRange === "7d" ? 7 : timeRange === "90d" ? 90 : 30;
  const startDate = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);

  const where = {
    createdAt: { gte: startDate },
  };
  if (projectId) where.projectId = projectId;

  // Get analyses
  const analyses = await prisma.analysis.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      project: {
        select: { id: true, name: true },
      },
    },
  });

  // Calculate summary
  const totalAnalyses = analyses.length;
  const avgUsage =
    totalAnalyses > 0
      ? analyses.reduce((sum, a) => sum + a.overallUsage, 0) / totalAnalyses
      : 0;

  res.json({
    success: true,
    data: {
      summary: {
        totalAnalyses,
        avgUsage: Math.round(avgUsage * 100) / 100,
        timeRange,
      },
      analyses: analyses.slice(0, 10), // Latest 10
      componentTrends: {},
      projectStats: [],
    },
  });
});

// @desc    Compare projects
// @route   GET /api/analytics/compare
// @access  Public (No auth needed)
const compareProjects = asyncHandler(async (req, res) => {
  const { projectIds } = req.query;

  if (!projectIds || !Array.isArray(projectIds)) {
    return res.status(400).json({
      success: false,
      message: "Project IDs array is required",
    });
  }

  const comparisons = await Promise.all(
    projectIds.map(async (projectId) => {
      const analyses = await prisma.analysis.findMany({
        where: { projectId },
        orderBy: { createdAt: "desc" },
        take: 5,
      });

      const avgUsage =
        analyses.length > 0
          ? analyses.reduce((sum, a) => sum + a.overallUsage, 0) /
            analyses.length
          : 0;

      return {
        projectId,
        avgUsage: Math.round(avgUsage * 100) / 100,
        analysisCount: analyses.length,
        latestAnalysis: analyses[0] || null,
      };
    })
  );

  res.json({
    success: true,
    data: { comparisons },
  });
});

// @desc    Export analytics data
// @route   GET /api/analytics/export
// @access  Public (No auth needed)
const exportAnalytics = asyncHandler(async (req, res) => {
  const { projectId, format = "json", startDate, endDate } = req.query;

  const where = {};
  if (projectId) where.projectId = projectId;
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = new Date(endDate);
  }

  const analyses = await prisma.analysis.findMany({
    where,
    include: {
      project: {
        select: { id: true, name: true, description: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  if (format === "csv") {
    // Simple CSV export
    const csvHeaders = "ID,Project,Usage,Nodes,Components,Created\n";
    const csvData = analyses
      .map(
        (a) =>
          `${a.id},${a.project?.name || "N/A"},${a.overallUsage},${
            a.totalNodes
          },${a.componentInstances},${a.createdAt}`
      )
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="analytics.csv"'
    );
    res.send(csvHeaders + csvData);
  } else {
    res.json({
      success: true,
      data: { analyses },
    });
  }
});

module.exports = {
  createAnalysis,
  getAnalyses,
  getAnalysis,
  deleteAnalysis,
  getDashboard,
  compareProjects,
  exportAnalytics,
};
