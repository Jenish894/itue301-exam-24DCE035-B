import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';

const POPULAR_CITIES = ['Mumbai', 'Delhi', 'Bengaluru', 'Pune', 'Hyderabad', 'Jaipur'];

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');

  const [loadingHubs, setLoadingHubs] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const fetchHubs = async () => {
      try {
        const data = await apiRequest('/api/v1/hubs');
        if (!active) return;
        const list = data.hubs || [];
        setHubs(list);
        const firstOperational = list.find((h) => h.isOperational) || list[0];
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load hubs');
      } finally {
        if (active) setLoadingHubs(false);
      }
    };

    fetchHubs();
    return () => {
      active = false;
    };
  }, []);

  // Derived during render from weightKg and serviceType (not stored in separate state)
  const numericWeight = Number(weightKg);
  const validWeight = numericWeight > 0 && Number.isFinite(numericWeight) ? numericWeight : 0;
  const baseFare = validWeight > 0 ? 50 : 0;
  const weightFare = Math.round(20 * validWeight);
  const subtotal = baseFare + weightFare;
  const estimatedCharge =
    validWeight > 0
      ? Math.round(subtotal * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const data = await apiRequest('/api/v1/parcels', {
        method: 'POST',
        token,
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: numericWeight,
          serviceType,
        }),
      });

      setBookedParcel(data.parcel);
      setDestinationCity('');
      setWeightKg('2');
      setServiceType('standard');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/');
        return;
      }
      setError(err.message || 'Unable to book parcel');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Choose an operational origin hub, enter parcel weight, and get instant pricing.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-secondary">
          View My Parcels
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {bookedParcel && (
        <div className="alert alert-success" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            Parcel booked successfully! Tracking ID:{' '}
            <strong>{bookedParcel.trackingId}</strong> · Charge:{' '}
            <strong>₹{bookedParcel.charge}</strong>
          </div>
          <Link to="/my-parcels" className="btn btn-primary">
            Track in My Parcels
          </Link>
        </div>
      )}

      <div className="book-layout">
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="originHub">
                Origin Hub
              </label>
              <select
                id="originHub"
                className="form-select"
                value={originHubId}
                onChange={(e) => setOriginHubId(e.target.value)}
                disabled={loadingHubs}
                required
              >
                {hubs.length === 0 && <option value="">No hubs available</option>}
                {hubs.map((hub) => (
                  <option key={hub._id} value={hub._id}>
                    {hub.name} — {hub.city} ({hub.pincode})
                    {!hub.isOperational ? ' [Not Operational]' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="destinationCity">
                Destination City
              </label>
              <input
                id="destinationCity"
                className="form-input"
                type="text"
                value={destinationCity}
                onChange={(e) => setDestinationCity(e.target.value)}
                required
                placeholder="e.g. Mumbai"
              />
              <div className="chip-row">
                {POPULAR_CITIES.map((city) => (
                  <button
                    key={city}
                    type="button"
                    className="chip-btn"
                    onClick={() => setDestinationCity(city)}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="weightKg">
                Weight (kg): <strong>{validWeight || 0} kg</strong>
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: '0.75rem', alignItems: 'center' }}>
                <input
                  type="range"
                  min="0.5"
                  max="30"
                  step="0.5"
                  value={validWeight || 0.5}
                  onChange={(e) => setWeightKg(e.target.value)}
                  aria-label="Weight slider"
                />
                <input
                  id="weightKg"
                  className="form-input"
                  type="number"
                  step="0.1"
                  min="0.1"
                  max="30"
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="serviceType">
                Service Type
              </label>
              <div className="service-options">
                <button
                  type="button"
                  className={`service-option ${serviceType === 'standard' ? 'active' : ''}`}
                  onClick={() => setServiceType('standard')}
                >
                  <div className="service-option-title">Standard Delivery</div>
                  <div className="service-option-desc">3–5 days · Base rate (1×)</div>
                </button>
                <button
                  type="button"
                  className={`service-option ${serviceType === 'express' ? 'active' : ''}`}
                  onClick={() => setServiceType('express')}
                >
                  <div className="service-option-title">Express Priority</div>
                  <div className="service-option-desc">1–2 days · Priority (1.5×)</div>
                </button>
              </div>
              <select
                id="serviceType"
                className="form-select"
                style={{ marginTop: '0.6rem' }}
                value={serviceType}
                onChange={(e) => setServiceType(e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="express">Express (1.5x)</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting || loadingHubs}
            >
              {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
            </button>
          </form>
        </div>

        <div className="fare-summary">
          <div className="stat-label" style={{ color: '#5eead4' }}>
            Live Fare Summary
          </div>
          <h2 style={{ margin: '0.35rem 0 1rem', fontSize: '1.25rem' }}>
            Shipment Breakdown
          </h2>

          <div className="fare-row">
            <span>Origin Hub</span>
            <strong>{selectedHub ? selectedHub.city : '—'}</strong>
          </div>
          <div className="fare-row">
            <span>Destination</span>
            <strong>{destinationCity.trim() || '—'}</strong>
          </div>
          <div className="fare-row">
            <span>Base Handling Fee</span>
            <span>₹{baseFare}</span>
          </div>
          <div className="fare-row">
            <span>Weight ({validWeight} kg × ₹20)</span>
            <span>₹{weightFare}</span>
          </div>
          <div className="fare-row" style={{ borderBottom: 'none' }}>
            <span>Service Multiplier</span>
            <span>{serviceType === 'express' ? '1.5× (Express)' : '1.0× (Standard)'}</span>
          </div>

          <div className="estimate-box">Estimated charge: ₹{estimatedCharge}</div>

          <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>
            Final fare is verified and calculated securely on the SwiftParcel server upon confirmation.
          </p>
        </div>
      </div>
    </div>
  );
}
