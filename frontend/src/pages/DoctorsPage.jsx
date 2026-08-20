import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Mail, CheckCircle, XCircle, RefreshCw, AlertCircle, CalendarPlus } from 'lucide-react';

/**
 * Task 4: REST API Consumption in React
 * Fetches doctor list from GET /api/v1/doctors asynchronously inside useEffect()
 * Maintains three states: data, loading, error
 */
const DoctorsPage = () => {
  // Three required states (Task 4 requirement)
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDoctors = async () => {
    setLoading(true);
    setError(null);
    try {
      // Async fetch call to Express backend API
      const response = await fetch('/api/v1/doctors');

      if (!response.ok) {
        throw new Error(`Server returned HTTP status ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        setData(result.data);
      } else {
        throw new Error(result.message || 'Failed to parse doctor list from response');
      }
    } catch (err) {
      console.error('Error fetching doctors:', err);
      setError(err.message || 'Unable to connect to the backend server. Please verify the Express API is running.');
    } finally {
      setLoading(false);
    }
  };

  // useEffect() to trigger asynchronous API call when component mounts
  useEffect(() => {
    fetchDoctors();
  }, []);

  return (
    <div className="container animate-fade">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Medical Specialists & Doctors</h1>
          <p className="page-subtitle">
            Consuming Express REST API: <code style={{ background: '#e2e8f0', padding: '0.2rem 0.4rem', borderRadius: 4 }}>GET /api/v1/doctors</code>
          </p>
        </div>

        <button
          onClick={fetchDoctors}
          className="btn btn-secondary"
          style={{ background: 'white', color: 'var(--primary)', border: '1px solid var(--border-color)' }}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          <span>Refresh List</span>
        </button>
      </div>

      {/* State 1: Loading Indicator */}
      {loading && (
        <div className="loading-box">
          <RefreshCw size={42} className="animate-spin" color="var(--primary)" />
          <h3 style={{ fontSize: '1.25rem' }}>Loading Doctors from Express API...</h3>
          <p style={{ color: 'var(--text-muted)' }}>Retrieving doctor directory asynchronously from backend</p>
        </div>
      )}

      {/* State 2: Error Message Indicator */}
      {!loading && error && (
        <div className="error-box">
          <AlertCircle size={28} style={{ flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <h4 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>Failed to Load Doctors</h4>
            <p style={{ fontSize: '0.9rem' }}>{error}</p>
          </div>
          <button
            onClick={fetchDoctors}
            className="btn btn-solid-primary"
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
          >
            Retry
          </button>
        </div>
      )}

      {/* State 3: Doctor Data rendered from API response */}
      {!loading && !error && (
        <div>
          {data.length === 0 ? (
            <div className="empty-box">
              <Stethoscope size={48} style={{ opacity: 0.4, marginBottom: '1rem' }} />
              <h3>No doctors found</h3>
              <p>No doctor records were returned by the backend API.</p>
            </div>
          ) : (
            <div className="doctors-grid">
              {data.map((doctor) => (
                <div key={doctor._id || doctor.email || doctor.name} className="doctor-card animate-fade">
                  {/* Header: Name and Specialisation */}
                  <div className="doctor-header">
                    <div className="doctor-avatar">
                      {doctor.name ? doctor.name.replace('Dr. ', '').charAt(0) : 'D'}
                    </div>
                    <div>
                      <h3 className="doctor-name">{doctor.name}</h3>
                      <span className="doctor-specialisation">{doctor.specialisation}</span>
                    </div>
                  </div>

                  {/* Doctor Meta Information */}
                  <div className="doctor-meta">
                    {/* Availability */}
                    <div className="doctor-meta-item">
                      <span className={`availability-badge ${doctor.available ? 'available' : 'unavailable'}`}>
                        {doctor.available ? (
                          <>
                            <CheckCircle size={13} />
                            <span>Available for Consultation</span>
                          </>
                        ) : (
                          <>
                            <XCircle size={13} />
                            <span>Currently Unavailable</span>
                          </>
                        )}
                      </span>
                    </div>

                    {/* Email */}
                    {doctor.email && (
                      <div className="doctor-meta-item" style={{ marginTop: '0.25rem' }}>
                        <Mail size={15} style={{ color: 'var(--text-muted)' }} />
                        <span>{doctor.email}</span>
                      </div>
                    )}
                  </div>

                  {/* Action Link to Booking */}
                  <div className="doctor-actions">
                    <Link
                      to={`/booking?doctor=${encodeURIComponent(doctor.name)}`}
                      className="btn btn-solid-primary"
                      style={{ width: '100%', padding: '0.65rem 1rem', fontSize: '0.9rem' }}
                    >
                      <CalendarPlus size={16} />
                      <span>Book Appointment</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DoctorsPage;
