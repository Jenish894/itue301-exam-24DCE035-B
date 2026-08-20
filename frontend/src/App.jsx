import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import DoctorsPage from './pages/DoctorsPage';
import BookingPage from './pages/BookingPage';
import './App.css';

function App() {
  return (
    <div className="app-container">
      {/* Navigation Component with React Router links */}
      <Navbar />

      {/* Main Routed Page Content */}
      <main className="main-content">
        <Routes>
          {/* Task 2 Configured Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/booking" element={<BookingPage />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <p>© 2026 MedCare Plus Hospital Appointment System — ITUE301 Examination</p>
          <p style={{ fontSize: '0.8rem', marginTop: '0.35rem' }}>
            Built with React, React Router, Express.js, and MongoDB / Mongoose
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
