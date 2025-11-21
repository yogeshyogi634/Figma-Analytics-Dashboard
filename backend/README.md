# Figma Analytics API Backend

A powerful Node.js backend API for tracking and analyzing design system usage in Figma projects.

## 🚀 Features

- **User Authentication & Authorization** - JWT-based auth with role-based access control
- **Project Management** - Create and manage design system projects
- **Analytics Processing** - Store and analyze design system usage data
- **Component Tracking** - Track individual component usage statistics
- **Figma Integration** - Direct integration with Figma plugin data
- **Team Collaboration** - Multi-user project access with role management
- **Data Export** - Export analytics data in JSON/CSV formats
- **Real-time Dashboard** - Live analytics dashboard data

## 🏗️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Prisma ORM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiting
- **Documentation**: Comprehensive API docs + Postman collection

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── analyticsController.js # Analytics processing
│   ├── projectController.js # Project management
│   ├── componentController.js # Component tracking
│   └── figmaController.js   # Figma integration
├── middleware/
│   ├── auth.js              # Authentication middleware
│   ├── errorHandler.js      # Error handling
│   └── validation.js        # Input validation
├── models/                  # Prisma schema models
├── routes/
│   ├── auth.js              # Auth routes
│   ├── analytics.js         # Analytics routes
│   ├── projects.js          # Project routes
│   ├── components.js        # Component routes
│   └── figma.js             # Figma routes
├── utils/
│   └── helpers.js           # Utility functions
├── prisma/
│   └── schema.prisma        # Database schema
├── server.js                # Main server file
├── package.json             # Dependencies
├── .env                     # Environment variables
└── README.md               # This file
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 16+ 
- MongoDB (local or cloud)
- npm or yarn

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Environment Configuration
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:3000
DATABASE_URL="mongodb://localhost:27017/figma-analytics"
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d
```

### 3. Database Setup
```bash
# Generate Prisma client
npm run prisma:generate

# Run database migrations (if any)
npm run prisma:migrate
```

### 4. Start the Server
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## 🔗 API Endpoints

### Base URL: `http://localhost:5000/api`

### 🔐 Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/register` | Register new user |
| POST | `/auth/login` | User login |
| GET | `/auth/me` | Get current user profile |
| PUT | `/auth/profile` | Update user profile |
| PUT | `/auth/change-password` | Change password |
| GET | `/auth/stats` | Get user statistics |

### 📁 Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/projects` | Get all projects |
| POST | `/projects` | Create new project |
| GET | `/projects/:id` | Get single project |
| PUT | `/projects/:id` | Update project |
| DELETE | `/projects/:id` | Delete project |
| GET | `/projects/:id/stats` | Get project statistics |
| POST | `/projects/:id/members` | Add team member |
| PUT | `/projects/:id/members/:userId` | Update team member role |
| DELETE | `/projects/:id/members/:userId` | Remove team member |

### 📊 Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/analytics` | Get all analyses |
| POST | `/analytics` | Create new analysis |
| GET | `/analytics/:id` | Get single analysis |
| DELETE | `/analytics/:id` | Delete analysis |
| GET | `/analytics/dashboard` | Get dashboard data |
| GET | `/analytics/compare` | Compare projects |
| GET | `/analytics/export` | Export analytics data |

### 🧩 Components
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/components` | Get all components |
| POST | `/components` | Create component |
| GET | `/components/:id` | Get single component |
| PUT | `/components/:id` | Update component |
| DELETE | `/components/:id` | Delete component |
| GET | `/components/analytics` | Get component analytics |
| PATCH | `/components/:id/usage` | Update component usage |

### 🎨 Figma Integration
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/figma/analyze` | Process Figma analysis data |
| GET | `/figma/file/:fileId` | Get Figma file info |
| POST | `/figma/validate-url` | Validate Figma URL |
| GET | `/figma/status` | Get integration status |

## 🔒 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles
- **USER**: Regular user with project access
- **ADMIN**: Administrator with full system access
- **VIEWER**: Read-only access

### Team Roles (Project Level)
- **OWNER**: Full project control
- **EDITOR**: Can edit project and data
- **VIEWER**: Read-only project access

## 📊 Database Schema

### Key Models
- **User**: User accounts and authentication
- **Project**: Design system projects
- **Analysis**: Usage analysis records
- **Component**: Individual component tracking
- **Frame**: Figma frame analysis
- **TeamMember**: Project team management

### Relationships
- Users can own multiple Projects
- Projects contain multiple Analyses
- Projects have many Components and Frames
- TeamMembers link Users to Projects with roles

## 🧪 Testing with Postman

### Import Collection
1. Import `Figma_Analytics_API.postman_collection.json`
2. Set up environment variables:
   - `baseUrl`: `http://localhost:5000/api`
   - `token`: (will be set automatically after login)

### Test Flow
1. **Register** a new user
2. **Login** to get authentication token
3. **Create** a project
4. **Add** components or run analysis
5. **View** dashboard and analytics

## 🔧 Development

### Scripts
```bash
npm run dev          # Start development server
npm start            # Start production server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run database migrations
npm run prisma:studio    # Open Prisma Studio
```

### Code Structure
- **Controllers**: Business logic and request handling
- **Routes**: API endpoint definitions
- **Middleware**: Authentication, validation, error handling
- **Utils**: Helper functions and utilities
- **Config**: Database and application configuration

### Adding New Features
1. Define schema in `prisma/schema.prisma`
2. Create controller in `controllers/`
3. Add routes in `routes/`
4. Add validation schemas in `middleware/validation.js`
5. Update API documentation

## 🚀 Production Deployment

### Environment Variables
```env
NODE_ENV=production
PORT=5000
DATABASE_URL=mongodb://your-production-db
JWT_SECRET=your-production-secret
FRONTEND_URL=https://your-frontend-domain.com
```

### Build & Deploy
```bash
# Install dependencies
npm ci --production

# Generate Prisma client
npm run prisma:generate

# Start application
npm start
```

### Security Considerations
- Change default JWT secret
- Use HTTPS in production
- Set up proper CORS origins
- Configure rate limiting
- Use environment variables for secrets
- Enable MongoDB authentication

## 📖 API Documentation

- **Full API Docs**: See `API_DOCUMENTATION.md`
- **Postman Collection**: Import `Figma_Analytics_API.postman_collection.json`
- **Interactive Testing**: Use Postman or any REST client

## 🐛 Error Handling

The API returns consistent error responses:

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

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `500` - Server Error

## 📝 Logging

The API includes comprehensive logging:
- Request/Response logging with Morgan
- Error logging with stack traces
- Development vs Production log levels

## 🔄 Rate Limiting

- **Default**: 100 requests per 15 minutes per IP
- **Configurable**: Set via environment variables
- **Endpoint specific**: Can be customized per route

## 🤝 Contributing

1. Follow existing code structure
2. Add proper error handling
3. Include input validation
4. Write comprehensive tests
5. Update documentation
6. Follow RESTful conventions

## 📄 License

MIT License - feel free to use this project for your own applications.

---

**Built with ❤️ for the design community**

This backend provides a solid foundation for tracking design system analytics and can be easily extended with additional features.