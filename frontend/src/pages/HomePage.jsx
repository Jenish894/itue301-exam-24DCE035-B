import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { CalendarCheck, Users, Clock, ShieldCheck, ArrowRight, Activity, Plus } from 'lucide-react';

const HomePage = () => {
  // Sample appointments demonstrating Task 1 props and status badges
  const [appointments, setAppointments] = useState([
    {
      _id: '1',
      patientName: 'Amit Verma',
      doctorName: 'Dr. Rajesh Sharma',
      date: '2026-08-22',
      timeSlot: '10:00 AM - 10:30 AM',
      status: 'confirmed',
      reason: 'Routine cardiology follow-up and blood pressure checkup.',
    },
    {
      _id: '2',
      patientName: 'Rohan Shah',
      doctorName: 'Dr. Priya Patel',
      date: '2026-08-23',
      timeSlot: '02:00 PM - 02:30 PM',
      status: 'pending',
      reason: 'Consultation for persistent migraines and dizziness.',
    },
    {
      _id: '3',
      patientName: 'Kavita Mehta',
      doctorName: 'Dr. Vikram Malhotra',
      date: '2026-08-21',
      timeSlot: '11:30 AM - 12:00 PM',
      status: 'cancelled',
      reason: 'Knee joint pain assessment (Patient rescheduled due to travel).',
    },
  ]);

  // Attempt to fetch fresh appointments from backend API if available
  useEffect(() => {
    fetch('/api/v1/appointments')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data && res.data.length > 0) {
          setAppointments(res.data);
        }
      })
      .catch((err) => {
        console.log('Backend not reached yet, showing sample appointments for Task 1.');
      });
  }, []);

  return (
    <div className="container">
      {/* Hero Banner */}
      <section className="hero-banner animate-fade">
        <div className="hero-content">
          <span className="hero-badge">MedCare Plus Hospital</span>
          <h1 className="hero-title">Intelligent Hospital Appointment System</h1>
          <p className="hero-description">
            Experience seamless medical consultations with top specialists. Book appointments, manage doctor schedules, and track visit statuses in real-time.
          </p>
          <div className="hero-buttons">
            <Link to="/booking" className="btn btn-primary">
              <CalendarCheck size={18} />
              <span>Book Appointment</span>
            </Link>
            <Link to="/doctors" className="btn btn-secondary">
              <Users size={18} />
              <span>View Specialists</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Stats Grid */}
      <div className="stats-grid animate-fade">
        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: '#e0f2fe', color: '#0284c7' }}>
            <Users size={26} />
          </div>
          <div>
            <div className="stat-number">15+</div>
            <div className="stat-label">Specialist Doctors</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: '#dcfce7', color: '#16a34a' }}>
            <Activity size={26} />
          </div>
          <div>
            <div className="stat-number">99.4%</div>
            <div className="stat-label">Patient Satisfaction</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: '#fef3c7', color: '#d97706' }}>
            <Clock size={26} />
          </div>
          <div>
            <div className="stat-number">24/7</div>
            <div className="stat-label">Emergency Desk</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon-wrapper" style={{ background: '#f3e8ff', color: '#9333ea' }}>
            <ShieldCheck size={26} />
          </div>
          <div>
            <div className="stat-number">100%</div>
            <div className="stat-label">Verified Care</div>
          </div>
        </div>
      </div>

      {/* Recent / Featured Appointments (Task 1 & Task 2 Demonstration) */}
      <section className="animate-fade" style={{ marginTop: '2.5rem' }}>
        <div className="section-header">
          <div>
            <h2 className="section-title">
              <CalendarCheck size={22} color="var(--primary)" />
              Recent Appointments
            </h2>
            <p className="page-subtitle">Demonstrating reusable AppointmentCard props & dynamic status badges</p>
          </div>

          <Link to="/booking" className="btn btn-solid-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            <Plus size={16} />
            <span>New Appointment</span>
          </Link>
        </div>

        {/* Passing props to reusable AppointmentCard component */}
        <div className="appointments-grid">
          {appointments.map((apt) => (
            <AppointmentCard
              key={apt._id || `${apt.patientName}-${apt.date}`}
              patientName={apt.patientName}
              doctorName={apt.doctorName}
              date={apt.date}
              timeSlot={apt.timeSlot}
              status={apt.status}
              reason={apt.reason}
            />
          ))}
        </div>
      </section>
    </div>
  );
};

export default HomePage;
