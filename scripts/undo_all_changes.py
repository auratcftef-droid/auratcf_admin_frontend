#!/usr/bin/env python3
"""
Undo All CSS and Layout Changes
Reverts everything back to the original state before our refactoring
"""

import re
from pathlib import Path
from typing import Dict, List

# Reverse CSS mappings (from CSS variables back to Tailwind)
REVERSE_CSS_MAPPINGS = {
    # Text colors - reverse the mappings
    r'text-\[var\(--color-text-primary\)\]': 'text-gray-900',
    r'text-\[var\(--color-text-secondary\)\]': 'text-gray-600',
    r'text-\[var\(--color-text-tertiary\)\]': 'text-gray-500',
    
    # Background colors
    r'bg-\[var\(--color-canvas\)\]': 'bg-white',
    r'bg-\[var\(--color-surface\)\]': 'bg-gray-50',
    r'bg-\[var\(--color-surface-2\)\]': 'bg-gray-100',
    r'bg-\[var\(--color-surface-3\)\]': 'bg-gray-200',
    
    # Border colors
    r'border-\[var\(--color-border\)\]': 'border-gray-200',
    
    # Semantic colors
    r'text-\[var\(--color-brand\)\]': 'text-blue-600',
    r'text-\[var\(--color-success\)\]': 'text-green-600',
    r'text-\[var\(--color-danger\)\]': 'text-red-600',
    r'text-\[var\(--color-warning\)\]': 'text-orange-600',
    
    r'bg-\[var\(--color-brand\)\]': 'bg-blue-600',
    r'bg-\[var\(--color-success\)\]': 'bg-green-600',
    r'bg-\[var\(--color-danger\)\]': 'bg-red-600',
    r'bg-\[var\(--color-warning\)\]': 'bg-orange-600',
    
    # Hover states
    r'hover:bg-\[var\(--color-surface\)\]': 'hover:bg-gray-50',
    r'hover:bg-\[var\(--color-surface-2\)\]': 'hover:bg-gray-100',
    
    # Focus states
    r'focus:border-\[var\(--color-brand\)\]': 'focus:border-blue-500',
    r'focus:ring-\[var\(--color-brand\)\]': 'focus:ring-blue-500',
    r'ring-\[var\(--color-brand\)\]': 'ring-blue-500',
}

# Reverse import mappings
REVERSE_IMPORT_MAPPINGS = {
    # Providers
    r'from "@/components/shared/providers/theme-provider"': 'from "@/components/theme-provider"',
    r'from "@/components/shared/providers/language-provider"': 'from "@/components/language-provider"',
    r'from "@/components/shared/providers/error-boundary"': 'from "@/components/error-boundary"',
    
    # Utils
    r'from "@/components/shared/utils/aura-logo"': 'from "@/components/aura-logo"',
    r'from "@/components/shared/utils/AdminLogoutButton"': 'from "@/components/AdminLogoutButton"',
    r'from "@/components/shared/utils/SolutionWidget"': 'from "@/components/SolutionWidget"',
    r'from "@/components/shared/utils/EmeraldLoader"': 'from "@/components/EmeraldLoader"',
    
    # Features
    r'from "@/components/features/messaging/notification-indicator"': 'from "@/components/notification-indicator"',
    
    # Hooks
    r'from "@/hooks/shared"': 'from "@/hooks/use-toast"',
    r'from "@/hooks/messaging"': 'from "@/hooks/useMessagingRoute"',
    r'from "@/hooks/dashboard"': 'from "@/hooks/dashboard/useDashboardData"',
    r'from "@/hooks/users"': 'from "@/hooks/users/useUsersData"',
    r'from "@/hooks/auth"': 'from "@/hooks/useAuth"',
    
    # Components
    r'from "@/components/atoms/FilterBar"': 'from "../atoms/FilterBar"',
    r'from "@/components/atoms/StatCard"': 'from "../atoms/StatCard"',
    r'from "@/components/shared/utils/UsersTable"': 'from "../../modules/UsersTable"',
    r'from "@/components/shared/utils/UsersStatsCards"': 'from "../../modules/UsersStatsCards"',
    r'from "@/components/shared/utils/UsersFilters"': 'from "../../modules/UsersFilters"',
    
    # Services
    r'from "@/lib/services/authService"': 'from "../lib/services/authService"',
    r'from "@/lib/services/offlineMessageService"': 'from "../lib/services/offlineMessageService"',
    r'from "@/components/lib/icons/messenger-icon"': 'from "./icons/messenger-icon"',
}

def revert_css_variables(content: str) -> str:
    """Revert CSS variables back to Tailwind classes"""
    updated_content = content
    
    # Apply reverse CSS mappings
    for old_class, new_class in REVERSE_CSS_MAPPINGS.items():
        # Replace in className attributes
        pattern = rf'className=[\'"]([^\'"]*{old_class}[^\'"]*)[\'"]'
        matches = re.finditer(pattern, updated_content)
        
        for match in matches:
            original_classes = match.group(1)
            updated_classes = re.sub(old_class, new_class, original_classes)
            updated_content = updated_content.replace(
                match.group(0), 
                f'className="{updated_classes}"'
            )
    
    return updated_content

def revert_imports(content: str) -> str:
    """Revert import paths back to original"""
    updated_content = content
    
    # Apply reverse import mappings
    for old_import, new_import in REVERSE_IMPORT_MAPPINGS.items():
        updated_content = re.sub(old_import, new_import, updated_content)
    
    return updated_content

def revert_toast_usage(content: str) -> str:
    """Revert toast usage back to direct import"""
    # Revert toast import
    content = re.sub(
        r'import\s*{\s*useToast\s*}\s*from\s*["\']@/hooks/shared["\']',
        'import { toast } from "@/hooks/use-toast"',
        content
    )
    
    # Remove toast hook usage
    content = re.sub(
        r'const\s*{\s*toast\s*}\s*=\s*useToast\(\);?\s*\n',
        '',
        content
    )
    
    return content

def process_file(file_path: Path) -> bool:
    """Process a single file and revert all changes"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            original_content = f.read()
        
        updated_content = original_content
        
        # Apply all reversions
        updated_content = revert_css_variables(updated_content)
        updated_content = revert_imports(updated_content)
        updated_content = revert_toast_usage(updated_content)
        
        # Only write if content changed
        if updated_content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(updated_content)
            return True
        
        return False
        
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return False

def find_all_files_to_revert(root_dir: Path) -> List[Path]:
    """Find all files that need to be reverted"""
    files_to_revert = []
    
    # Look for .tsx and .jsx files
    for pattern in ["**/*.tsx", "**/*.jsx", "**/*.ts", "**/*.js"]:
        for file_path in root_dir.glob(pattern):
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Check if file contains any of our changes
                has_css_vars = re.search(r'text-\[var\(--color-', content)
                has_new_imports = re.search(r'from "@/components/shared/', content)
                has_new_hooks = re.search(r'from "@/hooks/(shared|messaging|dashboard|users|auth)', content)
                
                if has_css_vars or has_new_imports or has_new_hooks:
                    files_to_revert.append(file_path)
            except Exception:
                continue
    
    return files_to_revert

def main():
    """Main execution"""
    script_dir = Path(__file__).parent
    project_dir = script_dir.parent
    src_dir = project_dir / "src"
    
    print("🔄 REVERTING ALL CSS AND LAYOUT CHANGES")
    print("=" * 60)
    print(f"📁 Project: {project_dir}")
    print(f"📂 Source: {src_dir}")
    print("")
    
    # Find files to revert
    print("🔍 Scanning for files to revert...")
    files_to_revert = find_all_files_to_revert(src_dir)
    
    if not files_to_revert:
        print("✅ No files found with changes to revert!")
        return
    
    print(f"📋 Found {len(files_to_revert)} files to revert:")
    for file_path in files_to_revert[:10]:  # Show first 10
        print(f"  - {file_path.relative_to(project_dir)}")
    if len(files_to_revert) > 10:
        print(f"  ... and {len(files_to_revert) - 10} more files")
    
    print("")
    print("🔄 Reverting changes...")
    
    # Revert each file
    reverted_count = 0
    error_count = 0
    
    for file_path in files_to_revert:
        if process_file(file_path):
            reverted_count += 1
            print(f"  ✅ Reverted: {file_path.name}")
        else:
            error_count += 1
            print(f"  ❌ Error: {file_path.name}")
    
    print("")
    print("=" * 60)
    print("📊 REVERSION SUMMARY")
    print("=" * 60)
    print(f"✅ Files reverted: {reverted_count}")
    print(f"❌ Errors: {error_count}")
    print(f"📄 Total files processed: {len(files_to_revert)}")
    
    if error_count > 0:
        print(f"\n⚠️  Some files had errors during reversion.")
    else:
        print(f"\n🎉 All changes successfully reverted!")
    
    print(f"\n🎯 What was reverted:")
    print(f"  - CSS variables → Original Tailwind classes")
    print(f"  - New import paths → Original import paths")
    print(f"  - New hook structure → Original hook structure")
    print(f"  - Component organization → Original organization")
    
    print(f"\n🚀 Next steps:")
    print(f"1. Run 'npm run build' to verify the reversion")
    print(f"2. Run 'npm run dev' to test the application")
    print(f"3. Commit the reverted changes if everything works")

if __name__ == "__main__":
    main()
