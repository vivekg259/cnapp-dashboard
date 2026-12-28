import { useMemo, useState } from 'react';
import { useDashboard } from './store/DashboardContext.jsx';
import WidgetCard from './components/WidgetCard.jsx';
import AddWidgetPanel from './components/AddWidgetPanel.jsx';

export default function App() {
  const { state, dispatch } = useDashboard();
  const [search, setSearch] = useState('');
  const [panelCategory, setPanelCategory] = useState(null);
  const [range, setRange] = useState('Last 2 days');
  const [menuOpen, setMenuOpen] = useState(false);

  const query = search.trim().toLowerCase();
  const visibleCategories = useMemo(() => {
    if (!query) {
      return state.categories.filter(
        (category) => !(category.hiddenWhenEmpty && category.widgets.length === 0),
      );
    }
    return state.categories
      .map((category) => ({
        ...category,
        widgets: category.name.toLowerCase().includes(query)
          ? category.widgets
          : category.widgets.filter(
              (widget) =>
                widget.name.toLowerCase().includes(query) ||
                (widget.text || '').toLowerCase().includes(query) ||
                (widget.segments || []).some((segment) =>
                  segment.label.toLowerCase().includes(query),
                ),
            ),
      }))
      .filter((category) => category.widgets.length > 0);
  }, [state.categories, query]);

  const totalWidgets = state.categories.reduce(
    (acc, category) => acc + category.widgets.length,
    0,
  );

  return (
    <div className="page">
      <header className="topbar">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <span>Home</span>
          <span aria-hidden="true">›</span>
          <strong>Dashboard V2</strong>
        </nav>
        <div className="search-box">
          <svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search anything..."
            aria-label="Search widgets"
          />
        </div>
        <div className="topbar-icons" aria-hidden="true">
          <svg className="topbar-bell" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" /><path d="M13.7 20a2 2 0 0 1-3.4 0" /></svg>
          <span className="topbar-avatar">VG</span>
        </div>
      </header>

      <main className="dashboard">
        <div className="dashboard-head">
          <h1>CNAPP Dashboard</h1>
          <div className="dashboard-actions">
            <button
              type="button"
              className="button secondary"
              onClick={() => setPanelCategory(state.categories[0].id)}
            >
              Add Widget <span aria-hidden="true">+</span>
            </button>
            <button
              type="button"
              className="button secondary icon-only"
              title="Reset dashboard"
              aria-label="Reset dashboard"
              onClick={() => dispatch({ type: 'RESET' })}
            >
              ↻
            </button>
            <div className="menu-wrap">
              <button
                type="button"
                className="button secondary icon-only"
                title="More options"
                aria-label="More options"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                ⋮
              </button>
              {menuOpen && (
                <div className="menu" role="menu">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      dispatch({ type: 'RESET' });
                      setMenuOpen(false);
                    }}
                  >
                    Reset dashboard
                  </button>
                </div>
              )}
            </div>
            <div className="range-wrap">
              <span className="range-clock" aria-hidden="true">◷</span>
              <select
              className="range-select"
              value={range}
              onChange={(event) => setRange(event.target.value)}
              aria-label="Time range"
            >
              <option>Last 2 days</option>
              <option>Last 7 days</option>
              <option>Last 30 days</option>
              </select>
            </div>
          </div>
        </div>

        {query && (
          <p className="search-note">
            Showing widgets matching “{search.trim()}” out of {totalWidgets} widgets.
          </p>
        )}

        {visibleCategories.length === 0 && (
          <p className="no-results">No widgets found for “{search.trim()}”.</p>
        )}

        {visibleCategories.map((category) => (
          <section key={category.id} className="category">
            <h2>{category.name}</h2>
            <div className="widget-grid">
              {category.widgets.map((widget) => (
                <WidgetCard
                  key={widget.id}
                  widget={widget}
                  onRemove={() =>
                    dispatch({
                      type: 'REMOVE_WIDGET',
                      categoryId: category.id,
                      widgetId: widget.id,
                    })
                  }
                />
              ))}
              {!query && (
                <button
                  type="button"
                  className="add-card"
                  onClick={() => setPanelCategory(category.id)}
                >
                  <span className="add-card-label">+ Add Widget</span>
                </button>
              )}
            </div>
          </section>
        ))}
      </main>

      {panelCategory && (
        <AddWidgetPanel
          initialCategoryId={panelCategory}
          onClose={() => setPanelCategory(null)}
        />
      )}
    </div>
  );
}
