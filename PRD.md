# GitHub Repository Manager PRD

A streamlined web application for managing GitHub repositories with safe bulk deletion capabilities.

**Experience Qualities**:
1. **Efficient** - Quick overview and batch operations to manage multiple repos at once
2. **Safe** - Clear visual feedback and rename-before-delete pattern prevents accidental data loss
3. **Professional** - Clean, developer-focused interface that feels like a native GitHub tool

**Complexity Level**: Light Application (multiple features with basic state)
- Handles API integration, table operations, and bulk actions with confirmation flows

## Essential Features

**GitHub Token Authentication**
- Functionality: Secure token input screen with masked password field and persistent storage
- Purpose: Enable authenticated access to GitHub API for repository management operations
- Trigger: App loads without stored token or user manually clears existing token
- Progression: Token input screen → Masked input field → Save token → Validate with GitHub API → Success confirmation
- Success criteria: Token securely stored, API access validated, user redirected to main interface

**Repository Listing**
- Functionality: Display all user repositories in a sortable table with name, description, visibility, and last updated - columns can be sorted ascending/descending by clicking headers
- Purpose: Provide comprehensive overview of all repos for easy selection and management with flexible organization
- Trigger: Valid token exists and app loads, or user clicks refresh after token setup
- Progression: Loading state → Authenticated API fetch → Table population with repo data → Interactive selection and sorting
- Success criteria: All repos displayed with accurate metadata, smooth loading experience with success toast, intuitive column sorting with visual indicators

**Multi-Select for Deletion**
- Functionality: Checkbox selection system allowing multiple repos to be marked for deletion
- Purpose: Enable efficient bulk cleanup of unwanted repositories
- Trigger: User clicks checkboxes next to repo names or uses select-all toggle
- Progression: Click checkbox → Visual selection feedback → Selected count updates → Delete button becomes enabled
- Success criteria: Clear selection state, accurate count display, intuitive selection controls

**Safe Deletion Process**
- Functionality: Two-step deletion with rename-to-"-rm" prefix before actual deletion using authenticated API
- Purpose: Provide safety net against accidental deletions and GitHub best practices
- Trigger: User clicks delete button with selected repos
- Progression: Confirmation dialog → Authenticated rename repos to "{name}-rm" → Brief pause → Authenticated deletion → Success feedback
- Success criteria: All selected repos safely deleted, clear progress indication, error handling for failed operations

## Edge Case Handling
- **Invalid Token Authentication**: Clear error messaging and easy token update flow when authentication fails
- **API Rate Limits**: Display friendly message and retry mechanism when GitHub API limits are reached
- **Network Failures**: Graceful degradation with retry options and offline state indication
- **Empty Repository List**: Welcoming empty state explaining the app's purpose
- **Deletion Failures**: Individual repo error handling without breaking the entire bulk operation
- **Invalid Permissions**: Clear messaging when repos cannot be deleted due to insufficient token permissions

## Design Direction
The interface should feel professional and developer-focused, similar to GitHub's native interface but streamlined for bulk operations - clean typography with generous spacing emphasizes clarity and reduces cognitive load during potentially destructive operations.

## Color Selection
Complementary (opposite colors) - Using a professional blue-gray base with red accents for destructive actions to create clear visual hierarchy and appropriate warning signals.

- **Primary Color**: Deep Blue-Gray (oklch(0.25 0.02 250)) - Communicates professionalism and trustworthiness
- **Secondary Colors**: Light Gray backgrounds (oklch(0.97 0.005 250)) for subtle container separation
- **Accent Color**: Warm Red (oklch(0.55 0.15 25)) - Clear warning signal for deletion actions and alerts
- **Foreground/Background Pairings**:
  - Background (White oklch(1 0 0)): Dark Gray text (oklch(0.15 0 0)) - Ratio 21:1 ✓
  - Card (Light Gray oklch(0.97 0.005 250)): Dark Gray text (oklch(0.15 0 0)) - Ratio 18.5:1 ✓
  - Primary (Deep Blue-Gray oklch(0.25 0.02 250)): White text (oklch(1 0 0)) - Ratio 16.8:1 ✓
  - Accent (Warm Red oklch(0.55 0.15 25)): White text (oklch(1 0 0)) - Ratio 4.9:1 ✓

## Font Selection
Clean, monospace-influenced typography that feels technical yet approachable, using system fonts optimized for developer tools and data display.

- **Typographic Hierarchy**:
  - H1 (App Title): Inter Bold/32px/tight letter spacing
  - H2 (Section Headers): Inter Medium/20px/normal spacing
  - Body (Table Content): Inter Regular/14px/relaxed line height
  - Code (Repo Names): SF Mono/14px/tight letter spacing for technical precision

## Animations
Subtle and functional animations that provide immediate feedback for selection states and loading processes without feeling playful or distracting from the serious nature of repository management.

- **Purposeful Meaning**: Quick feedback animations reinforce selection actions and provide reassurance during potentially anxiety-inducing deletion processes
- **Hierarchy of Movement**: Selection feedback takes priority, followed by loading states, with deletion confirmation being the most prominent animation moment

## Component Selection
- **Components**: 
  - Table component for repository listing with clickable sortable column headers
  - Checkbox components for multi-select functionality
  - Alert Dialog for deletion confirmation with prominent warning styling
  - Button variants (primary for safe actions, destructive for delete operations, ghost for column headers)
  - Badge components for repository visibility and status indicators
  - Loading skeleton components for smooth loading transitions

- **Customizations**: 
  - Custom table row selection styling with subtle background changes
  - Enhanced checkbox with indeterminate state for partial selections
  - Custom progress indicator for deletion process steps
  - Sortable column headers with caret up/down icons for sort direction

- **States**: 
  - Buttons: Clear hover states, disabled states for when no repos selected, loading states during API operations
  - Column Headers: Default, hover, active sort states with directional indicators
  - Checkboxes: Selected, unselected, indeterminate (for select-all), and disabled states
  - Table rows: Default, hover, selected states with smooth transitions

- **Icon Selection**: 
  - Trash icon for delete actions
  - Check/X icons for selection feedback
  - Warning triangle for confirmation dialogs
  - Refresh icon for reload functionality
  - Caret up/down icons for sort direction indicators

- **Spacing**: Consistent 16px base unit with 8px for tight spacing, 24px for section separation, 32px for major layout divisions

- **Mobile**: 
  - Responsive table that converts to card layout on mobile
  - Touch-friendly checkbox sizes (minimum 44px touch targets)
  - Collapsible columns with priority on repo name and actions
  - Sticky header for long repository lists