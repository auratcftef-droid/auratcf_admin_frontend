#!/usr/bin/env python3
"""
Fix Nested CSS Variables Issue
Fixes malformed CSS variables created by the update script
"""

import re
from pathlib import Path
from typing import List, Tuple

def fix_nested_css_variables(content: str) -> str:
    """Fix nested CSS variable patterns"""
    
    # Fix the nested variable patterns
    fixes = [
        # Text variables
        (r'text-\[var\(--color-text-\[var\(--color-text-([^)]+)\)\]\)\]', r'text-[var(--color-text-\1)]'),
        (r'text-\[var\(--color-\[var\(--color-text-([^)]+)\)\]\)\]', r'text-[var(--color-text-\1)]'),
        
        # Background variables
        (r'bg-\[var\(--color-\[var\(--color-([^)]+)\)\]\)\]', r'bg-[var(--color-\1)]'),
        (r'bg-\[var\(--color-surface-\[var\(--color-([^)]+)\)\]\)\]', r'bg-[var(--color-surface-\1)]'),
        
        # Border variables
        (r'border-\[var\(--color-\[var\(--color-([^)]+)\)\]\)\]', r'border-[var(--color-\1)]'),
        
        # Ring variables
        (r'ring-\[var\(--color-\[var\(--color-([^)]+)\)\]\)\]', r'ring-[var(--color-\1)]'),
        
        # Focus states
        (r'focus:border-\[var\(--color-\[var\(--color-([^)]+)\)\]\)\]', r'focus:border-[var(--color-\1)]'),
        (r'focus:ring-\[var\(--color-\[var\(--color-([^)]+)\)\]\]', r'focus:ring-[var(--color-\1)]'),
        (r'hover:bg-\[var\(--color-\[var\(--color-([^)]+)\)\]\]\]', r'hover:bg-[var(--color-\1)]'),
        (r'hover:text-\[var\(--color-\[var\(--color-([^)]+)\)\]\]\]', r'hover:text-[var(--color-\1)]'),
    ]
    
    updated_content = content
    
    for pattern, replacement in fixes:
        updated_content = re.sub(pattern, replacement, updated_content)
    
    return updated_content

def find_files_with_nested_variables(root_dir: Path) -> List[Path]:
    """Find all files that contain nested CSS variables"""
    files_with_issues = []
    
    # Look for .tsx and .jsx files
    for pattern in ["**/*.tsx", "**/*.jsx", "**/*.ts", "**/*.js"]:
        for file_path in root_dir.glob(pattern):
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Check for nested variable patterns
                if re.search(r'text-\[var\(--color-text-\[var\(--color-', content):
                    files_with_issues.append(file_path)
            except Exception:
                continue
    
    return files_with_issues

def fix_file(file_path: Path) -> Tuple[bool, str]:
    """Fix a single file and return success status and message"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            original_content = f.read()
        
        fixed_content = fix_nested_css_variables(original_content)
        
        if fixed_content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(fixed_content)
            return True, f"Fixed nested variables in {file_path.name}"
        else:
            return False, f"No nested variables found in {file_path.name}"
            
    except Exception as e:
        return False, f"Error fixing {file_path.name}: {str(e)}"

def main():
    """Main execution"""
    script_dir = Path(__file__).parent
    project_dir = script_dir.parent
    src_dir = project_dir / "src"
    
    print("🔧 Fixing Nested CSS Variables")
    print("==============================")
    print(f"📁 Project: {project_dir}")
    print(f"📂 Source: {src_dir}")
    print("")
    
    # Find files with issues
    print("🔍 Scanning for files with nested CSS variables...")
    files_with_issues = find_files_with_nested_variables(src_dir)
    
    if not files_with_issues:
        print("✅ No files with nested CSS variables found!")
        return
    
    print(f"📋 Found {len(files_with_issues)} files with nested CSS variables:")
    for file_path in files_with_issues[:10]:  # Show first 10
        print(f"  - {file_path.relative_to(project_dir)}")
    if len(files_with_issues) > 10:
        print(f"  ... and {len(files_with_issues) - 10} more files")
    
    print("")
    print("🛠️  Fixing files...")
    
    # Fix each file
    fixed_count = 0
    error_count = 0
    
    for file_path in files_with_issues:
        success, message = fix_file(file_path)
        if success:
            fixed_count += 1
            print(f"  ✅ {message}")
        else:
            if "Error" in message:
                error_count += 1
                print(f"  ❌ {message}")
            else:
                print(f"  ⏭️  {message}")
    
    print("")
    print("="*50)
    print("📊 FIX SUMMARY")
    print("="*50)
    print(f"✅ Files fixed: {fixed_count}")
    print(f"❌ Errors: {error_count}")
    print(f"📄 Total files processed: {len(files_with_issues)}")
    
    if error_count > 0:
        print(f"\n⚠️  Some files had errors. Please check them manually.")
    else:
        print(f"\n🎉 All nested CSS variables fixed successfully!")
    
    print(f"\n🎯 Next steps:")
    print(f"1. Run 'npm run build' to verify the fix")
    print(f"2. Run 'npm run dev' to test the application")

if __name__ == "__main__":
    main()
