function DonutChart({ widget }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const sum = widget.segments.reduce((acc, segment) => acc + segment.value, 0) || 1;
  let offset = 0;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 140 140" className="donut" role="img" aria-label={widget.name}>
        <g transform="translate(140 0) scale(-1 1)">
        {widget.segments.map((segment) => {
          const fraction = segment.value / sum;
          const dash = fraction * circumference;
          const circle = (
            <circle
              key={segment.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth="23"
              strokeDasharray={`${Math.max(dash - 2, 0)} ${circumference - dash + 2}`}
              strokeDashoffset={-offset}
              transform="rotate(-90 70 70)"
            />
          );
          offset += dash;
          return circle;
        })}
        </g>
        <text x="70" y="68" textAnchor="middle" className="donut-total">
          {widget.total}
        </text>
        <text x="70" y="86" textAnchor="middle" className="donut-label">
          {widget.totalLabel}
        </text>
      </svg>
      <ul className="legend">
        {widget.segments.map((segment) => (
          <li key={segment.label}>
            <span className="legend-dot" style={{ background: segment.color }} />
            {segment.label} ({segment.value})
          </li>
        ))}
      </ul>
    </div>
  );
}

function BarChart({ widget }) {
  const sum = widget.segments.reduce((acc, segment) => acc + segment.value, 0) || 1;
  return (
    <div className="bar-wrap">
      <p className="bar-headline">
        <strong>{widget.headline}</strong> <span>{widget.headlineLabel}</span>
      </p>
      <div className="stacked-bar" role="img" aria-label={widget.name}>
        {widget.segments.map((segment) => (
          <span
            key={segment.label}
            style={{ background: segment.color, width: `${segment.width ?? (segment.value / sum) * 100}%` }}
            title={`${segment.label}: ${segment.value}`}
          />
        ))}
      </div>
      <ul className="legend legend-grid">
        {widget.segments.map((segment) => (
          <li key={segment.label}>
            <span className="legend-dot" style={{ background: segment.color }} />
            {segment.label} ({segment.value})
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmptyChart({ widget }) {
  return (
    <div className="empty-wrap">
      <svg viewBox="0 0 64 40" className="empty-icon" aria-hidden="true">
        <path d="M8 34 V24 M18 34 V16 M28 34 V21 M38 34 V11 M48 34 V18" stroke="#c3cad8" strokeWidth="4" strokeLinecap="round" />
        <path d="M5 22 L18 13 L29 18 L42 6 L55 12" fill="none" stroke="#aeb8ca" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <p>{widget.text}</p>
    </div>
  );
}

export default function WidgetCard({ widget, onRemove }) {
  return (
    <article className="widget-card">
      <header className="widget-header">
        <h3>{widget.name}</h3>
        <button
          type="button"
          className="icon-button"
          aria-label={`Remove ${widget.name}`}
          title="Remove widget"
          onClick={onRemove}
        >
          ×
        </button>
      </header>
      {widget.type === 'donut' && <DonutChart widget={widget} />}
      {widget.type === 'bar' && <BarChart widget={widget} />}
      {widget.type === 'empty' && <EmptyChart widget={widget} />}
      {widget.type === 'text' && <p className="widget-text">{widget.text}</p>}
    </article>
  );
}
