/**
 * ForecastCardWeb.jsx — AI staff demand forecast widget
 *
 * Renders a bar-chart-style forecast visualization using CSS.
 * Falls back to mock data when the backend is unavailable.
 */
import React, { useState, useEffect } from 'react';

const MOCK_FORECAST = [
  { hour: '06:00', demand: 42, staff: 38, label: '6am' },
  { hour: '08:00', demand: 78, staff: 70, label: '8am' },
  { hour: '10:00', demand: 65, staff: 65, label: '10am' },
  { hour: '12:00', demand: 90, staff: 80, label: '12pm' },
  { hour: '14:00', demand: 85, staff: 80, label: '2pm' },
  { hour: '16:00', demand: 72, staff: 70, label: '4pm' },
  { hour: '18:00', demand: 95, staff: 85, label: '6pm' },
  { hour: '20:00', demand: 88, staff: 80, label: '8pm' },
  { hour: '22:00', demand: 55, staff: 55, label: '10pm' },
];

const MAX_VALUE = 100;

function ForecastBar({ entry, isCurrentHour }) {
  const demandH = (entry.demand / MAX_VALUE) * 100;
  const staffH = (entry.staff / MAX_VALUE) * 100;
  const gap = entry.demand - entry.staff;
  const hasAlert = gap > 10;

  return (
    <div className={`forecast-bar${isCurrentHour ? ' forecast-bar--current' : ''}`}>
      <div className="forecast-bar__track">
        <div
          className="forecast-bar__fill forecast-bar__fill--demand"
          style={{ height: `${demandH}%` }}
          title={`Demand: ${entry.demand}%`}
        />
        <div
          className="forecast-bar__fill forecast-bar__fill--staff"
          style={{ height: `${staffH}%` }}
          title={`Staffed: ${entry.staff}%`}
        />
        {hasAlert && (
          <div className="forecast-bar__alert" aria-label="Understaffed period" />
        )}
      </div>
      <span className="forecast-bar__label">{entry.label}</span>
    </div>
  );
}

export default function ForecastCardWeb({ apiBase = '/api' }) {
  const [data, setData] = useState(MOCK_FORECAST);
  const [loading, setLoading] = useState(false);
  const [isMock, setIsMock] = useState(true);

  const currentHour = new Date().getHours();

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${apiBase}/forecast/today`)
      .then(r => r.json())
      .then(json => {
        if (!cancelled && Array.isArray(json?.hours)) {
          setData(json.hours);
          setIsMock(false);
        }
      })
      .catch(() => {
        // Backend unavailable — keep mock data silently
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [apiBase]);

  return (
    <div className="forecast-card card">
      <div className="card__header">
        <div className="card__title-group">
          <h3 className="card__title">AI Demand Forecast</h3>
          <span className="card__sub">Today's staffing vs. predicted demand</span>
        </div>
        <div className="forecast-card__legend">
          <span className="legend-dot legend-dot--demand" /> Demand
          <span className="legend-dot legend-dot--staff" /> Staffed
          {isMock && <span className="badge badge--ghost ml-2">Demo</span>}
        </div>
      </div>

      <div className="forecast-chart" aria-label="Staffing forecast chart">
        {loading
          ? Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="forecast-bar forecast-bar--skeleton">
                <div className="forecast-bar__track skeleton" />
                <span className="forecast-bar__label skeleton skeleton--label" />
              </div>
            ))
          : data.map((entry, i) => {
              const entryHour = parseInt(entry.hour?.split(':')[0] ?? '0', 10);
              const isCurrent = Math.abs(entryHour - currentHour) <= 1;
              return (
                <ForecastBar
                  key={entry.hour ?? i}
                  entry={entry}
                  isCurrentHour={isCurrent}
                />
              );
            })}
      </div>

      <div className="forecast-card__summary">
        <div className="forecast-summary-chip">
          <span className="forecast-summary-chip__icon" aria-hidden="true">⚡</span>
          <span>
            Peak demand window: <strong>6pm – 9pm</strong>
          </span>
        </div>
        <div className="forecast-summary-chip forecast-summary-chip--warn">
          <span className="forecast-summary-chip__icon" aria-hidden="true">⚠️</span>
          <span>
            <strong>2 periods</strong> understaffed by 10%+
          </span>
        </div>
      </div>
    </div>
  );
}
