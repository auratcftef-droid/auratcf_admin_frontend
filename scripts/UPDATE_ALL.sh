#!/bin/bash

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "🚀 Starting Complete Component Update Process"
echo "=========================================="
echo "📁 Project Directory: $PROJECT_DIR"
echo "📜 Scripts Directory: $SCRIPT_DIR"
echo ""

# Change to project directory
cd "$PROJECT_DIR"

# Step 1: Update all React components
echo "📦 Step 1: Updating all React components..."
python3 "$SCRIPT_DIR/update_components.py"

echo ""
echo "🎨 Step 2: Updating UI components specifically..."
python3 "$SCRIPT_DIR/update_ui_components.py"

echo ""
echo "🔧 Step 3: Fixing nested CSS variable issues..."
python3 "$SCRIPT_DIR/fix_nested_css_variables.py"

echo ""
echo "🔍 Step 4: Running TypeScript check..."
npx tsc --noEmit

echo ""
echo "🏗️ Step 5: Building to check for errors..."
npm run build

echo ""
echo "✅ Update process completed!"
echo "📄 Check update_report.json for detailed results"
echo ""
echo "🎯 Next steps:"
echo "1. Review the updated files"
echo "2. Test the application"
echo "3. Commit changes if everything works"
