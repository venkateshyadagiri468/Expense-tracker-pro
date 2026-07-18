# Expense Tracker Pro

*A production-grade, highly responsive personal finance dashboard engineered entirely with Vanilla JavaScript (ES2024), modular CSS3, and modern web APIs.*

🔗 **[Live Demo](https://expense-tracker-pro-five-delta.vercel.app/)**

---

## 🏗️ System Architecture & Design Patterns

The codebase is structured to demonstrate clean separation of concerns, performance optimization, and architectural patterns typically managed by frameworks, but implemented here with zero dependencies.

```mermaid
graph TD
    UI[User Interface / DOM Events] -->|Dispatches Action| Action[mutations: transaction.js / budget.js]
    Action -->|Mutates State| State[appState: state.js]
    State -->|Broadcasts Event| PubSub[Pub-Sub Event Hub]
    PubSub -->|Triggers Re-render| Dashboard[dashboard.js / chart.js]
    PubSub -->|Triggers Update| Table[Table Render / search.js / filter.js]
    State -->|Syncs state| Storage[storage.js / LocalStorage]
```

### 1. Unidirectional Data Flow (State -> View)
View rendering is strictly decoupled from state mutations. The user interactions dispatch actions to mutators (`transaction.js`, `budget.js`), which update the central state. The state, in turn, broadcasts changes to registered subscribers who perform localized DOM rendering.

### 2. Pub-Sub Event Dispatcher
Implemented inside `state.js` as an in-memory Pub-Sub observer system.
- Modules (Metric Cards, Chart.js, Table, Statistics) subscribe to specific topics: `transactions_updated`, `budget_updated`, `theme_updated`, and `filters_updated`.
- Subscribing returns a cleanup function to prevent memory leaks in dynamic contexts.

### 3. Modular CSS Architecture
Styling is structured using OOCSS principles and custom property tokens:
- **`variables.css`**: Design tokens defining typography, border curves, transitions, shadows, and semantic colors. It maps theme modes (`light`/`dark`) under data attribute targets.
- **`animations.css`**: Hardware-accelerated transitions utilizing `will-change` (staggered cards entrance, button scale-downs, and table row fade-outs using CSS keyframes).
- **`responsive.css`**: Mobile-first grid collapsing, shifting table columns, and repositioning toolbars for smooth breakpoints.

---

## 🛠️ Tech Stack & Client APIs

- **Core**: HTML5, CSS3, JavaScript (ES2024 Modules)
- **Visual Analytics**: [Chart.js](https://www.chartjs.org/) (high-performance canvas-based charting)
- **Iconography**: [Lucide Icons](https://lucide.dev/) (dynamically initialized in the DOM)
- **Internationalization**: `Intl.NumberFormat` (Indian Rupee `₹` grouping formats) and `Intl.DateTimeFormat` (standard localized dates)
- **File & Blob API**: Compliles in-memory objects to CSV format strings and downloads them via transient Object URL references

---

## 📂 Codebase Organization

```
expense-tracker/
│
├── index.html            # App shell, modal templates, and entry scripts imports
│
├── css/
│   ├── variables.css     # Design tokens and theme palettes mappings
│   ├── style.css         # Global layouts, buttons, scrollbars, and modals scaffolding
│   ├── dashboard.css     # Metric cards, statistics grids, and category badges
│   ├── forms.css         # Custom form selectors, segmented radio buttons, and warnings
│   ├── animations.css    # Keyframe fades, visual touch ripples, and row deletions
│   └── responsive.css    # Tablet & mobile media queries
│
└── js/
    ├── app.js            # Main bootstrap orchestrator and global event hooks
    ├── state.js          # Central Pub-Sub global state store
    ├── storage.js        # LocalStorage adapter interface
    ├── transaction.js    # Mutations business logic (add, edit, delete, sort)
    ├── budget.js         # Budget allocation checks and warning thresholds logic
    ├── dashboard.js      # Metric sums and animated count-up logic
    ├── chart.js          # Chart.js initialization, redrawing, and theme-syncs
    ├── filter.js         # Combined filters resolver (search, types, month, dates)
    ├── search.js         # Query match text-highlighting parser
    ├── export.js         # Blob-based CSV data compiler
    ├── utils.js          # Helpers, validations, and touch ripple visual effects
    └── constants.js      # Configuration maps and category metadata
```

---

## ⚡ Performance Optimizations

### 1. Chart Instance Lifecycle Management
Chart.js instances bind to Canvas contexts. To prevent canvas reuse errors and memory leaks:
- Active charts are cached in closure variables inside `chart.js`.
- During theme toggling or dataset changes, older chart instances are cleanly disposed via `.destroy()` before new instances are created.

### 2. Smooth Numerical Count-Up Animations
Instead of static text shifts, all main numeric metric cards (Balance, Income, Expenses, Savings, Budget Remaining) animate using a custom **quadratic ease-out** loop driven by `requestAnimationFrame`. This minimizes layout thrashing by grouping updates with browser repaints.

### 3. Dynamic Text-Highlighting Parser
The real-time search highlighted matching strings inside transactions list dynamically:
- Matches are resolved using escaped case-insensitive Regular Expressions.
- Highlights are injected inside safe text nodes avoiding full table reconstruction.

---

## ⌨️ Global Keyboard shortcuts

Accelerated navigation utilizing native browser event monitoring:

| Keyboard Shortcut | Action |
|:---|:---|
| <kbd>Ctrl</kbd> + <kbd>N</kbd> | Open New Transaction Modal Form |
| <kbd>Ctrl</kbd> + <kbd>F</kbd> | Focus Search Input Tool |
| <kbd>Ctrl</kbd> + <kbd>D</kbd> | Toggle between Dark and Light Theme Modes |
| <kbd>Ctrl</kbd> + <kbd>/</kbd> | View Shortcuts Guide Modal Dialog |
| <kbd>Esc</kbd> | Dismiss any open modal overlay |

---

## 🚀 Setup & Execution

### 1. Live Deployment
The project is deployed and accessible at: **[https://expense-tracker-pro-five-delta.vercel.app/](https://expense-tracker-pro-five-delta.vercel.app/)**

### 2. Local Preview
No compilation or bundlers needed. Open `index.html` directly in your browser.

### 2. Running a Local Server
For optimal file handling and routing, serve the folder using a local server:

**Node.js / npm**:
```bash
npx serve .
```

**Python 3**:
```bash
python -m http.server 8000
```

Navigate to `http://localhost:8000` (or the served port) in your web browser.

---

## 🎯 Recruiter Review Guide (Where to Look)

- **Reactive State Flow**: Open [js/state.js](file:///home/venky/Documents/PERSONAL%20PROJECTS/Expense%20tracker%20pro/js/state.js) and see the Pub-Sub subscription setup. Notice how [js/app.js](file:///home/venky/Documents/PERSONAL%20PROJECTS/Expense%20tracker%20pro/js/app.js) leverages it to sync views when database entries change.
- **Dynamic Theme Sync**: Look at `getChartThemeColors()` inside [js/chart.js](file:///home/venky/Documents/PERSONAL%20PROJECTS/Expense%20tracker%20pro/js/chart.js) to see how Chart.js canvas elements read active CSS variables at runtime and rebuild graphics to match theme switches.
- **Robust Validations**: Check `validateTransaction` inside [js/utils.js](file:///home/venky/Documents/PERSONAL%20PROJECTS/Expense%20tracker%20pro/js/utils.js) detailing limits checks, positive amount checks, and sanitizations.

---

## 🛣️ Production Roadmap (Next Steps)

If this were moving to production, the next execution milestones would be:
1. **Database Layer (IndexedDB)**: Migrate storage adapter from synchronous LocalStorage to IndexedDB (asynchronous) to scale past the 5MB storage limit and prevent blocking the main thread during heavy writes.
2. **Web Worker Threading**: Move CSV parsing and analytical calculations onto a background Web Worker thread, keeping the main UI thread at 60fps even with 10,000+ entries.
3. **Automated Testing**: Set up Vitest for logic modules and Playwright for cross-browser visual verification and keyboard shortcut end-to-end testing.
4. **Service Workers & PWA**: Configure a progressive web app manifest and service worker caching to allow full offline bookkeeping capability.
