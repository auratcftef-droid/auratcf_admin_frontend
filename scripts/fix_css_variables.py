#!/usr/bin/env python3
"""
Fix CSS Variable Duplication Issues
"""

import re
from pathlib import Path

def fix_css_variables(content: str) -> str:
    """Fix duplicated CSS variable patterns"""
    
    # Fix the double variable issue
    content = re.sub(
        r'text-\[var\(--color-text-\[var\(--color-text-([^)]+)\)\)\]\]',
        r'text-[var(--color-text-\1)]',
        content
    )
    
    # Fix other similar patterns
    content = re.sub(
        r'bg-\[var\(--color-\[var\(--color-([^)]+)\)\)\]\]',
        r'bg-[var(--color-\1)]',
        content
    )
    
    return content

def fix_file(file_path: Path) -> bool:
    """Fix a single file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        fixed_content = fix_css_variables(content)
        
        if fixed_content != content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(fixed_content)
            return True
        return False
    except Exception as e:
        print(f"Error fixing {file_path}: {e}")
        return False

def main():
    """Main execution"""
    script_dir = Path(__file__).parent
    src_dir = script_dir / "src"
    
    # Find all TypeScript files
    tsx_files = list(src_dir.rglob("*.tsx"))
    ts_files = list(src_dir.rglob("*.ts"))
    
    all_files = tsx_files + ts_files
    fixed_count = 0
    
    print(f"🔧 Fixing CSS variable issues in {len(all_files)} files...")
    
    for file_path in all_files:
        if fix_file(file_path):
            fixed_count += 1
            print(f"  ✅ Fixed: {file_path.name}")
    
    print(f"\n🎉 Fixed {fixed_count} files!")

if __name__ == "__main__":
    main()
