import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';

export default function HubsPage() {
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [calcWeight, setCalcWeight] = useState('2');
  const [calcService, setCalcService] = useState('standard');

  useEffect(() => {
    let active = true;
    const loadHubs = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/api/v1/hubs');
        if (active) setHubs(data.hubs || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load hubs');
      } finally {
        if (active) setLoading(false);
      }
    };
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const query = search.trim().toLowerCase();
  const filteredHubs = hubs.filter(
    (h) =>
      !query ||
      h.name.toLowerCase().includes(query) ||
      h.city.toLowerCase().includes(query) ||
      h.pincode.includes(query)
  );

  const parsedWeight = Number(calcWeight);
  const quickEstimate =
    parsedWeight > 0 && Number.isFinite(parsedWeight)
      ? Math.round((50 + 20 * parsedWeight) * (calcService === 'express' ? 1.5 : 1))
      : 0;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Hubs &amp; Rate Estimator</h1>
          <p className="page-subtitle">
            Browse active regional dispatch hubs and calculate shipping rates before booking.
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Quick Rate Calculator</h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '1rem',
            alignItems: 'end',
          }}
        >
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="calcWeight">
              Parcel Weight (kg)
            </label>
            <input
              id="calcWeight"
              className="form-input"
              type="number"
              min="0.1"
              max="30"
              step="0.5"
              value={calcWeight}
              onChange={(e) => setCalcWeight(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="calcService">
              Service Tier
            </label>
            <select
              id="calcService"
              className="form-select"
              value={calcService}
              onChange={(e) => setCalcService(e.target.value)}
            >
              <option value="standard">Standard (₹50 + ₹20/kg)</option>
              <option value="express">Express (1.5× Priority)</option>
            </select>
          </div>

          <div
            className="estimate-box"
            style={{ margin: 0, background: '#042f2e', color: '#5eead4' }}
          >
            Estimated Rate: ₹{quickEstimate}
          </div>
        </div>
      </div>

      <div className="toolbar">
        <input
          type="search"
          className="form-input"
          style={{ maxWidth: '340px' }}
          placeholder="Filter hubs by name, city, or pincode..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <span style={{ color: '#64748b', fontSize: '0.88rem', fontWeight: 600 }}>
          Showing {filteredHubs.length} of {hubs.length} hubs
        </span>
      </div>

      {loading && <div className="card">Loading dispatch hubs...</div>}
      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <div className="hub-grid">
          {filteredHubs.map((hub) => (
            <div key={hub._id} className="hub-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '0.5rem',
                  marginBottom: '0.5rem',
                }}
              >
                <strong style={{ fontSize: '1.02rem' }}>{hub.name}</strong>
                <span
                  className="status-pill"
                  style={{
                    backgroundColor: hub.isOperational ? '#16a34a' : '#6b7280',
                  }}
                >
                  {hub.isOperational ? 'Operational' : 'Maintenance'}
                </span>
              </div>
              <div style={{ color: '#475569', fontSize: '0.9rem' }}>
                City: <strong>{hub.city}</strong>
              </div>
              <div style={{ color: '#475569', fontSize: '0.9rem' }}>
                Pincode: <strong>{hub.pincode}</strong>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
