# Expense Tracker Pro

*A modern personal finance dashboard built using Vanilla JavaScript.*

---

## Technical Architecture

Expense Tracker Pro is built without framework dependencies or compile steps. It adopts a clean, modular structure utilizing ES2024 modules, standard HTML5 APIs, and CSS custom properties.

### Key Features
- **Centralized Pub-Sub State (`state.js`)**: Real-time state replication updates dashboard metrics, tables, stats, and canvas graphs concurrently when records change.
- **Persistent LocalStorage Layer (`storage.js`)**: Save user configuration preferences, active transactions, and budget limitations locally.
- **Visual Analytics (Chart.js)**: Doughnut breakdowns by categories, monthly spending bars, and side-by-side Income vs Expense comparisons that dynamically adjust font and grid colors to match light and dark modes.
- **Dynamic Metric Count-Ups (`dashboard.js`)**: Interpolated quadratic ease-out transitions for animating numeric balances.
- **Interactive UI Ripples & Animations (`animations.css`, `utils.js`)**: Interactive card lifts on cursor hover, custom click ripple tags on buttons, slide-in toasts, and row fade-outs before database deletion.

---

## Directory Structure

```
/
├── index.html
├── css/
│   ├── variables.css      # Design tokens (colors, sizes, typography)
│   ├── style.css          # Global resets, buttons, layout scaffolding, and modals
│   ├── dashboard.css      # Summary cards, tables, badges, and empty states
│   ├── forms.css          # Form controls, validation error tags, and select dropdowns
│   ├── animations.css     # Keyframes for fade-outs, transitions, and button ripples
│   └── responsive.css     # CSS media queries for mobile and tablet screens
├── js/
│   ├── constants.js       # App configuration details and category mappings
│   ├── utils.js           # Form validations, date relative utilities, and unique IDs
│   ├── state.js           # Lightweight Pub-Sub central state manager
│   ├── storage.js         # LocalStorage adapter hooks
│   ├── transaction.js     # Transaction mutations (addition, deletion, editing, sorting)
│   ├── budget.js          # Monthly budget limits calculations and threshold warnings
│   ├── chart.js           # Chart.js initialization, redrawing, and theme-syncs
│   ├── filter.js          # Combined filtering calculations
│   ├── search.js          # Search term queries highlighting helper
│   ├── export.js          # Blob-based CSV compilation and download trigger
│   └── app.js             # Event listeners binding and main bootstrap lifecycle
└── README.md              # Project details and installation guidelines
```

---

## Keyboard Shortcuts

The dashboard supports global hotkeys to accelerate operations:

| Key combination | Function |
|:---|:---|
| <kbd>Ctrl</kbd> + <kbd>N</kbd> | Launch Add Transaction Form Modal |
| <kbd>Ctrl</kbd> + <kbd>F</kbd> | Direct focus to Search input field |
| <kbd>Ctrl</kbd> + <kbd>D</kbd> | Toggle light and dark theme mode |
| <kbd>Ctrl</kbd> + <kbd>/</kbd> | View Shortcuts Guide Modal |
| <kbd>Esc</kbd> | Dismiss any active popup modal dialog |

---

## Setup & Running Locally

1. Open `index.html` directly in any web browser, OR
2. Serve the directory using a simple local server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Node.js
   npx serve .
   ```
3. Navigate to `http://localhost:8000` (or the respective port) to view the application.

---

## Technology Stack

- **Core**: HTML5, Vanilla CSS3, JavaScript (ES2024 Modules)
- **Icons**: Lucide Icons CDN
- **Charts**: Chart.js CDN
- **Storage**: Browser LocalStorage API
- **Exports**: Blob & File API
- **Formatting**: Intl API (Indian Numbers/Rupee format & Date formats)
