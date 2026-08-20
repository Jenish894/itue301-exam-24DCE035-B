import React from 'react';
import { Calendar, Clock, User, Stethoscope, FileText, CheckCircle2, Clock3, XCircle } from 'lucide-react';

/**
 * Task 1: Reusable AppointmentCard component
 * Accepts required props: patientName, doctorName, date, timeSlot, status
 * (Also supports optional reason prop for enhanced detail)
 */
const AppointmentCard = ({ patientName, doctorName, date, timeSlot, status, reason }) => {
  // Normalize status for dynamic styling
  const normalizedStatus = (status || 'pending').toLowerCase();

  // Helper to render appropriate status icon
  const renderStatusIcon = (st) => {
    switch (st) {
      case 'confirmed':
        return <CheckCircle2 size={14} />;
      case 'cancelled':
        return <XCircle size={14} />;
      case 'pending':
      default:
        return <Clock3 size={14} />;
    }
  };

  return (
    <div className="appointment-card animate-fade">
      {/* Header: Patient Info & Dynamic Status Badge */}
      <div className="appointment-card-header">
        <div className="patient-info">
          <div className="patient-avatar">
            {patientName ? patientName.charAt(0).toUpperCase() : 'P'}
          </div>
          <div>
            <div className="patient-name">{patientName || 'Anonymous Patient'}</div>
            <div className="patient-role">Patient</div>
          </div>
        </div>

        {/* Dynamic status badge changing appearance based on status */}
        <span className={`status-badge ${normalizedStatus}`}>
          {renderStatusIcon(normalizedStatus)}
          <span>{normalizedStatus}</span>
        </span>
      </div>

      {/* Appointment Details displaying all required props */}
      <div className="appointment-details">
        <div className="detail-row">
          <Stethoscope size={16} className="detail-icon" />
          <span className="detail-label">Doctor:</span>
          <span className="detail-value">{doctorName || 'Not Assigned'}</span>
        </div>

        <div className="detail-row">
          <Calendar size={16} className="detail-icon" />
          <span className="detail-label">Date:</span>
          <span className="detail-value">{date || 'N/A'}</span>
        </div>

        <div className="detail-row">
          <Clock size={16} className="detail-icon" />
          <span className="detail-label">Time Slot:</span>
          <span className="detail-value">{timeSlot || 'N/A'}</span>
        </div>
      </div>

      {/* Optional Reason snippet if provided */}
      {reason && (
        <div className="appointment-reason">
          <strong>Note: </strong> {reason}
        </div>
      )}
    </div>
  );
};

export default AppointmentCard;
