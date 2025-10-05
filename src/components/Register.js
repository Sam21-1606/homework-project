import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Register({ onRegister }) {
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [password, setPassword] = useState("");
  const [faculty, setFaculty] = useState("");
  const [registeredCount, setRegisteredCount] = useState(0);
  const [err, setErr] = useState(null);

  const nav = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);

    try {
      // ✅ Use environment variable or fallback
      const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

      const res = await axios.post(`${API_URL}/api/auth/register`, {
        name: fullname, // must match backend model
        email,
        password,
        role,
        faculty_name: faculty,
        total_registered_students: Number(registeredCount),
      });

      console.log("✅ Registration success:", res.data);

      // Call parent callback if needed
      if (onRegister) {
        onRegister({ token: res.data.token, user: res.data.user });
      }

      // Navigate to home or login page
      nav("/");
    } catch (error) {
      console.error("❌ Registration failed:", error.response?.data || error.message);
      setErr(error.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-7">
        <h3 className="mb-3">Register</h3>
        {err && <div className="alert alert-danger">{err}</div>}

        <form onSubmit={submit}>
          <div className="mb-2">
            <label>Full name</label>
            <input
              className="form-control"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              required
            />
          </div>

          <div className="mb-2">
            <label>Email</label>
            <input
              className="form-control"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-2">
            <label>Password</label>
            <input
              className="form-control"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="mb-2">
            <label>Role</label>
            <select className="form-select" value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="student">Student</option>
              <option value="lecturer">Lecturer</option>
              <option value="prl">Principal Lecturer (PRL)</option>
              <option value="pl">Program Leader (PL)</option>
            </select>
          </div>

          <div className="mb-2">
            <label>Faculty Name (optional)</label>
            <input
              className="form-control"
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
            />
          </div>

          <div className="mb-2">
            <label>Total Registered Students (optional)</label>
            <input
              className="form-control"
              type="number"
              value={registeredCount}
              onChange={(e) => setRegisteredCount(e.target.value)}
            />
          </div>

          <button className="btn btn-success w-100">Create account</button>
        </form>
      </div>
    </div>
  );
}
