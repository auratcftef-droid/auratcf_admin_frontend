#!/usr/bin/env python3
"""
Fix Language Provider Import Issues
Updates all incorrect language-provider imports to use the correct path
"""

import re
from pathlib import Path

def fix_language_provider_imports(content: str) -> str:
    """Fix language provider import paths"""
    
    # Fix various incorrect import patterns
    fixes = [
        # Relative imports
        (r'from "\.\./components/language-provider"', 'from "@/components/shared/providers/language-provider"'),
        (r'from "\.\./language-provider"', 'from "@/components/shared/providers/language-provider"'),
        (r'from "\./language-provider"', 'from "@/components/shared/providers/language-provider"'),
        (r'from "components/language-provider"', 'from "@/components/shared/providers/language-provider"'),
        (r'from "@/components/language-provider"', 'from "@/components/shared/providers/language-provider"'),
        
        # Hook imports
        (r'from "\.\./hooks/useLanguage"', 'from "@/hooks/shared"'),
        (r'from "\./hooks/useLanguage"', 'from "@/hooks/shared"'),
        (r'from "@/hooks/useLanguage"', 'from "@/hooks/shared"'),
        (r'from "@/components/useLanguage"', 'from "@/hooks/shared"'),
    ]
    
    updated_content = content
    
    for old_pattern, new_pattern in fixes:
        updated_content = re.sub(old_pattern, new_pattern, updated_content)
    
    return updated_content

def find_files_with_language_provider_issues(root_dir: Path) -> list:
    """Find all files with language provider import issues"""
    files_with_issues = []
    
    # Look for .tsx and .jsx files
    for pattern in ["**/*.tsx", "**/*.jsx", "**/*.ts", "**/*.js"]:
        for file_path in root_dir.glob(pattern):
            try:
                with open(file_path, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Check for problematic import patterns
                problematic_patterns = [
                    r'from "\.\./components/language-provider"',
                    r'from "\.\./language-provider"',
                    r'from "\./language-provider"',
                    r'from "components/language-provider"',
                    r'from "@/components/language-provider"',
                    r'from "\.\./hooks/useLanguage"',
                    r'from "\./hooks/useLanguage"',
                    r'from "@/hooks/useLanguage"',
                    r'from "@/components/useLanguage"',
                ]
                
                for pattern in problematic_patterns:
                    if re.search(pattern, content):
                        files_with_issues.append(file_path)
                        break
            except Exception:
                continue
    
    return files_with_issues

def fix_file(file_path: Path) -> tuple[bool, str]:
    """Fix a single file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            original_content = f.read()
        
        fixed_content = fix_language_provider_imports(original_content)
        
        if fixed_content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(fixed_content)
            return True, f"Fixed language provider imports in {file_path.name}"
        else:
            return False, f"No language provider issues found in {file_path.name}"
            
    except Exception as e:
        return False, f"Error fixing {file_path.name}: {str(e)}"

def main():
    """Main execution"""
    script_dir = Path(__file__).parent
    project_dir = script_dir.parent
    src_dir = project_dir / "src"
    
    print("🔧 Fixing Language Provider Import Issues")
    print("========================================")
    print(f"📁 Project: {project_dir}")
    print(f"📂 Source: {src_dir}")
    print("")
    
    # Find files with issues
    print("🔍 Scanning for files with language provider import issues...")
    files_with_issues = find_files_with_language_provider_issues(src_dir)
    
    if not files_with_issues:
        print("✅ No files with language provider import issues found!")
        return
    
    print(f"📋 Found {len(files_with_issues)} files with language provider import issues:")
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
    print("="*60)
    print("📊 FIX SUMMARY")
    print("="*60)
    print(f"✅ Files fixed: {fixed_count}")
    print(f"❌ Errors: {error_count}")
    print(f"📄 Total files processed: {len(files_with_issues)}")
    
    if error_count > 0:
        print(f"\n⚠️  Some files had errors. Please check them manually.")
    else:
        print(f"\n🎉 All language provider import issues fixed successfully!")

if __name__ == "__main__":
    main()
