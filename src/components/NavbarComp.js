// components/NavbarComp.js
import React from 'react';
import { Link } from 'react-router-dom';

export default function NavbarComp({ user, onLogout }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
      <div className="container">
        <Link className="navbar-brand" to="/">Lecturer Reporting</Link>
        <div className="collapse navbar-collapse">
          <ul className="navbar-nav me-auto">
            {user && <li className="nav-item"><Link className="nav-link" to="/reports">Reports</Link></li>}
          </ul>
          <ul className="navbar-nav">
            {!user && <>
              <li className="nav-item"><Link className="nav-link" to="/login">Login</Link></li>
              <li className="nav-item"><Link className="nav-link" to="/register">Register</Link></li>
            </>}
            {user && <>
              <li className="nav-item nav-link">Hello, {user.fullname || user.name}</li>
              <li className="nav-item"><button className="btn btn-outline-light" onClick={onLogout}>Logout</button></li>
            </>}
          </ul>
        </div>
      </div>
    </nav>
  );
}
