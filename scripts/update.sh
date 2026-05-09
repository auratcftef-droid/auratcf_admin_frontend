#!/bin/bash

# Quick runner for admin app updates
# This script lives in the root for easy access

echo "🚀 Admin App Component Updater"
echo "=============================="

# Check if scripts directory exists
if [ ! -d "scripts" ]; then
    echo "❌ Error: scripts directory not found!"
    echo "Please run this from the admin-app root directory."
    exit 1
fi

# Make sure scripts are executable
chmod +x scripts/*.py scripts/*.sh

# Run the main update script
./scripts/UPDATE_ALL.sh
