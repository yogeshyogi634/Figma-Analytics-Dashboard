#!/bin/bash

# Figma Analytics Backend - Easy Start Script
echo "🚀 Starting Figma Analytics Backend..."

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Check if Prisma client is generated
if [ ! -d "node_modules/.prisma" ]; then
    echo "🔧 Setting up database client..."
    npx prisma generate
fi

# Start the server
echo "🌟 Starting server on http://localhost:5000..."
npm run dev