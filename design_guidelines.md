# EcoDAO Platform Design Guidelines

## Design Approach

**Selected Approach:** Design System-Based (Material Design + Blockchain Platform Patterns)

**Rationale:** This is a data-intensive blockchain application requiring:
- Clear information hierarchy for complex sensor data and blockchain transactions
- Strong component foundation for upload flows, data visualization, and wallet integration
- Professional credibility for environmental data verification
- Technical precision for Web3 interactions

**Primary References:** Linear (clean data display), Etherscan (blockchain interaction patterns), Grafana (data visualization), with environmental sustainability color sensibility.

---

## Core Design Elements

### A. Color Palette

**Dark Mode Primary** (default theme):
- Background Base: 222 15% 8%
- Surface Elevated: 222 15% 12%
- Surface Interactive: 222 15% 16%
- Primary Green (Environmental): 142 76% 36%
- Primary Accent: 142 71% 45%
- Success: 142 76% 36%
- Warning: 38 92% 50%
- Error: 0 84% 60%
- Text Primary: 0 0% 98%
- Text Secondary: 0 0% 71%
- Border Subtle: 222 15% 20%

**Light Mode Palette:**
- Background Base: 0 0% 100%
- Surface: 220 13% 97%
- Primary Green: 142 71% 32%
- Text Primary: 222 47% 11%
- Text Secondary: 222 24% 40%
- Border: 220 13% 91%

**Blockchain-Specific Colors:**
- Transaction Success: 142 76% 36%
- Pending/Processing: 38 92% 50%
- Contract Interaction: 217 91% 60%
- Verification Badge: 142 76% 36%

### B. Typography

**Font Families:**
- Primary: 'Inter' (Google Fonts) - body text, UI elements
- Monospace: 'JetBrains Mono' (Google Fonts) - addresses, hashes, code, data values

**Type Scale:**
- Hero/H1: text-5xl font-bold (48px)
- H2: text-3xl font-semibold (30px)
- H3: text-2xl font-semibold (24px)
- H4: text-xl font-medium (20px)
- Body Large: text-base (16px)
- Body: text-sm (14px)
- Caption/Meta: text-xs (12px)
- Code/Data: font-mono text-sm

**Key Contexts:**
- Wallet addresses: font-mono text-sm with truncation
- Transaction hashes: font-mono text-xs with copy button
- Data values: font-mono font-medium
- Headers: font-bold tracking-tight
- Labels: font-medium text-sm uppercase tracking-wide

### C. Layout System

**Spacing Primitives:** Use Tailwind units of 1, 2, 4, 6, 8, 12, 16, 24

**Common Patterns:**
- Component padding: p-6 (medium), p-8 (large)
- Card gaps: gap-6
- Section spacing: py-12 (mobile), py-24 (desktop)
- Grid gaps: gap-4 (tight), gap-6 (standard), gap-8 (loose)
- Form field spacing: space-y-4

**Container Strategy:**
- Max-width: max-w-7xl for main content
- Dashboard grids: max-w-full with responsive columns
- Data tables: w-full with horizontal scroll on mobile
- Forms: max-w-2xl centered

### D. Component Library

**Navigation:**
- Top navbar: sticky with wallet connection, network indicator, theme toggle
- Sidebar (dashboard): fixed, collapsible, with active state indicators
- Breadcrumbs for multi-level navigation
- Tab navigation for data views (sensor details, verification)

**Data Display:**
- Data Cards: rounded-lg border bg-surface p-6 with header/content sections
- Stat Cards: Large value with label, trend indicator, sparkline chart
- Tables: Striped rows, sortable headers, fixed header on scroll, copy buttons for addresses
- Code Blocks: Syntax highlighting with copy button, rounded corners
- Charts: Dark-themed with green accent, tooltips, responsive

**Forms & Inputs:**
- File Upload: Drag-drop zone with dashed border, upload progress indicator
- Text Inputs: Consistent height (h-12), focus ring in primary green
- Select/Dropdown: Custom styled with chevron icon
- Wallet Input: Address validation, ENS resolution indicator
- Button Groups: Connected buttons for view toggles

**Interactive Elements:**
- Primary Button: bg-primary text-white hover:brightness-110
- Secondary Button: border border-primary text-primary hover:bg-primary/10
- Outline on Images: backdrop-blur-md bg-white/10 border border-white/20
- Icon Buttons: Consistent 40px touch target
- Copy Buttons: Instant visual feedback on click
- Loading States: Skeleton screens for data, spinner for actions

**Blockchain-Specific:**
- Transaction Status Badge: Pill-shaped with icon (pending/success/failed)
- Network Indicator: Colored dot + network name in navbar
- Wallet Address Display: Truncated with copy button and blockie/avatar
- Gas Fee Indicator: Small badge showing estimated cost
- Block Explorer Links: External link icon, opens in new tab
- Signature Verification: Green checkmark badge for verified data

**Data Visualization:**
- Line Charts: Environmental data over time, green gradient fill
- Bar Charts: Comparative data, categorical breakdown
- Time Series: Zoomable, selectable time ranges
- Heatmaps: For geographic sensor distribution
- Real-time Updates: Subtle pulse animation for live data

### E. Animations

Use sparingly and purposefully:
- Loading states: Subtle fade-in (200ms) for content
- Transaction progress: Linear progress bar, no complex animations
- Hover states: brightness/opacity changes (100ms)
- Page transitions: None (instant navigation)
- Chart updates: Smooth data point transitions (300ms)
- Success confirmations: Simple checkmark fade-in

---

## Images

**Hero Section:**
- Large hero image showing environmental sensors, satellite imagery, or data visualization abstract
- Overlay: Dark gradient (from bottom) for text readability
- Height: h-[500px] on desktop, h-[400px] on mobile
- Position: Background cover with center focus

**Dashboard/Data Pages:**
- No large hero images - focus on data density
- Small icons for sensor types (16x16 or 24x24 from icon library)
- Network logos (Filecoin, Lighthouse) in footer (24px height)
- Chart placeholder images in empty states

**Empty States:**
- Illustration or icon for "No data uploaded yet"
- Upload icon (48x48) in file upload zone
- Simple SVG graphics, not photographic

---

## Page-Specific Layouts

**Home/Landing:**
- Hero with environmental imagery, primary CTA "Connect Wallet"
- Feature grid: 3 columns (Upload, Verify, Visualize)
- Trust indicators: Filecoin logo, data statistics
- Footer with network status

**Upload Page:**
- Center-focused upload zone (max-w-3xl)
- Step indicator for upload → register flow
- Preview panel for uploaded data
- Transaction confirmation modal

**Sensor Detail Page:**
- Header: Device ID, registration date, location
- Multi-tab layout: Data Charts | Raw Data | Verification
- Chart grid: 2-column responsive
- Sidebar: Device metadata, verification badge

**Verify Page:**
- Search-first layout with prominent input
- Results card: Proof details, deal status, miner info
- Visual success/failure indicators
- Link to block explorer for transaction

---

## Accessibility & Quality Standards

- Maintain WCAG AA contrast ratios (4.5:1 for text)
- Consistent dark mode across all inputs and components
- Keyboard navigation for all interactive elements
- Form validation with clear error messages
- Loading states for all async operations
- Responsive breakpoints: mobile (default), md (768px), lg (1024px), xl (1280px)