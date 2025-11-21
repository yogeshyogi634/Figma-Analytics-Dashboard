const { prisma } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');
const { getPaginationMeta, getSkipValue } = require('../utils/helpers');

// @desc    Create new component
// @route   POST /api/components
// @access  Private
const createComponent = asyncHandler(async (req, res) => {
  const {
    projectId,
    name,
    category,
    figmaId,
    description,
    usageCount,
    totalCount,
    variants,
    properties
  } = req.body;

  // Check if project exists and user has access
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { ownerId: req.user.id },
        { teamMembers: { some: { userId: req.user.id, role: { in: ['OWNER', 'EDITOR'] } } } }
      ]
    }
  });

  if (!project) {
    return res.status(404).json({
      success: false,
      message: 'Project not found or insufficient permissions'
    });
  }

  const percentage = totalCount > 0 ? (usageCount / totalCount) * 100 : 0;

  const component = await prisma.component.create({
    data: {
      projectId,
      name,
      category,
      figmaId,
      description,
      usageCount: usageCount || 0,
      totalCount: totalCount || 0,
      percentage,
      variants: variants || [],
      properties
    }
  });

  res.status(201).json({
    success: true,
    message: 'Component created successfully',
    data: { component }
  });
});

// @desc    Get all components
// @route   GET /api/components
// @access  Private
const getComponents = asyncHandler(async (req, res) => {
  const { page, limit, projectId, category, search } = req.query;

  // Build base filter for user access
  const baseWhere = {
    project: {
      OR: [
        { ownerId: req.user.id },
        { teamMembers: { some: { userId: req.user.id } } }
      ]
    }
  };

  const where = { ...baseWhere };

  if (projectId) {
    where.projectId = projectId;
  }

  if (category) {
    where.category = category;
  }

  if (search) {
    where.name = {
      contains: search,
      mode: 'insensitive'
    };
  }

  // Get total count
  const total = await prisma.component.count({ where });

  // Get components
  const components = await prisma.component.findMany({
    where,
    skip: getSkipValue(page, limit),
    take: limit,
    orderBy: { updatedAt: 'desc' },
    include: {
      project: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });

  const pagination = getPaginationMeta(page, limit, total);

  res.json({
    success: true,
    data: {
      components,
      pagination
    }
  });
});

// @desc    Get single component
// @route   GET /api/components/:id
// @access  Private
const getComponent = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const component = await prisma.component.findFirst({
    where: {
      id,
      project: {
        OR: [
          { ownerId: req.user.id },
          { teamMembers: { some: { userId: req.user.id } } }
        ]
      }
    },
    include: {
      project: {
        select: {
          id: true,
          name: true,
          description: true
        }
      }
    }
  });

  if (!component) {
    return res.status(404).json({
      success: false,
      message: 'Component not found or access denied'
    });
  }

  res.json({
    success: true,
    data: { component }
  });
});

// @desc    Update component
// @route   PUT /api/components/:id
// @access  Private
const updateComponent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    name,
    category,
    figmaId,
    description,
    usageCount,
    totalCount,
    variants,
    properties
  } = req.body;

  // Check if component exists and user has access
  const existingComponent = await prisma.component.findFirst({
    where: {
      id,
      project: {
        OR: [
          { ownerId: req.user.id },
          { teamMembers: { some: { userId: req.user.id, role: { in: ['OWNER', 'EDITOR'] } } } }
        ]
      }
    }
  });

  if (!existingComponent) {
    return res.status(404).json({
      success: false,
      message: 'Component not found or insufficient permissions'
    });
  }

  // Calculate new percentage if usage or total count changed
  const newUsageCount = usageCount !== undefined ? usageCount : existingComponent.usageCount;
  const newTotalCount = totalCount !== undefined ? totalCount : existingComponent.totalCount;
  const percentage = newTotalCount > 0 ? (newUsageCount / newTotalCount) * 100 : 0;

  const updatedComponent = await prisma.component.update({
    where: { id },
    data: {
      ...(name && { name }),
      ...(category && { category }),
      ...(figmaId !== undefined && { figmaId }),
      ...(description !== undefined && { description }),
      ...(usageCount !== undefined && { usageCount }),
      ...(totalCount !== undefined && { totalCount }),
      percentage,
      ...(variants && { variants }),
      ...(properties !== undefined && { properties })
    }
  });

  res.json({
    success: true,
    message: 'Component updated successfully',
    data: { component: updatedComponent }
  });
});

// @desc    Delete component
// @route   DELETE /api/components/:id
// @access  Private
const deleteComponent = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const component = await prisma.component.findFirst({
    where: {
      id,
      project: {
        OR: [
          { ownerId: req.user.id },
          { teamMembers: { some: { userId: req.user.id, role: { in: ['OWNER', 'EDITOR'] } } } }
        ]
      }
    }
  });

  if (!component) {
    return res.status(404).json({
      success: false,
      message: 'Component not found or insufficient permissions'
    });
  }

  await prisma.component.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Component deleted successfully'
  });
});

// @desc    Get component analytics
// @route   GET /api/components/analytics
// @access  Private
const getComponentAnalytics = asyncHandler(async (req, res) => {
  const { projectId, timeRange = '30d' } = req.query;

  // Calculate date range
  let startDate = new Date();
  switch (timeRange) {
    case '7d':
      startDate.setDate(startDate.getDate() - 7);
      break;
    case '30d':
      startDate.setDate(startDate.getDate() - 30);
      break;
    case '90d':
      startDate.setDate(startDate.getDate() - 90);
      break;
    default:
      startDate.setDate(startDate.getDate() - 30);
  }

  // Base filter for user access
  const baseWhere = {
    project: {
      OR: [
        { ownerId: req.user.id },
        { teamMembers: { some: { userId: req.user.id } } }
      ]
    }
  };

  if (projectId) {
    baseWhere.projectId = projectId;
  }

  // Get components grouped by category
  const componentsByCategory = await prisma.component.groupBy({
    by: ['category'],
    where: baseWhere,
    _avg: {
      percentage: true
    },
    _count: {
      id: true
    },
    _sum: {
      usageCount: true,
      totalCount: true
    }
  });

  // Get top performing components
  const topComponents = await prisma.component.findMany({
    where: baseWhere,
    orderBy: { percentage: 'desc' },
    take: 10,
    include: {
      project: {
        select: {
          name: true
        }
      }
    }
  });

  // Get underused components
  const underusedComponents = await prisma.component.findMany({
    where: {
      ...baseWhere,
      percentage: { lt: 50 }
    },
    orderBy: { percentage: 'asc' },
    take: 10,
    include: {
      project: {
        select: {
          name: true
        }
      }
    }
  });

  // Get usage trends from analyses
  const usageTrends = await prisma.analysis.findMany({
    where: {
      createdAt: { gte: startDate },
      project: {
        OR: [
          { ownerId: req.user.id },
          { teamMembers: { some: { userId: req.user.id } } }
        ]
      },
      ...(projectId && { projectId })
    },
    orderBy: { createdAt: 'asc' },
    select: {
      createdAt: true,
      analysisData: true
    }
  });

  res.json({
    success: true,
    data: {
      categoryBreakdown: componentsByCategory,
      topComponents,
      underusedComponents,
      usageTrends: usageTrends.map(trend => ({
        date: trend.createdAt,
        data: trend.analysisData
      }))
    }
  });
});

// @desc    Update component usage statistics
// @route   PATCH /api/components/:id/usage
// @access  Private
const updateComponentUsage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { usageCount, totalCount } = req.body;

  if (usageCount === undefined && totalCount === undefined) {
    return res.status(400).json({
      success: false,
      message: 'At least one of usageCount or totalCount is required'
    });
  }

  const component = await prisma.component.findFirst({
    where: {
      id,
      project: {
        OR: [
          { ownerId: req.user.id },
          { teamMembers: { some: { userId: req.user.id, role: { in: ['OWNER', 'EDITOR'] } } } }
        ]
      }
    }
  });

  if (!component) {
    return res.status(404).json({
      success: false,
      message: 'Component not found or insufficient permissions'
    });
  }

  const newUsageCount = usageCount !== undefined ? usageCount : component.usageCount;
  const newTotalCount = totalCount !== undefined ? totalCount : component.totalCount;
  const percentage = newTotalCount > 0 ? (newUsageCount / newTotalCount) * 100 : 0;

  const updatedComponent = await prisma.component.update({
    where: { id },
    data: {
      usageCount: newUsageCount,
      totalCount: newTotalCount,
      percentage
    }
  });

  res.json({
    success: true,
    message: 'Component usage updated successfully',
    data: { component: updatedComponent }
  });
});

module.exports = {
  createComponent,
  getComponents,
  getComponent,
  updateComponent,
  deleteComponent,
  getComponentAnalytics,
  updateComponentUsage
};