const { prisma } = require("../config/database");
const { asyncHandler } = require("../middleware/errorHandler");
const {
  getPaginationMeta,
  getSkipValue,
  calculatePercentage,
  calculateTrend,
} = require("../utils/helpers");

// @desc    Create new analysis
// @route   POST /api/analytics
// @access  Private
const createAnalysis = asyncHandler(async (req, res) => {
  const {
    projectId,
    overallUsage,
    totalNodes,
    componentInstances,
    masterComponents,
    textNodes,
    frameNodes,
    analysisData,
    metadata,
  } = req.body;

  // Create analysis (no auth needed)
  const analysis = await prisma.analysis.create({
    data: {
      projectId,
      overallUsage,
      totalNodes,
      componentInstances,
      masterComponents,
      textNodes,
      frameNodes,
      analysisData,
      metadata,
    },
    include: {
      project: {
        select: {
          name: true,
          description: true,
        },
      },
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  res.status(201).json({
    success: true,
    message: "Analysis created successfully",
    data: { analysis },
  });
});

// @desc    Get all analyses with filtering and pagination
// @route   GET /api/analytics
// @access  Private
const getAnalyses = asyncHandler(async (req, res) => {
  const {
    page,
    limit,
    projectId,
    startDate,
    endDate,
    sortBy = "createdAt",
    sortOrder = "desc",
  } = req.query;

  // Build filters
  const where = {
    OR: [
      { project: { ownerId: req.user.id } },
      { project: { teamMembers: { some: { userId: req.user.id } } } },
    ],
  };

  if (projectId) {
    where.projectId = projectId;
  }

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = new Date(startDate);
    if (endDate) where.createdAt.lte = new Date(endDate);
  }

  // Get total count
  const total = await prisma.analysis.count({ where });

  // Get analyses
  const analyses = await prisma.analysis.findMany({
    where,
    skip: getSkipValue(page, limit),
    take: limit,
    orderBy: { [sortBy]: sortOrder },
    include: {
      project: {
        select: {
          name: true,
          description: true,
        },
      },
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  // Calculate pagination metadata
  const pagination = getPaginationMeta(page, limit, total);

  res.json({
    success: true,
    data: {
      analyses,
      pagination,
    },
  });
});

// @desc    Get single analysis
// @route   GET /api/analytics/:id
// @access  Private
const getAnalysis = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const analysis = await prisma.analysis.findFirst({
    where: {
      id,
      OR: [
        { project: { ownerId: req.user.id } },
        { project: { teamMembers: { some: { userId: req.user.id } } } },
      ],
    },
    include: {
      project: {
        select: {
          name: true,
          description: true,
          figmaUrl: true,
        },
      },
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
  });

  if (!analysis) {
    return res.status(404).json({
      success: false,
      message: "Analysis not found or access denied",
    });
  }

  res.json({
    success: true,
    data: { analysis },
  });
});

// @desc    Delete analysis
// @route   DELETE /api/analytics/:id
// @access  Private
const deleteAnalysis = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const analysis = await prisma.analysis.findFirst({
    where: {
      id,
      OR: [{ userId: req.user.id }, { project: { ownerId: req.user.id } }],
    },
  });

  if (!analysis) {
    return res.status(404).json({
      success: false,
      message: "Analysis not found or access denied",
    });
  }

  await prisma.analysis.delete({
    where: { id },
  });

  res.json({
    success: true,
    message: "Analysis deleted successfully",
  });
});

// @desc    Get analytics dashboard data
// @route   GET /api/analytics/dashboard
// @access  Private
const getDashboard = asyncHandler(async (req, res) => {
  const { projectId, timeRange = "30d" } = req.query;

  // Calculate date range
  let startDate = new Date();
  switch (timeRange) {
    case "7d":
      startDate.setDate(startDate.getDate() - 7);
      break;
    case "30d":
      startDate.setDate(startDate.getDate() - 30);
      break;
    case "90d":
      startDate.setDate(startDate.getDate() - 90);
      break;
    default:
      startDate.setDate(startDate.getDate() - 30);
  }

  // Build base filter
  const baseWhere = {
    createdAt: { gte: startDate },
    OR: [
      { project: { ownerId: req.user.id } },
      { project: { teamMembers: { some: { userId: req.user.id } } } },
    ],
  };

  if (projectId) {
    baseWhere.projectId = projectId;
  }

  // Get recent analyses
  const analyses = await prisma.analysis.findMany({
    where: baseWhere,
    orderBy: { createdAt: "desc" },
    include: {
      project: {
        select: {
          name: true,
        },
      },
    },
  });

  // Calculate overall stats
  const totalAnalyses = analyses.length;
  const avgUsage =
    totalAnalyses > 0
      ? analyses.reduce((sum, a) => sum + a.overallUsage, 0) / totalAnalyses
      : 0;

  // Get trend data (last 7 days vs previous 7 days)
  const last7Days = new Date();
  last7Days.setDate(last7Days.getDate() - 7);

  const prev7Days = new Date();
  prev7Days.setDate(prev7Days.getDate() - 14);

  const recentAnalyses = await prisma.analysis.findMany({
    where: {
      ...baseWhere,
      createdAt: { gte: last7Days },
    },
  });

  const previousAnalyses = await prisma.analysis.findMany({
    where: {
      ...baseWhere,
      createdAt: { gte: prev7Days, lt: last7Days },
    },
  });

  const currentAvg =
    recentAnalyses.length > 0
      ? recentAnalyses.reduce((sum, a) => sum + a.overallUsage, 0) /
        recentAnalyses.length
      : 0;

  const previousAvg =
    previousAnalyses.length > 0
      ? previousAnalyses.reduce((sum, a) => sum + a.overallUsage, 0) /
        previousAnalyses.length
      : 0;

  const trend = calculateTrend(currentAvg, previousAvg);

  // Get component usage trends
  const componentTrends = {};

  // Aggregate component usage from analysis data
  analyses.forEach((analysis) => {
    if (analysis.analysisData && analysis.analysisData.components) {
      Object.entries(analysis.analysisData.components).forEach(
        ([category, data]) => {
          if (!componentTrends[category]) {
            componentTrends[category] = [];
          }
          componentTrends[category].push({
            date: analysis.createdAt,
            percentage: data.percentage || 0,
          });
        }
      );
    }
  });

  // Get project stats
  const projectStats = await prisma.project.findMany({
    where: {
      OR: [
        { ownerId: req.user.id },
        { teamMembers: { some: { userId: req.user.id } } },
      ],
    },
    select: {
      id: true,
      name: true,
      _count: {
        select: {
          analyses: true,
          components: true,
          frames: true,
        },
      },
    },
  });

  res.json({
    success: true,
    data: {
      summary: {
        totalAnalyses,
        avgUsage: Math.round(avgUsage * 100) / 100,
        trend: Math.round(trend * 100) / 100,
        timeRange,
      },
      analyses: analyses.slice(0, 10), // Recent 10 analyses
      componentTrends,
      projectStats,
    },
  });
});

// @desc    Get analytics comparison between projects
// @route   GET /api/analytics/compare
// @access  Private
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
      // Get project info
      const project = await prisma.project.findFirst({
        where: {
          id: projectId,
          OR: [
            { ownerId: req.user.id },
            { teamMembers: { some: { userId: req.user.id } } },
          ],
        },
      });

      if (!project) {
        return null;
      }

      // Get latest analysis
      const latestAnalysis = await prisma.analysis.findFirst({
        where: { projectId },
        orderBy: { createdAt: "desc" },
      });

      // Get analysis count
      const analysisCount = await prisma.analysis.count({
        where: { projectId },
      });

      return {
        project,
        latestAnalysis,
        analysisCount,
      };
    })
  );

  // Filter out null results (projects user doesn't have access to)
  const validComparisons = comparisons.filter((comp) => comp !== null);

  res.json({
    success: true,
    data: { comparisons: validComparisons },
  });
});

// @desc    Export analytics data
// @route   GET /api/analytics/export
// @access  Private
const exportAnalytics = asyncHandler(async (req, res) => {
  const { projectId, format = "json", startDate, endDate } = req.query;

  // Build filters
  const where = {
    OR: [
      { project: { ownerId: req.user.id } },
      { project: { teamMembers: { some: { userId: req.user.id } } } },
    ],
  };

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
        select: {
          name: true,
          description: true,
        },
      },
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  if (format === "csv") {
    // Convert to CSV format
    const csvHeaders = [
      "ID",
      "Project Name",
      "Overall Usage (%)",
      "Total Nodes",
      "Component Instances",
      "Master Components",
      "Created At",
      "User",
    ];

    const csvData = analyses.map((analysis) => [
      analysis.id,
      analysis.project.name,
      analysis.overallUsage,
      analysis.totalNodes,
      analysis.componentInstances,
      analysis.masterComponents,
      analysis.createdAt.toISOString(),
      analysis.user.name,
    ]);

    const csvContent = [csvHeaders, ...csvData]
      .map((row) => row.map((field) => `"${field}"`).join(","))
      .join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      "attachment; filename=analytics-export.csv"
    );
    return res.send(csvContent);
  }

  res.json({
    success: true,
    data: {
      analyses,
      exportedAt: new Date(),
      count: analyses.length,
    },
  });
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
