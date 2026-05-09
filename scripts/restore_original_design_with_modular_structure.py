#!/usr/bin/env python3
"""
Restore Original Design with Modular Structure
Maps original design variables to the organized component structure
"""

import re
from pathlib import Path
from typing import Dict, List

# Design system mappings - Tailwind to CSS variables
DESIGN_MAPPINGS = {
    # Background colors
    r'bg-white': 'bg-[hsl(var(--background))]',
    r'bg-gray-50': 'bg-[hsl(var(--card))]',
    r'bg-gray-100': 'bg-[hsl(var(--muted))]',
    r'bg-gray-200': 'bg-[hsl(var(--muted)/0.5)]',
    
    # Text colors
    r'text-gray-900': 'text-[hsl(var(--foreground))]',
    r'text-gray-800': 'text-[hsl(var(--foreground))]',
    r'text-gray-700': 'text-[hsl(var(--foreground))]',
    r'text-gray-600': 'text-[hsl(var(--muted-foreground))]',
    r'text-gray-500': 'text-[hsl(var(--muted-foreground))]',
    r'text-gray-400': 'text-[hsl(var(--muted-foreground))]',
    
    # Border colors
    r'border-gray-200': 'border-[hsl(var(--border))]',
    r'border-gray-300': 'border-[hsl(var(--border))]',
    
    # Brand colors
    r'text-blue-600': 'text-[hsl(var(--primary))]',
    r'bg-blue-600': 'bg-[hsl(var(--primary))]',
    r'bg-blue-500': 'bg-[hsl(var(--primary))]',
    r'border-blue-500': 'border-[hsl(var(--primary))]',
    r'focus:border-blue-500': 'focus:border-[hsl(var(--primary))]',
    r'focus:ring-blue-500': 'focus:ring-[hsl(var(--primary))]',
    r'ring-blue-500': 'ring-[hsl(var(--primary))]',
    
    # Success colors
    r'text-green-600': 'text-[hsl(var(--success))]',
    r'bg-green-600': 'bg-[hsl(var(--success))]',
    r'text-green-500': 'text-[hsl(var(--success))]',
    
    # Danger colors
    r'text-red-600': 'text-[hsl(var(--destructive))]',
    r'bg-red-600': 'bg-[hsl(var(--destructive))]',
    
    # Hover states
    r'hover:bg-gray-50': 'hover:bg-[hsl(var(--muted))]',
    r'hover:bg-gray-100': 'hover:bg-[hsl(var(--muted)/0.5)]',
    r'hover:bg-blue-50': 'hover:bg-[hsl(var(--primary)/0.1)]',
    
    # Zuyd brand colors
    r'text-zuyd-blue': 'text-[var(--zuyd-blue)]',
    r'bg-zuyd-blue': 'bg-[var(--zuyd-blue)]',
    r'border-zuyd-blue': 'border-[var(--zuyd-blue)]',
    r'ring-zuyd-blue': 'ring-[var(--zuyd-blue)]',
    
    # Aura brand color
    r'text-aura-green': 'text-[var(--aura-green)]',
    r'bg-aura-green': 'bg-[var(--aura-green)]',
    r'ring-aura-green': 'ring-[var(--aura-green)]',
}

def apply_design_system(content: str) -> str:
    """Apply design system CSS variables to content"""
    updated_content = content
    
    # Apply design mappings within className attributes
    for tailwind_class, css_variable in DESIGN_MAPPINGS.items():
        # Replace in className attributes
        pattern = rf'className=[\'"]([^\'"]*{tailwind_class}[^\'"]*)[\'"]'
        matches = re.finditer(pattern, updated_content)
        
        for match in matches:
            original_classes = match.group(1)
            updated_classes = re.sub(tailwind_class, css_variable, original_classes)
            updated_content = updated_content.replace(
                match.group(0), 
                f'className="{updated_classes}"'
            )
    
    return updated_content

def process_file(file_path: Path) -> bool:
    """Process a single file and apply design system"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            original_content = f.read()
        
        updated_content = apply_design_system(original_content)
        
        # Only write if content changed
        if updated_content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(updated_content)
            return True
        
        return False
        
    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return False

def find_component_files(root_dir: Path) -> List[Path]:
    """Find all component files that need design system applied"""
    component_files = []
    
    # Look for component files in organized structure
    patterns = [
        "components/**/*.tsx",
        "components/**/*.jsx",
        "app/**/*.tsx", 
        "app/**/*.jsx",
        "hooks/**/*.tsx",
        "hooks/**/*.jsx"
    ]
    
    for pattern in patterns:
        for file_path in root_dir.glob(pattern):
            # Skip certain files that don't need styling
            skip_patterns = [
                'node_modules',
                '.next',
                'test',
                'spec',
                '__tests__'
            ]
            
            if any(skip in str(file_path) for skip in skip_patterns):
                continue
                
            component_files.append(file_path)
    
    return component_files

def main():
    """Main execution"""
    script_dir = Path(__file__).parent
    project_dir = script_dir.parent
    src_dir = project_dir / "src"
    
    print("🎨 Restoring Original Design with Modular Structure")
    print("=" * 60)
    print(f"📁 Project: {project_dir}")
    print(f"📂 Source: {src_dir}")
    print("")
    
    # Find component files
    print("🔍 Scanning for component files...")
    component_files = find_component_files(src_dir)
    
    if not component_files:
        print("✅ No component files found!")
        return
    
    print(f"📋 Found {len(component_files)} component files:")
    for file_path in component_files[:10]:  # Show first 10
        print(f"  - {file_path.relative_to(project_dir)}")
    if len(component_files) > 10:
        print(f"  ... and {len(component_files) - 10} more files")
    
    print("")
    print("🎨 Applying original design system...")
    
    # Process each file
    updated_count = 0
    error_count = 0
    
    for file_path in component_files:
        if process_file(file_path):
            updated_count += 1
            print(f"  ✅ Updated: {file_path.name}")
        else:
            error_count += 1
            print(f"  ⏭️  No changes: {file_path.name}")
    
    print("")
    print("=" * 60)
    print("📊 DESIGN RESTORATION SUMMARY")
    print("=" * 60)
    print(f"✅ Files updated: {updated_count}")
    print(f"⏭️  No changes needed: {len(component_files) - updated_count}")
    print(f"❌ Errors: {error_count}")
    print(f"📄 Total files processed: {len(component_files)}")
    
    if error_count > 0:
        print(f"\n⚠️  Some files had errors during processing.")
    else:
        print(f"\n🎉 Original design successfully restored!")
    
    print(f"\n🎯 What was restored:")
    print(f"  - Original CSS variable mappings")
    print(f"  - Zuyd brand colors")
    print(f"  - Aura brand colors")
    print(f"  - Design system tokens")
    print(f"  - Modular structure maintained")
    
    print(f"\n🚀 Next steps:")
    print(f"1. Run 'npm run dev' to see your dashboard")
    print(f"2. Verify the design looks correct")
    print(f"3. Test all functionality")

if __name__ == "__main__":
    main()
