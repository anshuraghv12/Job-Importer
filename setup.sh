#!/bin/bash

# Job Importer - Quick Setup Script
# This script automates the initial setup

set -e

echo "🚀 Job Importer Setup Script"
echo "============================"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${BLUE}Checking prerequisites...${NC}"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    echo "Please install Node.js 18+ from https://nodejs.org/"
    exit 1
fi
echo -e "${GREEN}✓ Node.js $(node -v)${NC}"

# Check npm
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✓ npm $(npm -v)${NC}"

# Check Docker (optional but recommended)
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✓ Docker $(docker --version)${NC}"
else
    echo -e "${YELLOW}⚠ Docker not found (optional for Redis)${NC}"
fi

echo ""
echo -e "${BLUE}Setting up directories...${NC}"
echo ""

# Create necessary directories
mkdir -p server/src/models
mkdir -p server/src/services
mkdir -p server/src/routes
mkdir -p server/src/config
mkdir -p client/components
mkdir -p client/lib
mkdir -p docs

echo -e "${GREEN}✓ Directories created${NC}"

echo ""
echo -e "${BLUE}Installing dependencies...${NC}"
echo ""

# Install server dependencies
if [ -d "server" ]; then
    echo "Installing server dependencies..."
    cd server
    npm install
    cd ..
    echo -e "${GREEN}✓ Server dependencies installed${NC}"
fi

echo ""
echo -e "${BLUE}Setting up environment files...${NC}"
echo ""

# Create .env file for server
if [ ! -f "server/.env" ]; then
    echo "Creating server/.env from .env.example..."
    cp server/.env.example server/.env
    echo -e "${GREEN}✓ server/.env created${NC}"
    echo -e "${YELLOW}⚠ Please verify the MongoDB URI and other settings in server/.env${NC}"
else
    echo -e "${YELLOW}⚠ server/.env already exists, skipping...${NC}"
fi

echo ""
echo -e "${BLUE}Checking Redis...${NC}"
echo ""

# Check if Redis is running
if command -v redis-cli &> /dev/null; then
    if redis-cli ping &> /dev/null; then
        echo -e "${GREEN}✓ Redis is running${NC}"
    else
        echo -e "${YELLOW}⚠ Redis CLI found but server not responding${NC}"
        echo "Start Redis with: redis-server"
    fi
else
    echo -e "${YELLOW}⚠ Redis not found locally${NC}"
    echo "Start Redis with:"
    echo "  Local: redis-server"
    echo "  Docker: docker run -d -p 6379:6379 redis:7-alpine"
fi

echo ""
echo -e "${GREEN}✅ Setup Complete!${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Start Redis: redis-server (or use Docker)"
echo "2. Start backend: cd server && npm run dev"
echo "3. Start frontend: npm run dev (in root)"
echo "4. Open http://localhost:3000 in your browser"
echo ""
echo -e "${BLUE}Documentation:${NC}"
echo "- Setup Guide: docs/setup.md"
echo "- Architecture: docs/architecture.md"
echo "- API Reference: docs/api.md"
echo "- Deployment: docs/deployment.md"
echo ""
