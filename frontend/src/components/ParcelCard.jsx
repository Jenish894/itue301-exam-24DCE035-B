import { useState } from 'react';

const STATUS_COLOR_MAP = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

const DELIVERY_STEPS = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const [copied, setCopied] = useState(false);
  const badgeColor = STATUS_COLOR_MAP[status] || '#6b7280';
  const currentStepIndex = DELIVERY_STEPS.indexOf(status);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(trackingId).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="parcel-card">
      <div className="parcel-card-top">
        <span className="tracking-id">{trackingId}</span>
        <div className="badge-group">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span className="status-pill" style={{ backgroundColor: badgeColor }}>
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-details">
        <div>
          <span>Destination: </span>
          <strong>{destinationCity}</strong>
        </div>
        <div>
          <span>Weight: </span>
          <strong>{weightKg} kg</strong>
        </div>
        <div>
          <span>Service: </span>
          <strong style={{ textTransform: 'capitalize' }}>{serviceType}</strong>
        </div>
        <div>
          <span>Charge: </span>
          <strong>₹{charge}</strong>
        </div>
      </div>

      <div className="progress-track" aria-label="Delivery progress">
        {DELIVERY_STEPS.map((step, idx) => {
          const isCancelled = status === 'cancelled';
          const isDone = !isCancelled && currentStepIndex >= idx;
          return (
            <div key={step} className="progress-step">
              <div
                className={`progress-bar ${
                  isCancelled ? 'cancelled' : isDone ? 'done' : ''
                }`}
              />
              <span className="progress-label">{step.replace(/-/g, ' ')}</span>
            </div>
          );
        })}
      </div>

      <div className="parcel-card-actions">
        <button type="button" className="btn btn-ghost" onClick={handleCopy}>
          {copied ? 'Copied ID!' : 'Copy Tracking ID'}
        </button>

        {status === 'booked' && onCancel && (
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
