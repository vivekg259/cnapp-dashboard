# CNAPP Dashboard

A dynamic CNAPP dashboard built with React and Vite. The whole dashboard is
driven by a JSON file: categories (CSPM Executive Dashboard, CWPP Dashboard,
Registry Scan and Ticket), and each category contains its own list of widgets.

## Features

- Dashboard and widgets are rendered dynamically from
  `src/data/dashboard.json` — categories, each with multiple widgets.
- Add a widget: click **+ Add Widget** on any category (or the **Add Widget**
  button at the top), enter the widget name and widget text in the side
  panel, and press **Confirm**. The widget is added to that category.
- Remove a widget: click the **×** icon on a widget card, or open the
  **Add Widget** panel and uncheck the widget in its category tab, then
  press **Confirm**.
- Search: the search box at the top filters widgets across all categories
  by name, text, category and chart labels.
- State is managed with React Context + `useReducer`
  (`src/store/DashboardContext.jsx`) and saved to `localStorage`, so added
  and removed widgets stay after a page refresh. The **↻** button resets
  the dashboard back to the original JSON.
- Widget types supported in the JSON: `donut` chart, stacked `bar`,
  `empty` (no graph data) and plain `text` for user-added widgets.

## Tech stack

- React 18
- Vite 5
- Plain CSS (no UI library)
- React Context + useReducer for store management

## How to run locally

Prerequisite: Node.js 18 or newer (https://nodejs.org).

```bash
# 1. Clone the repository
git clone https://github.com/vivekg259/cnapp-dashboard.git
cd cnapp-dashboard

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Then open the URL printed in the terminal (by default
http://localhost:5173) in your browser.

## Production build

```bash
npm run build
npm run preview
```

`npm run build` creates the production files in the `dist` folder, which
can be hosted on any static hosting service.

## Project structure

```
cnapp-dashboard/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx                  # App entry point
    ├── App.jsx                   # Dashboard page, search, categories
    ├── styles.css                # All styling
    ├── data/
    │   └── dashboard.json        # Categories and widgets (source of truth)
    ├── store/
    │   └── DashboardContext.jsx  # Context + useReducer store, localStorage
    └── components/
        ├── WidgetCard.jsx        # Widget card with donut / bar / text views
        └── AddWidgetPanel.jsx    # Add / uncheck widgets side panel
```

## Author

Vivek Gupta
