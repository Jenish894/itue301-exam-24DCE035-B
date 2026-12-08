import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    if (role !== 'agent') return;
    let active = true;

    const loadAgentData = async () => {
      setLoading(true);
      setError('');
      try {
        const [parcelRes, hubRes] = await Promise.all([
          apiRequest('/api/v1/parcels', { token }),
          apiRequest('/api/v1/hubs'),
        ]);
        if (!active) return;
        setParcels(parcelRes.parcels || []);
        setHubs(hubRes.hubs || []);
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (active) setError(err.message || 'Failed to load agent workspace');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadAgentData();
    return () => {
      active = false;
    };
  }, [role, token, logout, navigate]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const getNextStatus = (currentStatus) => {
    const idx = FLOW.indexOf(currentStatus);
    if (idx === -1 || idx >= FLOW.length - 1) return null;
    return FLOW[idx + 1];
  };

  const handleAdvanceStatus = async (parcelId, nextStatus) => {
    setError('');
    try {
      const data = await apiRequest(`/api/v1/parcels/${parcelId}/status`, {
        method: 'PATCH',
        token,
        body: JSON.stringify({ status: nextStatus }),
      });
      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
    } catch (err) {
      setError(err.message || 'Failed to update parcel status');
    }
  };

  const handleToggleHub = async (hubId) => {
    setError('');
    try {
      const data = await apiRequest(`/api/v1/hubs/${hubId}`, {
        method: 'PATCH',
        token,
      });
      setHubs((prev) =>
        prev.map((h) => (h._id === data.hub._id ? data.hub : h))
      );
    } catch (err) {
      setError(err.message || 'Failed to toggle hub status');
    }
  };

  const visibleParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((p) => p.status === statusFilter);

  const operationalHubs = hubs.filter((h) => h.isOperational).length;
  const pendingDispatch = parcels.filter((p) => p.status === 'booked').length;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Operations Panel</h1>
          <p className="page-subtitle">
            Advance parcel delivery stages and manage regional hub availability.
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Parcels</div>
          <div className="stat-value">{parcels.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending Dispatch</div>
          <div className="stat-value" style={{ color: '#0d9488' }}>
            {pendingDispatch}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Operational Hubs</div>
          <div className="stat-value" style={{ color: '#16a34a' }}>
            {operationalHubs} / {hubs.length}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            flexWrap: 'wrap',
            marginBottom: '1rem',
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Parcel Status Updates</h2>
            <p style={{ color: '#64748b', margin: '0.25rem 0 0', fontSize: '0.9rem' }}>
              Forward flow only: booked → in-transit → out-for-delivery → delivered
            </p>
          </div>
          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            {FLOW.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value="cancelled">cancelled</option>
          </select>
        </div>

        {loading ? (
          <p>Loading parcels...</p>
        ) : visibleParcels.length === 0 ? (
          <p>No parcels match the selected status.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Destination</th>
                  <th>Weight / Charge</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {visibleParcels.map((parcel) => {
                  const next = getNextStatus(parcel.status);
                  return (
                    <tr key={parcel._id}>
                      <td className="tracking-id">{parcel.trackingId}</td>
                      <td>{parcel.destinationCity}</td>
                      <td>
                        {parcel.weightKg} kg · ₹{parcel.charge}
                      </td>
                      <td style={{ textTransform: 'capitalize', fontWeight: 700 }}>
                        {parcel.status}
                      </td>
                      <td>
                        {next ? (
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={() => handleAdvanceStatus(parcel._id, next)}
                          >
                            Move to {next}
                          </button>
                        ) : (
                          <span style={{ color: '#64748b', fontSize: '0.85rem' }}>
                            Final state
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Hub Operational Status</h2>
        {loading ? (
          <p>Loading hubs...</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Hub Name</th>
                  <th>City</th>
                  <th>Pincode</th>
                  <th>Status</th>
                  <th>Toggle</th>
                </tr>
              </thead>
              <tbody>
                {hubs.map((hub) => (
                  <tr key={hub._id}>
                    <td>{hub.name}</td>
                    <td>{hub.city}</td>
                    <td>{hub.pincode}</td>
                    <td>
                      <span
                        className="status-pill"
                        style={{
                          backgroundColor: hub.isOperational ? '#16a34a' : '#6b7280',
                        }}
                      >
                        {hub.isOperational ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => handleToggleHub(hub._id)}
                      >
                        {hub.isOperational ? 'Mark Inactive' : 'Mark Active'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
