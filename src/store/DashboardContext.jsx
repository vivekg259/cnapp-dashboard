import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import initialData from '../data/dashboard.json';

const STORAGE_KEY = 'cnapp-dashboard-v2';
const DashboardContext = createContext(null);

function loadInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.categories)) return parsed;
    }
  } catch {
    // fall through to the bundled JSON
  }
  return initialData;
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_WIDGET':
      return {
        ...state,
        categories: state.categories.map((category) =>
          category.id === action.categoryId
            ? { ...category, widgets: [...category.widgets, action.widget] }
            : category,
        ),
      };
    case 'REMOVE_WIDGET':
      return {
        ...state,
        categories: state.categories.map((category) =>
          category.id === action.categoryId
            ? {
                ...category,
                widgets: category.widgets.filter((widget) => widget.id !== action.widgetId),
              }
            : category,
        ),
      };
    case 'SET_WIDGETS':
      // Used by the Add Widget panel when widgets are checked / unchecked.
      return {
        ...state,
        categories: state.categories.map((category) =>
          category.id === action.categoryId
            ? { ...category, widgets: action.widgets }
            : category,
        ),
      };
    case 'RESET':
      return initialData;
    default:
      return state;
  }
}

export function DashboardProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage may be unavailable; the dashboard still works in memory
    }
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (!context) throw new Error('useDashboard must be used inside DashboardProvider');
  return context;
}
