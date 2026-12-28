import { useEffect, useMemo, useState } from 'react';
import { useDashboard } from '../store/DashboardContext.jsx';

export default function AddWidgetPanel({ initialCategoryId, onClose }) {
  const { state, dispatch } = useDashboard();
  const [activeTab, setActiveTab] = useState(initialCategoryId || state.categories[0].id);
  // Draft of which existing widgets stay checked, per category.
  const [checked, setChecked] = useState(() => {
    const map = {};
    state.categories.forEach((category) => {
      map[category.id] = new Set(category.widgets.map((widget) => widget.id));
    });
    return map;
  });
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const activeCategory = useMemo(
    () => state.categories.find((category) => category.id === activeTab),
    [state.categories, activeTab],
  );

  function toggleWidget(widgetId) {
    setChecked((prev) => {
      const next = new Set(prev[activeTab]);
      if (next.has(widgetId)) next.delete(widgetId);
      else next.add(widgetId);
      return { ...prev, [activeTab]: next };
    });
  }

  useEffect(() => {
    function onKey(event) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleConfirm() {
    // Validate the new-widget form before changing anything, so a
    // missing name cannot leave unchecks half-applied.
    if ((name.trim() || text.trim()) && !name.trim()) {
      setError('Please enter a widget name.');
      return;
    }
    // Apply unchecks first.
    state.categories.forEach((category) => {
      const keep = checked[category.id];
      const remaining = category.widgets.filter((widget) => keep.has(widget.id));
      if (remaining.length !== category.widgets.length) {
        dispatch({ type: 'SET_WIDGETS', categoryId: category.id, widgets: remaining });
      }
    });

    // Then add the new widget, if the form was filled in.
    if (name.trim()) {
      dispatch({
        type: 'ADD_WIDGET',
        categoryId: activeTab,
        widget: {
          id: `custom-${Date.now()}`,
          name: name.trim(),
          type: 'text',
          text: text.trim() || 'No details added for this widget yet.',
        },
      });
    }
    onClose();
  }

  return (
    <div className="panel-overlay" role="dialog" aria-modal="true" aria-label="Add Widget" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="panel">
        <header className="panel-header">
          <h2>Add Widget</h2>
          <button type="button" className="icon-button light" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </header>

        <div className="panel-body">
          <p className="panel-intro">
            Personalise your dashboard by adding the following widget
          </p>

          <div className="tabs" role="tablist">
            {state.categories.map((category) => (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={activeTab === category.id}
                className={activeTab === category.id ? 'tab active' : 'tab'}
                onClick={() => setActiveTab(category.id)}
              >
                {category.tabLabel}
              </button>
            ))}
          </div>

          <ul className="check-list">
            {activeCategory.widgets.map((widget) => (
              <li key={widget.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={checked[activeTab].has(widget.id)}
                    onChange={() => toggleWidget(widget.id)}
                  />
                  {widget.name}
                </label>
              </li>
            ))}
            {activeCategory.widgets.length === 0 && (
              <li className="check-empty">No widgets in this category yet.</li>
            )}
          </ul>

          <div className="add-form">
            <h3>Add a new widget to {activeCategory.name.replace(/:$/, '')}</h3>
            <label>
              Widget name
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Compliance Score"
              />
            </label>
            <label>
              Widget text
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Text to show inside the widget"
                rows="3"
              />
            </label>
            {error && <p className="form-error">{error}</p>}
          </div>
        </div>

        <footer className="panel-footer">
          <button type="button" className="button secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="button primary" onClick={handleConfirm}>
            Confirm
          </button>
        </footer>
      </div>
    </div>
  );
}
