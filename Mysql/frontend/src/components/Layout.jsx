import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', roles: ['Admin', 'HR', 'Employee'] },
  { path: '/employees', label: 'Employees', roles: ['Admin', 'HR'] },
  { path: '/departments', label: 'Departments', roles: ['Admin', 'HR'] },
  { path: '/positions', label: 'Positions', roles: ['Admin', 'HR'] },
];

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/employees': 'Employees',
  '/departments': 'Departments',
  '/positions': 'Positions',
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const role = user?.Role || user?.role;
  const visibleNavItems = navItems.filter(item => item.roles.includes(role));

  return (
    <div className="layout">
      <header className="navbar">
        <button className="navbar-brand" onClick={() => navigate('/dashboard')}>
          <strong>DAB Enterprise</strong>
          <span>HRMS MySQL</span>
        </button>

        <nav className="navbar-nav" aria-label="Main navigation">
          {visibleNavItems.map(item => (
            <button
              key={item.path}
              className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="navbar-user">
          <div className="user-summary">
            <span>{user?.EmpFirstName || user?.firstName} {user?.EmpLastName || user?.lastName}</span>
            <small>{role}</small>
          </div>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="main">
        <div className="topbar">
          <h1>{pageTitles[location.pathname] || 'HRMS'}</h1>
        </div>
        <div className="page">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
