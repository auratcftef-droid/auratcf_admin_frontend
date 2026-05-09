# Admin App Architectural Directives

This document outlines the mandatory architectural standards for the Aura Admin App. All future development and refactoring must strictly adhere to these 10 rules.

## 1. Page Files Are Dumb
A page file does one thing only—it imports and assembles. 
- **Rule**: No business logic, no data fetching, no inline styles, no complex JSX.
- **Threshold**: If a page file exceeds 30 lines, it must be refactored.
- **Location**: `src/app/(admin)/[feature]/page.tsx`

## 2. CSS Lives in Its Own File (CSS Modules)
- **Rule**: Every component has a dedicated `.module.css` file sitting next to it.
- **Strict Prohibitions**: 
    - No `style={{}}` inline styles.
    - No Tailwind utility classes mixed into JSX (use `@apply` in CSS Modules if Tailwind is needed for consistency).
    - No styled-components.
- **Naming**: `ComponentName.module.css`.

## 3. Presentation Layer Separation
Every feature must be split into two files:
- **Logic File**: Handles data fetching, state management, and side effects.
- **Presentation File**: A pure functional component that receives data as props and renders UI. It should have no knowledge of API structures or server state.

## 4. Centralized Data Fetching (Service Layer)
- **Rule**: All API calls live in a dedicated services layer (`src/services`).
- **Flow**: Service Layer -> Custom Hooks -> View/Component.
- **Prohibition**: Components never call `fetch()` or `axios()` directly.

## 5. Reusable Layouts
- **Rule**: Use shared layout files (`layout.tsx`). Pages should not recreate sidebars, topbars, or navigation elements.

## 6. Atomic Component Categorization
Components must be strictly categorized:
- **Atoms**: UI primitives (Button, Badge, Avatar). No business logic.
- **Modules**: Feature-specific compositions (UserTable, StatsRow). Built from atoms. No API calls.
- **Views**: Full page sections assembled from modules. Receives all data as props.
- **Pages**: Imports a layout and a view. That is all.

## 7. API Route Mirroring
Frontend API services must mirror the backend path structure exactly.
- **Example**: If backend is `/api/v1/users`, frontend service must call `/api/v1/users`. No creative renaming.

## 8. No Business Logic in JSX
- **Rule**: No calculations, data transformations, or complex string manipulations inside the `return` block. 
- **Exception**: Simple ternaries for conditional rendering are permitted.
- **Method**: Handle all logic before the `return` statement or in utility functions.

## 9. Shared Truth for Types
- **Rule**: All TypeScript types used across multiple files must live in `src/types`.
- **Prohibition**: No local redefinition of shared entities (e.g., `User`, `Course`).

## 10. Downward Import Flow
- **Hierarchy**: Page -> Layout/View -> Module -> Atom.
- **Prohibition**: No upward imports (e.g., an Atom importing a View). Circular dependencies are strictly forbidden.
