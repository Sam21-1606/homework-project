// components/Dashboard.js
import React from 'react';
import { Link } from 'react-router-dom';

export default function Dashboard({ user }) {
  // show different options depending on role
  return (
    <div>
      <h2>Dashboard</h2>
      <p>Role: <strong>{user.role}</strong></p>
      <div className="row">
        <div className="col-md-4">
          <div className="card p-3">
            <h5>Reports</h5>
            <p>Submit and view lecture reports.</p>
            <Link to="/reports" className="btn btn-primary">Go to Reports</Link>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card p-3">
            <h5>Monitoring</h5>
            <p>Student and class monitoring.</p>
            <button className="btn btn-outline-secondary" disabled>Monitoring (TBD)</button>
          </div>
        </div>
      </div>
    </div>
  );
}
