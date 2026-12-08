import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const FILTER_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    const fetchMyParcels = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/api/v1/parcels/my', { token });
        if (active) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (err.status === 401) {
          logout();
          navigate('/');
          return;
        }
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchMyParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const data = await apiRequest(`/api/v1/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        token,
      });

      const updatedParcel = data.parcel;
      setParcels((prev) =>
        prev.map((p) => (p._id === updatedParcel._id ? updatedParcel : p))
      );
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to cancel parcel.');
    }
  };

  // Derive stats & filtered/sorted list at render time; keep full array in state
  const activeCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const totalSpent = parcels
    .filter((p) => p.status !== 'cancelled')
    .reduce((sum, p) => sum + (p.charge || 0), 0);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredParcels = parcels
    .filter((parcel) => statusFilter === 'All' || parcel.status === statusFilter)
    .filter((parcel) => {
      if (!normalizedQuery) return true;
      return (
        parcel.trackingId.toLowerCase().includes(normalizedQuery) ||
        parcel.destinationCity.toLowerCase().includes(normalizedQuery)
      );
    })
    .slice()
    .sort((a, b) => {
      if (sortBy === 'charge-desc') return (b.charge || 0) - (a.charge || 0);
      if (sortBy === 'weight-desc') return (b.weightKg || 0) - (a.weightKg || 0);
      return 0; // newest already returned by API
    });

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">
            Track shipment progress, filter by status, or cancel pending bookings.
          </p>
        </div>
        <Link to="/book" className="btn btn-primary">
          + Book New Parcel
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Shipments</div>
          <div className="stat-value">{parcels.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Deliveries</div>
          <div className="stat-value" style={{ color: '#0d9488' }}>
            {activeCount}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Delivered</div>
          <div className="stat-value" style={{ color: '#16a34a' }}>
            {deliveredCount}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Spend</div>
          <div className="stat-value">₹{totalSpent}</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="toolbar-group">
          <input
            type="search"
            className="form-input"
            style={{ maxWidth: '280px' }}
            placeholder="Search tracking ID or city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search parcels"
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <label className="form-label" htmlFor="statusFilter" style={{ marginBottom: 0 }}>
              Status:
            </label>
            <select
              id="statusFilter"
              className="form-select"
              style={{ width: 'auto', minWidth: '165px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {FILTER_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <label className="form-label" htmlFor="sortBy" style={{ marginBottom: 0 }}>
            Sort:
          </label>
          <select
            id="sortBy"
            className="form-select"
            style={{ width: 'auto' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="newest">Newest First</option>
            <option value="charge-desc">Highest Charge</option>
            <option value="weight-desc">Heaviest Weight</option>
          </select>
        </div>
      </div>

      {loading && <div className="card">Loading your parcels...</div>}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
          <h3 style={{ marginTop: 0 }}>No parcels match your filters</h3>
          <p style={{ color: '#64748b' }}>
            Try clearing the search/status filter or book a new courier shipment.
          </p>
          <Link to="/book" className="btn btn-primary">
            Book Your Next Parcel
          </Link>
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
