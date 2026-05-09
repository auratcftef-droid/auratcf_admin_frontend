#!/usr/bin/env python3
"""
Deep CSS Search - Find any remaining nested CSS patterns
"""

import re
from pathlib import Path

def find_all_nested_patterns(root_dir: Path):
    """Find all nested CSS patterns in all files"""
    nested_patterns = []
    
    # Define all possible nested patterns
    patterns = [
        r'text-\[var\(--color-text-\[var\(--color-',
        r'bg-\[var\(--color-\[var\(--color-',
        r'border-\[var\(--color-\[var\(--color-',
        r'ring-\[var\(--color-\[var\(--color-',
        r'hover:bg-\[var\(--color-\[var\(--color-',
        r'hover:text-\[var\(--color-\[var\(--color-',
        r'focus:border-\[var\(--color-\[var\(--color-',
        r'focus:ring-\[var\(--color-\[var\(--color-',
    ]
    
    # Search all file types
    file_extensions = ['*.tsx', '*.jsx', '*.ts', '*.js', '*.css', '*.scss']
    
    for ext in file_extensions:
        for file_path in root_dir.rglob(ext):
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Check each pattern
                for pattern in patterns:
                    matches = re.findall(pattern, content)
                    if matches:
                        nested_patterns.append({
                            'file': str(file_path.relative_to(root_dir)),
                            'pattern': pattern,
                            'count': len(matches)
                        })
            except Exception as e:
                print(f"Error reading {file_path}: {e}")
    
    return nested_patterns

def main():
    script_dir = Path(__file__).parent
    project_dir = script_dir.parent
    
    print("🔍 Deep CSS Pattern Search")
    print("========================")
    print(f"📁 Searching: {project_dir}")
    print("")
    
    nested_patterns = find_all_nested_patterns(project_dir)
    
    if not nested_patterns:
        print("✅ No nested CSS patterns found!")
        return
    
    print(f"🚨 Found {len(nested_patterns)} files with nested CSS patterns:")
    print("")
    
    # Group by file
    files_with_issues = {}
    for item in nested_patterns:
        file_path = item['file']
        if file_path not in files_with_issues:
            files_with_issues[file_path] = []
        files_with_issues[file_path].append(item)
    
    for file_path, issues in files_with_issues.items():
        print(f"📄 {file_path}:")
        for issue in issues:
            print(f"  - Pattern: {issue['pattern']} ({issue['count']} occurrences)")
        print("")
    
    print(f"📊 Summary: {len(nested_patterns)} total nested patterns in {len(files_with_issues)} files")

if __name__ == "__main__":
    main()
