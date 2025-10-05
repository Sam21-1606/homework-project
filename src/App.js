// App.js
import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import NavbarComp from './components/NavbarComp';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import ReportsPage from './components/ReportsPage';
import { setToken } from './api';

function App() {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  });

  useEffect(() => {
    if (user?.token) setToken(user.token);
  }, [user]);

  const handleLogin = (data) => {
    localStorage.setItem('user', JSON.stringify(data));
    setToken(data.token);
    setUser({ ...data.user, token: data.token });
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  return (
    <BrowserRouter>
      <NavbarComp user={user} onLogout={handleLogout} />
      <div className="container mt-4">
        <Routes>
          <Route path="/" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
          <Route path="/login" element={<Login onLogin={handleLogin} />} />
          <Route path="/register" element={<Register onRegister={handleLogin} />} />
          <Route path="/reports/*" element={<ReportsPage user={user} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
