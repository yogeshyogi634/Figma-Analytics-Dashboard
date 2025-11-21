const { PrismaClient } = require('@prisma/client');
const mongoose = require('mongoose');

// Prisma Client Instance
const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'info', 'warn'] : ['error'],
});

// MongoDB Connection using Mongoose (if needed alongside Prisma)
const connectDB = async () => {
  try {
    // Connect using Prisma (primary)
    await prisma.$connect();
    console.log('✅ Prisma connected to MongoDB');

    // Optional: Connect using Mongoose for additional operations
    if (process.env.MONGOOSE_ENABLE === 'true') {
      await mongoose.connect(process.env.DATABASE_URL);
      console.log('✅ Mongoose connected to MongoDB');
    }

  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

// Disconnect function
const disconnectDB = async () => {
  try {
    await prisma.$disconnect();
    console.log('🔌 Prisma disconnected from MongoDB');
    
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
      console.log('🔌 Mongoose disconnected from MongoDB');
    }
  } catch (error) {
    console.error('❌ Database disconnection failed:', error.message);
  }
};

// Health check for database
const checkDatabaseHealth = async () => {
  try {
    await prisma.$runCommandRaw({ ping: 1 });
    return { status: 'healthy', message: 'Database connection is active' };
  } catch (error) {
    return { status: 'unhealthy', message: error.message };
  }
};

module.exports = {
  prisma,
  connectDB,
  disconnectDB,
  checkDatabaseHealth
};