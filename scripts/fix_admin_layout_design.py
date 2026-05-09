#!/usr/bin/env python3
"""
Fix Admin Layout Design
Specifically fixes the admin layout to use the proper design system
"""

import re
from pathlib import Path

def fix_admin_layout():
    """Fix the admin layout file specifically"""
    layout_file = Path("/home/gotti/Desktop/final defense./admin-app/src/app/(admin)/layout.tsx")
    
    try:
        with open(layout_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Fix background colors
        content = re.sub(r'bg-white', 'bg-[hsl(var(--background))]', content)
        content = re.sub(r'bg-gray-50', 'bg-[hsl(var(--muted))]', content)
        content = re.sub(r'bg-gray-100', 'bg-[hsl(var(--muted))]', content)
        
        # Fix text colors
        content = re.sub(r'text-gray-900', 'text-[hsl(var(--foreground))]', content)
        content = re.sub(r'text-gray-800', 'text-[hsl(var(--foreground))]', content)
        content = re.sub(r'text-gray-600', 'text-[hsl(var(--muted-foreground))]', content)
        content = re.sub(r'text-gray-500', 'text-[hsl(var(--muted-foreground))]', content)
        
        # Fix border colors
        content = re.sub(r'border-gray-200', 'border-[hsl(var(--border))]', content)
        content = re.sub(r'border-gray-300', 'border-[hsl(var(--border))]', content)
        
        # Fix hover states
        content = re.sub(r'hover:bg-gray-50', 'hover:bg-[hsl(var(--muted))]', content)
        content = re.sub(r'hover:bg-gray-100', 'hover:bg-[hsl(var(--muted))]', content)
        content = re.sub(r'hover:text-gray-900', 'hover:text-[hsl(var(--foreground))]', content)
        
        # Fix active states
        content = re.sub(r'bg-gray-100 text-gray-900', 'bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]', content)
        
        # Fix any remaining hardcoded colors
        content = re.sub(r'text-blue-600', 'text-[hsl(var(--primary))]', content)
        content = re.sub(r'bg-blue-600', 'bg-[hsl(var(--primary))]', content)
        
        # Fix the main container background
        content = re.sub(r'bg-\[hsl\(var\(--card\)\)\]', 'bg-[hsl(var(--background))]', content)
        
        with open(layout_file, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print("✅ Admin layout design fixed!")
        return True
        
    except Exception as e:
        print(f"❌ Error fixing admin layout: {e}")
        return False

def fix_dashboard_page():
    """Fix the dashboard page specifically"""
    dashboard_file = Path("/home/gotti/Desktop/final defense./admin-app/src/app/(admin)/dashboard/page.tsx")
    
    try:
        with open(dashboard_file, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Ensure it uses proper design system
        content = re.sub(r'bg-white', 'bg-[hsl(var(--background))]', content)
        content = re.sub(r'bg-gray-50', 'bg-[hsl(var(--card))]', content)
        content = re.sub(r'text-gray-900', 'text-[hsl(var(--foreground))]', content)
        content = re.sub(r'text-gray-600', 'text-[hsl(var(--muted-foreground))]', content)
        content = re.sub(r'border-gray-200', 'border-[hsl(var(--border))]', content)
        
        with open(dashboard_file, 'w', encoding='utf-8') as f:
            f.write(content)
        
        print("✅ Dashboard page design fixed!")
        return True
        
    except Exception as e:
        print(f"❌ Error fixing dashboard page: {e}")
        return False

def main():
    print("🔧 Fixing Admin Layout Design")
    print("=" * 40)
    
    # Fix admin layout
    layout_fixed = fix_admin_layout()
    
    # Fix dashboard page
    dashboard_fixed = fix_dashboard_page()
    
    print("")
    print("📊 Summary:")
    print(f"Admin Layout: {'✅ Fixed' if layout_fixed else '❌ Failed'}")
    print(f"Dashboard Page: {'✅ Fixed' if dashboard_fixed else '❌ Failed'}")
    
    if layout_fixed and dashboard_fixed:
        print("\n🎉 Admin design system restored!")
        print("🚀 Restart your dev server to see the changes")

if __name__ == "__main__":
    main()
