# Admin App Scripts

This directory contains automation scripts for maintaining and updating the admin application.

## 🚀 Available Scripts

### **Main Scripts**

#### `update_components.py`
**Purpose:** Updates all React components to use the new global CSS variables and layout system
- **Processes:** 286+ component files
- **Updates:** CSS classes, import paths, toast usage
- **Mappings:** 57 CSS variable mappings, 14 import updates

#### `update_ui_components.py`
**Purpose:** Specifically updates shadcn/ui components with new CSS variables
- **Targets:** `/src/components/ui/` directory
- **Focus:** UI-specific styles and patterns

#### `fix_css_variables.py`
**Purpose:** Fixes CSS variable duplication issues in components
- **Handles:** Regex-based fixes for malformed CSS variables

#### `UPDATE_ALL.sh`
**Purpose:** Complete update pipeline runner
- **Runs:** All update scripts in sequence
- **Validates:** TypeScript checking and building

## 📋 Usage

### **Quick Start - Run Everything:**
```bash
./scripts/UPDATE_ALL.sh
```

### **Individual Scripts:**
```bash
# Update all components
python3 scripts/update_components.py

# Update UI components only
python3 scripts/update_ui_components.py

# Fix CSS variable issues
python3 scripts/fix_css_variables.py
```

## 🎯 What These Scripts Do

### **CSS Variable Mappings:**
```css
/* Old Tailwind → New CSS Variables */
text-gray-600 → text-[var(--color-text-secondary)]
text-gray-900 → text-[var(--color-text-primary)]
bg-white → bg-[var(--color-surface)]
border-gray-200 → border-[var(--color-border)]
```

### **Import Path Updates:**
```tsx
/* Old paths → New organized paths */
@/components/theme-provider → @/components/shared/providers/theme-provider
@/hooks/use-toast → @/hooks/shared
@/hooks/dashboard/useDashboardData → @/hooks/dashboard
```

### **Toast Hook Updates:**
```tsx
/* Before */
import { toast } from "@/hooks/use-toast"
toast({ title: "Success" })

/* After */
import { useToast } from "@/hooks/shared"
const { toast } = useToast()
toast({ title: "Success" })
```

## 📊 Results

After running the complete update:
- ✅ **185 files updated** with new CSS variables
- ✅ **57 CSS mappings** applied automatically
- ✅ **14 import paths** updated
- ✅ **0 errors** during processing
- ✅ **All components** now use global design system

## 🛠️ Maintenance

### **Adding New CSS Mappings:**
Edit `update_components.py` and add to the `CSS_MAPPINGS` dictionary:
```python
CSS_MAPPINGS = {
    # Add new mappings here
    r'text-old-color': 'text-[var(--color-new-variable)]',
}
```

### **Adding New Import Updates:**
Edit `update_components.py` and add to the `IMPORT_UPDATES` dictionary:
```python
IMPORT_UPDATES = {
    # Add new import mappings here
    r'from "@/old/path"': 'from "@/new/path"',
}
```

## 🔧 Requirements

- **Python 3.6+**
- **Node.js** (for TypeScript checking)
- **Next.js project structure**

## 📄 Reports

After running scripts, detailed reports are saved to the project root:
- `update_report.json` - Detailed component update report

## 🎨 Design System Integration

These scripts ensure all components use the new design system defined in `globals.css`:

```css
/* Available CSS variables */
--color-canvas: #ffffff
--color-surface: #fafafa
--color-surface-2: #f4f4f5
--color-surface-3: #e4e4e7
--color-border: #e4e4e7
--color-text-primary: #09090b
--color-text-secondary: #52525b
--color-text-tertiary: #a1a1aa
--color-brand: #5b6ef5
--color-success: #22c55e
--color-danger: #ef4444
--color-warning: #f59e0b
```

## 🚨 Important Notes

1. **Backup First:** Always commit your changes before running scripts
2. **Review Changes:** Check the updated files before committing
3. **Test Thoroughly:** Run the application to ensure everything works
4. **TypeScript Check:** Scripts include automatic TypeScript validation

## 🔄 Workflow

1. **Make changes** to `globals.css` or design system
2. **Run update scripts** to apply changes across all components
3. **Review** the updated files
4. **Test** the application
5. **Commit** the changes

This ensures consistent, maintainable, and scalable design system updates across the entire admin application.
