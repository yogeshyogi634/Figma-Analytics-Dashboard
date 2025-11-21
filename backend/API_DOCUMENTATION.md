# Figma Analytics API Documentation

A comprehensive API for tracking and analyzing design system usage in Figma projects.

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <your-jwt-token>
```

## Health Check
```http
GET /health
```
Returns API status and basic information.

---

## 🔐 Authentication Endpoints

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "USER"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "user_id",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "USER",
      "createdAt": "2024-01-01T00:00:00Z"
    },
    "token": "jwt_token_here"
  }
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### Get Current User Profile
```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Update Profile
```http
PUT /api/auth/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "email": "john.updated@example.com",
  "avatar": "https://example.com/avatar.jpg"
}
```

### Change Password
```http
PUT /api/auth/change-password
Authorization: Bearer <token>
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123"
}
```

### Get User Stats
```http
GET /api/auth/stats
Authorization: Bearer <token>
```

---

## 📊 Analytics Endpoints

### Create Analysis
```http
POST /api/analytics
Authorization: Bearer <token>
Content-Type: application/json

{
  "projectId": "project_id",
  "overallUsage": 78.5,
  "totalNodes": 1234,
  "componentInstances": 567,
  "masterComponents": 89,
  "textNodes": 345,
  "frameNodes": 23,
  "analysisData": {
    "components": {
      "buttons": { "used": 156, "total": 200, "percentage": 78 },
      "inputs": { "used": 89, "total": 120, "percentage": 74.2 }
    },
    "frameAnalysis": [
      { "name": "Homepage", "dsUsage": 95.2, "components": 45, "frames": 8 }
    ]
  },
  "metadata": {
    "source": "figma-plugin",
    "version": "1.0.0"
  }
}
```

### Get All Analyses
```http
GET /api/analytics
Authorization: Bearer <token>

Query Parameters:
- page: 1 (default)
- limit: 10 (default, max 100)
- projectId: filter by project
- startDate: YYYY-MM-DD
- endDate: YYYY-MM-DD
- sortBy: createdAt (default)
- sortOrder: desc (default) | asc
```

### Get Single Analysis
```http
GET /api/analytics/{analysis_id}
Authorization: Bearer <token>
```

### Delete Analysis
```http
DELETE /api/analytics/{analysis_id}
Authorization: Bearer <token>
```

### Get Dashboard Data
```http
GET /api/analytics/dashboard
Authorization: Bearer <token>

Query Parameters:
- projectId: filter by specific project
- timeRange: 7d | 30d (default) | 90d
```

**Response:**
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalAnalyses": 45,
      "avgUsage": 78.5,
      "trend": 2.3,
      "timeRange": "30d"
    },
    "analyses": [],
    "componentTrends": {},
    "projectStats": []
  }
}
```

### Compare Projects
```http
GET /api/analytics/compare
Authorization: Bearer <token>

Query Parameters:
- projectIds[]: array of project IDs to compare
```

### Export Analytics
```http
GET /api/analytics/export
Authorization: Bearer <token>

Query Parameters:
- projectId: filter by project
- format: json (default) | csv
- startDate: YYYY-MM-DD
- endDate: YYYY-MM-DD
```

---

## 📁 Project Endpoints

### Create Project
```http
POST /api/projects
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Design System Project",
  "description": "Main design system for our app",
  "figmaFileId": "figma_file_id",
  "figmaUrl": "https://www.figma.com/file/...",
  "settings": {
    "autoAnalyze": true,
    "notifications": false
  }
}
```

### Get All Projects
```http
GET /api/projects
Authorization: Bearer <token>

Query Parameters:
- page: 1
- limit: 10
- search: search term
- status: ACTIVE | ARCHIVED | DRAFT
```

### Get Single Project
```http
GET /api/projects/{project_id}
Authorization: Bearer <token>
```

### Update Project
```http
PUT /api/projects/{project_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Project Name",
  "description": "Updated description",
  "status": "ACTIVE",
  "settings": {}
}
```

### Delete Project
```http
DELETE /api/projects/{project_id}
Authorization: Bearer <token>
```

### Get Project Statistics
```http
GET /api/projects/{project_id}/stats
Authorization: Bearer <token>
```

### Add Team Member
```http
POST /api/projects/{project_id}/members
Authorization: Bearer <token>
Content-Type: application/json

{
  "userId": "user_id",
  "role": "VIEWER"
}
```

### Update Team Member Role
```http
PUT /api/projects/{project_id}/members/{user_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "role": "EDITOR"
}
```

### Remove Team Member
```http
DELETE /api/projects/{project_id}/members/{user_id}
Authorization: Bearer <token>
```

---

## 🧩 Component Endpoints

### Create Component
```http
POST /api/components
Authorization: Bearer <token>
Content-Type: application/json

{
  "projectId": "project_id",
  "name": "Primary Button",
  "category": "BUTTONS",
  "figmaId": "figma_component_id",
  "description": "Main CTA button component",
  "usageCount": 156,
  "totalCount": 200,
  "variants": ["primary", "secondary", "danger"],
  "properties": {
    "hasVariants": true,
    "isPublished": true
  }
}
```

### Get All Components
```http
GET /api/components
Authorization: Bearer <token>

Query Parameters:
- page: 1
- limit: 10
- projectId: filter by project
- category: BUTTONS | INPUTS | CARDS | etc.
- search: search term
```

### Get Single Component
```http
GET /api/components/{component_id}
Authorization: Bearer <token>
```

### Update Component
```http
PUT /api/components/{component_id}
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Updated Component Name",
  "description": "Updated description",
  "usageCount": 180,
  "totalCount": 220
}
```

### Delete Component
```http
DELETE /api/components/{component_id}
Authorization: Bearer <token>
```

### Get Component Analytics
```http
GET /api/components/analytics
Authorization: Bearer <token>

Query Parameters:
- projectId: filter by project
- timeRange: 7d | 30d (default) | 90d
```

### Update Component Usage
```http
PATCH /api/components/{component_id}/usage
Authorization: Bearer <token>
Content-Type: application/json

{
  "usageCount": 200,
  "totalCount": 250
}
```

---

## 🎨 Figma Integration Endpoints

### Process Figma Analysis
```http
POST /api/figma/analyze
Authorization: Bearer <token>
Content-Type: application/json

{
  "projectId": "existing_project_id", // optional
  "figmaFileId": "figma_file_id",
  "figmaUrl": "https://www.figma.com/file/...",
  "analysisData": {
    "overall": 78.5,
    "components": {
      "buttons": 156,
      "inputs": 89,
      "cards": 234
    },
    "frameAnalysis": [
      {
        "name": "Homepage",
        "id": "frame_id",
        "dsUsage": 95.2,
        "components": 45,
        "frames": 8
      }
    ],
    "stats": {
      "totalNodes": 1234,
      "componentInstances": 567,
      "masterComponents": 89,
      "textNodes": 345,
      "frameNodes": 23
    },
    "colorUsage": {},
    "fontUsage": {}
  },
  "metadata": {
    "pluginVersion": "1.0.0",
    "analysisDate": "2024-01-01T00:00:00Z"
  }
}
```

### Get Figma File Information
```http
GET /api/figma/file/{figma_file_id}
Authorization: Bearer <token>
```

### Validate Figma URL
```http
POST /api/figma/validate-url
Authorization: Bearer <token>
Content-Type: application/json

{
  "figmaUrl": "https://www.figma.com/file/abc123/My-Design-File"
}
```

### Get Figma Integration Status
```http
GET /api/figma/status
Authorization: Bearer <token>
```

---

## 📝 Response Formats

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {
    // Response data
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

### Pagination Response
```json
{
  "success": true,
  "data": {
    "items": [],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10,
      "hasNext": true,
      "hasPrev": false,
      "nextPage": 2,
      "prevPage": null
    }
  }
}
```

---

## 🔧 Error Codes

| Status | Code | Description |
|--------|------|-------------|
| 400 | Bad Request | Invalid request data |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource not found |
| 422 | Validation Error | Invalid input data |
| 429 | Rate Limited | Too many requests |
| 500 | Server Error | Internal server error |

---

## 📊 Data Models

### User Roles
- `USER`: Regular user
- `ADMIN`: Administrator with full access
- `VIEWER`: Read-only access

### Project Status
- `ACTIVE`: Currently active project
- `ARCHIVED`: Archived project
- `DRAFT`: Draft project

### Team Roles
- `OWNER`: Project owner (full control)
- `EDITOR`: Can edit project and data
- `VIEWER`: Read-only access

### Component Categories
- `BUTTONS`: Button components
- `INPUTS`: Input and form components
- `CARDS`: Card and container components
- `MODALS`: Modal and dialog components
- `NAVIGATION`: Navigation components
- `ICONS`: Icon components
- `TYPOGRAPHY`: Text and typography
- `COLORS`: Color tokens
- `LAYOUT`: Layout components
- `OTHER`: Other components

---

## 🧪 Testing with Postman

### Environment Variables
Create a Postman environment with:
```
baseUrl: http://localhost:5000/api
token: your-jwt-token-here
```

### Pre-request Scripts
Add this to automatically include auth token:
```javascript
pm.request.headers.add({
  key: 'Authorization',
  value: 'Bearer ' + pm.environment.get('token')
});
```

### Collection Structure
```
Figma Analytics API/
├── Authentication/
│   ├── Register
│   ├── Login
│   ├── Get Profile
│   └── Update Profile
├── Projects/
│   ├── Create Project
│   ├── Get Projects
│   ├── Get Project
│   └── Update Project
├── Analytics/
│   ├── Create Analysis
│   ├── Get Dashboard
│   └── Export Data
├── Components/
│   ├── Create Component
│   ├── Get Components
│   └── Component Analytics
└── Figma Integration/
    ├── Process Analysis
    ├── Validate URL
    └── Get Status
```

This API provides comprehensive functionality for managing design system analytics, from user authentication to detailed component usage tracking and Figma integration.