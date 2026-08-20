import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Stethoscope, Home, CalendarPlus, Users } from 'lucide-react';

/**
 * Task 2: Navigation Component with React Router NavLinks
 * Provides client-side routing without full page reload.
 */
const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="container nav-container">
        {/* Brand Logo & Name */}
        <Link to="/" className="nav-brand">
          <div className="brand-icon">
            <Stethoscope size={22} />
          </div>
          <span>MedCare<span style={{ color: 'var(--secondary)' }}>Plus</span></span>
        </Link>

        {/* Navigation Links */}
        <ul className="nav-links">
          <li>
            <NavLink
              to="/"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              end
            >
              <Home size={18} />
              <span>Home</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/doctors"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Users size={18} />
              <span>Doctors</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/booking"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <CalendarPlus size={18} />
              <span>Book Appointment</span>
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;
