#!/usr/bin/env python3
"""
Automatic Component Updater for Admin App
Updates all React components to use new global CSS variables and layout system
"""

import os
import re
import json
from pathlib import Path
from typing import Dict, List, Tuple

# CSS Variable Mappings
CSS_MAPPINGS = {
    # Text colors
    r'text-gray-50': 'text-[var(--color-text-primary)]',
    r'text-gray-100': 'text-[var(--color-text-primary)]',
    r'text-gray-200': 'text-[var(--color-text-secondary)]',
    r'text-gray-300': 'text-[var(--color-text-secondary)]',
    r'text-gray-400': 'text-[var(--color-text-secondary)]',
    r'text-gray-500': 'text-[var(--color-text-secondary)]',
    r'text-gray-600': 'text-[var(--color-text-secondary)]',
    r'text-gray-700': 'text-[var(--color-text-primary)]',
    r'text-gray-800': 'text-[var(--color-text-primary)]',
    r'text-gray-900': 'text-[var(--color-text-primary)]',
    r'text-gray-950': 'text-[var(--color-text-primary)]',
    
    # Background colors
    r'bg-white': 'bg-[var(--color-canvas)]',
    r'bg-gray-50': 'bg-[var(--color-surface)]',
    r'bg-gray-100': 'bg-[var(--color-surface)]',
    r'bg-gray-200': 'bg-[var(--color-surface-2)]',
    r'bg-gray-300': 'bg-[var(--color-surface-3)]',
    r'bg-gray-900': 'bg-[var(--color-surface-3)]',
    r'bg-gray-950': 'bg-[var(--color-surface-3)]',
    r'bg-black': 'bg-[var(--color-canvas)]',
    
    # Border colors
    r'border-gray-200': 'border-[var(--color-border)]',
    r'border-gray-300': 'border-[var(--color-border)]',
    r'border-gray-400': 'border-[var(--color-border)]',
    r'border-gray-500': 'border-[var(--color-border)]',
    r'border-gray-700': 'border-[var(--color-border)]',
    r'border-gray-800': 'border-[var(--color-border)]',
    
    # Semantic colors
    r'text-blue-600': 'text-[var(--color-brand)]',
    r'text-green-600': 'text-[var(--color-success)]',
    r'text-red-600': 'text-[var(--color-danger)]',
    r'text-orange-600': 'text-[var(--color-warning)]',
    r'text-purple-600': 'text-[var(--color-tier-pro)]',
    
    r'bg-blue-600': 'bg-[var(--color-brand)]',
    r'bg-green-600': 'bg-[var(--color-success)]',
    r'bg-red-600': 'bg-[var(--color-danger)]',
    r'bg-orange-600': 'bg-[var(--color-warning)]',
    
    # Shadcn UI colors
    r'bg-card': 'bg-[var(--color-surface)]',
    r'text-card-foreground': 'text-[var(--color-text-primary)]',
    r'bg-muted': 'bg-[var(--color-surface-2)]',
    r'text-muted-foreground': 'text-[var(--color-text-tertiary)]',
    r'bg-accent': 'bg-[var(--color-surface-2)]',
    r'text-accent-foreground': 'text-[var(--color-text-primary)]',
    r'bg-popover': 'bg-[var(--color-surface)]',
    r'text-popover-foreground': 'text-[var(--color-text-primary)]',
    r'border-border': 'border-[var(--color-border)]',
    r'bg-input': 'bg-[var(--color-surface)]',
    r'ring-ring': 'ring-[var(--color-brand)]',
    
    # Foreground/background
    r'bg-background': 'bg-[var(--color-canvas)]',
    r'text-foreground': 'text-[var(--color-text-primary)]',
    r'text-primary': 'text-[var(--color-text-primary)]',
    r'text-secondary': 'text-[var(--color-text-secondary)]',
    
    # Special cases
    r'hover:bg-gray-50': 'hover:bg-[var(--color-surface)]',
    r'hover:bg-gray-100': 'hover:bg-[var(--color-surface)]',
    r'hover:bg-gray-200': 'hover:bg-[var(--color-surface-2)]',
    r'focus:border-blue-500': 'focus:border-[var(--color-brand)]',
    r'focus:ring-blue-500': 'focus:ring-[var(--color-brand)]',
    r'focus:ring-blue-600': 'focus:ring-[var(--color-brand)]',
    r'ring-blue-500': 'ring-[var(--color-brand)]',
    r'ring-blue-600': 'ring-[var(--color-brand)]',
}

# Import path updates
IMPORT_UPDATES = {
    r'from "@/components/theme-provider"': 'from "@/components/shared/providers/theme-provider"',
    r'from "@/components/language-provider"': 'from "@/components/shared/providers/language-provider"',
    r'from "@/components/error-boundary"': 'from "@/components/shared/providers/error-boundary"',
    r'from "@/components/aura-logo"': 'from "@/components/shared/utils/aura-logo"',
    r'from "@/hooks/use-toast"': 'from "@/hooks/shared"',
    r'from "@/hooks/use-mobile"': 'from "@/hooks/shared"',
    r'from "@/hooks/use-debounce"': 'from "@/hooks/shared"',
    r'from "@/hooks/dashboard/': 'from "@/hooks/dashboard"',
    r'from "@/hooks/users/': 'from "@/hooks/users"',
    r'from "@/hooks/auth/': 'from "@/hooks/auth"',
    r'from "@/hooks/messaging/': 'from "@/hooks/messaging"',
    r'from "@/hooks/video/': 'from "@/hooks/video"',
    r'from "@/hooks/ai/': 'from "@/hooks/ai"',
    r'from "@/hooks/files/': 'from "@/hooks/files"',
}

class ComponentUpdater:
    def __init__(self, root_dir: str):
        self.root_dir = Path(root_dir)
        self.updated_files = []
        self.errors = []
        
    def find_all_components(self) -> List[Path]:
        """Find all TypeScript/JavaScript React components"""
        components = []
        
        # Look for .tsx and .jsx files
        for pattern in ["**/*.tsx", "**/*.jsx"]:
            components.extend(self.root_dir.glob(pattern))
        
        # Filter out node_modules and other excluded directories
        excluded_dirs = {'node_modules', '.next', '.git', 'dist', 'build'}
        components = [
            comp for comp in components 
            if not any(excluded in str(comp) for excluded in excluded_dirs)
        ]
        
        return sorted(components)
    
    def update_css_classes(self, content: str) -> str:
        """Update Tailwind classes to CSS variables"""
        updated_content = content
        
        # Apply CSS mappings
        for old_class, new_class in CSS_MAPPINGS.items():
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
    
    def update_imports(self, content: str) -> str:
        """Update import paths"""
        updated_content = content
        
        for old_import, new_import in IMPORT_UPDATES.items():
            updated_content = re.sub(old_import, new_import, updated_content)
        
        return updated_content
    
    def update_toast_usage(self, content: str) -> str:
        """Update toast import and usage"""
        # Update import
        content = re.sub(
            r'import\s*{\s*toast\s*}\s*from\s*["\']@/hooks/shared["\']',
            'import { useToast } from "@/hooks/shared"',
            content
        )
        
        # Add toast hook usage if not present
        if 'toast(' in content and 'const { toast } = useToast()' not in content:
            # Find the component function
            func_match = re.search(r'(function\s+\w+\s*\([^)]*\)\s*{|const\s+\w+\s*=\s*\([^)]*\)\s*=>\s*{)', content)
            if func_match:
                func_start = func_match.end()
                # Insert toast hook after function declaration
                content = (
                    content[:func_start] + 
                    '\n  const { toast } = useToast();' + 
                    content[func_start:]
                )
        
        return content
    
    def process_file(self, file_path: Path) -> bool:
        """Process a single component file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                original_content = f.read()
            
            updated_content = original_content
            
            # Apply all updates
            updated_content = self.update_css_classes(updated_content)
            updated_content = self.update_imports(updated_content)
            updated_content = self.update_toast_usage(updated_content)
            
            # Only write if content changed
            if updated_content != original_content:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(updated_content)
                return True
            
            return False
            
        except Exception as e:
            self.errors.append(f"Error processing {file_path}: {str(e)}")
            return False
    
    def generate_report(self) -> Dict:
        """Generate update report"""
        return {
            'updated_files': self.updated_files,
            'errors': self.errors,
            'total_files': len(self.updated_files) + len(self.errors),
            'css_mappings_applied': len(CSS_MAPPINGS),
            'import_updates_applied': len(IMPORT_UPDATES)
        }
    
    def run(self) -> Dict:
        """Run the update process"""
        print("🚀 Starting component update process...")
        
        # Find all components
        components = self.find_all_components()
        print(f"📁 Found {len(components)} component files")
        
        # Process each component
        for i, component in enumerate(components, 1):
            print(f"⚙️  Processing {i}/{len(components)}: {component.name}")
            
            if self.process_file(component):
                self.updated_files.append(str(component))
                print(f"  ✅ Updated: {component.name}")
            else:
                print(f"  ⏭️  No changes needed: {component.name}")
        
        # Generate report
        report = self.generate_report()
        
        # Print summary
        print("\n" + "="*60)
        print("📊 UPDATE SUMMARY")
        print("="*60)
        print(f"✅ Files updated: {len(report['updated_files'])}")
        print(f"❌ Errors: {len(report['errors'])}")
        print(f"📄 Total files processed: {report['total_files']}")
        print(f"🎨 CSS mappings applied: {report['css_mappings_applied']}")
        print(f"📦 Import updates applied: {report['import_updates_applied']}")
        
        if report['errors']:
            print("\n❌ ERRORS:")
            for error in report['errors']:
                print(f"  - {error}")
        
        if report['updated_files']:
            print(f"\n✅ UPDATED FILES:")
            for file in report['updated_files'][:10]:  # Show first 10
                print(f"  - {file}")
            if len(report['updated_files']) > 10:
                print(f"  ... and {len(report['updated_files']) - 10} more files")
        
        return report

def main():
    """Main execution"""
    # Get the directory where script is located (admin-app)
    script_dir = Path(__file__).parent
    
    # Run the updater
    updater = ComponentUpdater(str(script_dir))
    report = updater.run()
    
    # Save report to file
    report_file = script_dir / "update_report.json"
    with open(report_file, 'w') as f:
        json.dump(report, f, indent=2)
    
    print(f"\n📄 Detailed report saved to: {report_file}")
    
    if report['errors']:
        print(f"\n⚠️  Some files had errors. Please check the report.")
    else:
        print(f"\n🎉 All components updated successfully!")

if __name__ == "__main__":
    main()
