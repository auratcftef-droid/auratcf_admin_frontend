#!/usr/bin/env python3
"""
UI Components Updater for Admin App
Specifically updates shadcn/ui components to use new CSS variables
"""

import os
import re
from pathlib import Path

# UI Component specific mappings
UI_MAPPINGS = {
    # Card component
    r'"bg-card text-card-foreground flex flex-col gap-6 border py-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-zuyd-hover"': 
        '"bg-[var(--color-surface)] text-[var(--color-text-primary)] flex flex-col gap-6 border border-[var(--color-border)] py-6 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md"',
    
    # Button variants
    r'bg-primary text-primary-foreground': 'bg-[var(--color-brand)] text-[var(--color-primary-foreground)]',
    r'bg-secondary text-secondary-foreground': 'bg-[var(--color-surface-2)] text-[var(--color-text-primary)]',
    r'bg-destructive text-destructive-foreground': 'bg-[var(--color-danger)] text-[var(--color-destructive-foreground)]',
    r'bg-muted text-muted-foreground': 'bg-[var(--color-surface-2)] text-[var(--color-text-tertiary)]',
    r'bg-accent text-accent-foreground': 'bg-[var(--color-surface-2)] text-[var(--color-text-primary)]',
    
    # Input styles
    r'bg-background text-foreground': 'bg-[var(--color-surface)] text-[var(--color-text-primary)]',
    r'border-input': 'border-[var(--color-border)]',
    r'ring-ring': 'ring-[var(--color-brand)]',
    r'focus:ring-2': 'focus:ring-2',
    r'focus:ring-offset-2': 'focus:ring-offset-2',
    r'focus:ring-offset-background': 'focus:ring-offset-[var(--color-canvas)]',
    
    # Select dropdown
    r'bg-popover text-popover-foreground': 'bg-[var(--color-surface)] text-[var(--color-text-primary)]',
    
    # Alert styles
    r'border-l-4 border-blue-500': 'border-l-4 border-[var(--color-brand)]',
    r'border-l-4 border-green-500': 'border-l-4 border-[var(--color-success)]',
    r'border-l-4 border-red-500': 'border-l-4 border-[var(--color-danger)]',
    r'border-l-4 border-yellow-500': 'border-l-4 border-[var(--color-warning)]',
    
    # Badge styles
    r'bg-blue-100 text-blue-800': 'bg-[var(--color-brand-soft)] text-[var(--color-brand)]',
    r'bg-green-100 text-green-800': 'bg-[var(--color-success-soft)] text-[var(--color-success)]',
    r'bg-red-100 text-red-800': 'bg-[var(--color-danger-soft)] text-[var(--color-danger)]',
    r'bg-yellow-100 text-yellow-800': 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]',
    
    # Table styles
    r'border-b': 'border-b border-[var(--color-border)]',
    r'hover:bg-muted/50': 'hover:bg-[var(--color-surface-2)]',
}

class UIComponentUpdater:
    def __init__(self, root_dir: str):
        self.root_dir = Path(root_dir)
        self.ui_dir = self.root_dir / "src" / "components" / "ui"
        self.updated_files = []
        self.errors = []
    
    def find_ui_components(self) -> List[Path]:
        """Find all UI component files"""
        if not self.ui_dir.exists():
            print(f"❌ UI directory not found: {self.ui_dir}")
            return []
        
        components = list(self.ui_dir.glob("*.tsx")) + list(self.ui_dir.glob("*.ts"))
        return sorted(components)
    
    def update_ui_component(self, content: str) -> str:
        """Update UI component with new CSS variables"""
        updated_content = content
        
        # Apply UI-specific mappings
        for old_style, new_style in UI_MAPPINGS.items():
            updated_content = updated_content.replace(old_style, new_style)
        
        # Update cn() function calls
        updated_content = self.update_cn_calls(updated_content)
        
        return updated_content
    
    def update_cn_calls(self, content: str) -> str:
        """Update cn() function calls with CSS variables"""
        # Find cn() function calls and update class names
        cn_pattern = r'cn\(([^)]+)\)'
        
        def replace_cn_classes(match):
            classes = match.group(1)
            # Apply CSS mappings to the classes inside cn()
            for old_class, new_class in CSS_MAPPINGS.items():
                classes = re.sub(old_class, new_class, classes)
            return f'cn({classes})'
        
        return re.sub(cn_pattern, replace_cn_classes, content)
    
    def process_file(self, file_path: Path) -> bool:
        """Process a single UI component file"""
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                original_content = f.read()
            
            updated_content = self.update_ui_component(original_content)
            
            # Only write if content changed
            if updated_content != original_content:
                with open(file_path, 'w', encoding='utf-8') as f:
                    f.write(updated_content)
                return True
            
            return False
            
        except Exception as e:
            self.errors.append(f"Error processing {file_path}: {str(e)}")
            return False
    
    def run(self) -> dict:
        """Run the UI component update process"""
        print("🎨 Starting UI component update process...")
        
        # Find all UI components
        components = self.find_ui_components()
        print(f"📁 Found {len(components)} UI component files")
        
        if not components:
            print("❌ No UI components found")
            return {'updated_files': [], 'errors': ['No UI components found']}
        
        # Process each component
        for i, component in enumerate(components, 1):
            print(f"⚙️  Processing {i}/{len(components)}: {component.name}")
            
            if self.process_file(component):
                self.updated_files.append(str(component))
                print(f"  ✅ Updated: {component.name}")
            else:
                print(f"  ⏭️  No changes needed: {component.name}")
        
        # Print summary
        print("\n" + "="*60)
        print("🎨 UI COMPONENT UPDATE SUMMARY")
        print("="*60)
        print(f"✅ Files updated: {len(self.updated_files)}")
        print(f"❌ Errors: {len(self.errors)}")
        
        if self.errors:
            print("\n❌ ERRORS:")
            for error in self.errors:
                print(f"  - {error}")
        
        if self.updated_files:
            print(f"\n✅ UPDATED UI FILES:")
            for file in self.updated_files:
                print(f"  - {file}")
        
        return {
            'updated_files': self.updated_files,
            'errors': self.errors
        }

def main():
    """Main execution"""
    script_dir = Path(__file__).parent
    
    updater = UIComponentUpdater(str(script_dir))
    report = updater.run()
    
    if report['errors']:
        print(f"\n⚠️  Some UI components had errors.")
    else:
        print(f"\n🎉 All UI components updated successfully!")

if __name__ == "__main__":
    main()
