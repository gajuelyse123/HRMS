import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../context/AuthContext';

const getRole = (user) => user?.Role || user?.role;

function EmployeeDashboard({ user }) {
  const fullName = `${user?.EmpFirstName || user?.firstName || ''} ${user?.EmpLastName || user?.lastName || ''}`.trim();

  return (
    <div className="employee-dashboard">
      <div className="card profile-card">
        <div className="profile-header">
          <div>
            <h3>{fullName || 'Employee'}</h3>
            <p>{user?.PosName || 'Position not assigned'}</p>
          </div>
          <span className={`badge ${user?.EmpStatus === 'Active' ? 'badge-success' : user?.EmpStatus === 'On Leave' ? 'badge-warning' : 'badge-danger'}`}>
            {user?.EmpStatus || 'Active'}
          </span>
        </div>
        <div className="info-grid">
          <div>
            <span>Username</span>
            <strong>{user?.UserName || user?.username || '-'}</strong>
          </div>
          <div>
            <span>Role</span>
            <strong>{getRole(user) || '-'}</strong>
          </div>
          <div>
            <span>Employee ID</span>
            <strong>{user?.EmpID || user?.empId || '-'}</strong>
          </div>
          <div>
            <span>Email</span>
            <strong>{user?.EmpEmail || '-'}</strong>
          </div>
          <div>
            <span>Telephone</span>
            <strong>{user?.EmpTelephone || '-'}</strong>
          </div>
          <div>
            <span>Department</span>
            <strong>{user?.DepartName || '-'}</strong>
          </div>
          <div>
            <span>Position</span>
            <strong>{user?.PosName || '-'}</strong>
          </div>
          <div>
            <span>Hire Date</span>
            <strong>{user?.EmpHireDate?.split('T')[0] || '-'}</strong>
          </div>
          <div>
            <span>Required Qualification</span>
            <strong>{user?.RequiredQualification || '-'}</strong>
          </div>
          <div>
            <span>Address</span>
            <strong>{user?.EmpAddress || '-'}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const role = getRole(user);

  useEffect(() => {
    if (role === 'Employee') {
      setLoading(false);
      return;
    }

    axios.get('/api/employees/stats')
      .then(r => setStats(r.data))
      .finally(() => setLoading(false));
  }, [role]);

  if (role === 'Employee') return <EmployeeDashboard user={user} />;

  if (loading) return <p>Loading dashboard...</p>;
  if (!stats) return <p>Failed to load stats.</p>;

  return (
    <>
      <div className="stats-grid">
        <div className="stat-card blue">
          <span className="label">Total Employees</span>
          <span className="value">{stats.total}</span>
        </div>
        <div className="stat-card green">
          <span className="label">Active</span>
          <span className="value">{stats.active}</span>
        </div>
        <div className="stat-card orange">
          <span className="label">On Leave</span>
          <span className="value">{stats.onLeave}</span>
        </div>
        <div className="stat-card red">
          <span className="label">Inactive</span>
          <span className="value">{stats.inactive}</span>
        </div>
        <div className="stat-card blue">
          <span className="label">Departments</span>
          <span className="value">{stats.deptCount}</span>
        </div>
        <div className="stat-card green">
          <span className="label">Positions</span>
          <span className="value">{stats.posCount}</span>
        </div>
      </div>

      <div className="chart-grid">
        <div className="card">
          <div className="card-header"><h3>Employees by Department</h3></div>
          <div style={{ padding: 16, height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byDept}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f5" />
                <XAxis dataKey="DepartName" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#1f4f7a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h3>Recently Added Employees</h3></div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Department</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent.map(e => (
                  <tr key={e.EmpID}>
                    <td>{e.EmpFirstName} {e.EmpLastName}</td>
                    <td>{e.DepartName || '-'}</td>
                    <td>
                      <span className={`badge ${e.EmpStatus === 'Active' ? 'badge-success' : e.EmpStatus === 'On Leave' ? 'badge-warning' : 'badge-danger'}`}>
                        {e.EmpStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
