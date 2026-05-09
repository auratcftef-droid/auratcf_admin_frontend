#!/usr/bin/env python3
"""
Fix Import Paths for Organized Structure
Updates all import paths to work with the current modular structure
"""

import re
from pathlib import Path
from typing import Dict, List

# Import path mappings for organized structure
ORGANIZED_IMPORT_MAPPINGS = {
    # Providers
    r'from "@/components/theme-provider"': 'from "@/components/shared/providers/theme-provider"',
    r'from "@/components/language-provider"': 'from "@/components/shared/providers/language-provider"',
    r'from "@/components/error-boundary"': 'from "@/components/shared/providers/error-boundary"',
    
    # Utils/Shared components
    r'from "@/components/aura-logo"': 'from "@/components/shared/utils/aura-logo"',
    r'from "@/components/AdminLogoutButton"': 'from "@/components/shared/utils/AdminLogoutButton"',
    r'from "@/components/SolutionWidget"': 'from "@/components/shared/utils/SolutionWidget"',
    r'from "@/components/EmeraldLoader"': 'from "@/components/shared/utils/EmeraldLoader"',
    
    # Features
    r'from "@/components/notification-indicator"': 'from "@/components/features/messaging/notification-indicator"',
    r'from "@/components/UnifiedCourseCard"': 'from "@/components/features/courses/UnifiedCourseCard"',
    r'from "@/components/UnifiedTestCard"': 'from "@/components/features/courses/UnifiedTestCard"',
    
    # Hooks - update to use organized structure
    r'from "@/hooks/use-toast"': 'from "@/hooks/shared"',
    r'from "@/hooks/useMessagingRoute"': 'from "@/hooks/messaging"',
    r'from "@/hooks/useDashboardData"': 'from "@/hooks/dashboard"',
    r'from "@/hooks/useUsersData"': 'from "@/hooks/users"',
    r'from "@/hooks/useAuth"': 'from "@/hooks/auth"',
    
    # Component modules - fix relative imports
    r'from "../../modules/UsersTable"': 'from "@/components/shared/utils/UsersTable"',
    r'from "../../modules/UsersStatsCards"': 'from "@/components/shared/utils/UsersStatsCards"',
    r'from "../../modules/UsersFilters"': 'from "@/components/shared/utils/UsersFilters"',
    
    # Icons
    r'from "./icons/messenger-icon"': 'from "@/components/lib/icons/messenger-icon"',
    
    # Services
    r'from "../lib/services/authService"': 'from "@/lib/services/authService"',
    r'from "../lib/services/offlineMessageService"': 'from "@/lib/services/offlineMessageService"',
    
    # Language provider hooks
    r'from "@/components/language-provider"': 'from "@/components/shared/providers/language-provider"',
    r'from "@/components/theme-provider"': 'from "@/components/shared/providers/theme-provider"',
}

def fix_import_paths(content: str) -> str:
    """Fix import paths to work with organized structure"""
    updated_content = content
    
    # Apply import mappings
    for old_import, new_import in ORGANIZED_IMPORT_MAPPINGS.items():
        updated_content = re.sub(old_import, new_import, updated_content)
    
    return updated_content

def fix_toast_usage(content: str) -> str:
    """Fix toast usage to work with organized hooks"""
    # Update toast import to use organized structure
    content = re.sub(
        r'import\s*{\s*toast\s*}\s*from\s*["\']@/hooks/use-toast["\']',
        'import { toast } from "@/hooks/shared"',
        content
    )
    
    # Ensure useToast is imported and used correctly
    if 'useToast' not in content and 'toast(' in content:
        # Add useToast import if missing
        if 'from "@/hooks/shared"' in content:
            content = re.sub(
                r'from "@/hooks/shared"',
                'from "@/hooks/shared"',
                content
            )
            # Add useToast to the import
            content = re.sub(
                r'import\s*{\s*([^}]*)}\s*from\s*["\']@/hooks/shared["\']',
                lambda m: f'import {{ {m.group(1).strip()}, useToast }} from "@/hooks/shared"',
                content
            )
    
    return content

def process_file(file_path: Path) -> bool:
    """Process a single file and fix import paths"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            original_content = f.read()
        
        updated_content = original_content
        
        # Apply fixes
        updated_content = fix_import_paths(updated_content)
        updated_content = fix_toast_usage(updated_content)
        
        # Only write if content changed
        if updated_content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(updated_content)
            return True
        
        return False
        
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return False

def find_files_with_import_issues(root_dir: Path) -> List[Path]:
    """Find all files with import issues"""
    files_with_issues = []
    
    # Look for .tsx and .jsx files
    for pattern in ["**/*.tsx", "**/*.jsx", "**/*.ts", "**/*.js"]:
        for file_path in root_dir.glob(pattern):
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Check for problematic import patterns
                has_old_imports = any(
                    re.search(old_pattern, content) 
                    for old_pattern in ORGANIZED_IMPORT_MAPPINGS.keys()
                )
                
                if has_old_imports:
                    files_with_issues.append(file_path)
            except Exception:
                continue
    
    return files_with_issues

def main():
    """Main execution"""
    script_dir = Path(__file__).parent
    project_dir = script_dir.parent
    src_dir = project_dir / "src"
    
    print("🔧 Fixing Import Paths for Organized Structure")
    print("=" * 60)
    print(f"📁 Project: {project_dir}")
    print(f"📂 Source: {src_dir}")
    print("")
    
    # Find files with import issues
    print("🔍 Scanning for files with import issues...")
    files_with_issues = find_files_with_import_issues(src_dir)
    
    if not files_with_issues:
        print("✅ No files with import issues found!")
        return
    
    print(f"📋 Found {len(files_with_issues)} files with import issues:")
    for file_path in files_with_issues[:10]:  # Show first 10
        print(f"  - {file_path.relative_to(project_dir)}")
    if len(files_with_issues) > 10:
        print(f"  ... and {len(files_with_issues) - 10} more files")
    
    print("")
    print("🛠️  Fixing import paths...")
    
    # Fix each file
    fixed_count = 0
    error_count = 0
    
    for file_path in files_with_issues:
        if process_file(file_path):
            fixed_count += 1
            print(f"  ✅ Fixed: {file_path.name}")
        else:
            error_count += 1
            print(f"  ❌ Error: {file_path.name}")
    
    print("")
    print("=" * 60)
    print("📊 FIX SUMMARY")
    print("=" * 60)
    print(f"✅ Files fixed: {fixed_count}")
    print(f"❌ Errors: {error_count}")
    print(f"📄 Total files processed: {len(files_with_issues)}")
    
    if error_count > 0:
        print(f"\n⚠️  Some files had errors during fixing.")
    else:
        print(f"\n🎉 All import paths successfully fixed!")
    
    print(f"\n🎯 What was fixed:")
    print(f"  - Import paths now point to organized structure")
    print(f"  - Providers → /components/shared/providers/")
    print(f"  - Utils → /components/shared/utils/")
    print(f"  - Features → /components/features/")
    print(f"  - Hooks → /hooks/organized/")
    print(f"  - Toast usage updated")
    
    print(f"\n🚀 Next steps:")
    print(f"1. Run 'npm run build' to verify the fixes")
    print(f"2. Run 'npm run dev' to test the application")

if __name__ == "__main__":
    main()
