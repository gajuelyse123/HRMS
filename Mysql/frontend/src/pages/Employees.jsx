import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  EmpFirstName: '',
  EmpLastName: '',
  EmpGender: 'Male',
  EmpDateOfBirth: '',
  EmpEmail: '',
  EmpTelephone: '',
  EmpAddress: '',
  EmpHireDate: '',
  EmpStatus: 'Active',
  DeptID: '',
  PosID: '',
  UserName: '',
  Password: '',
  Role: 'Employee',
};

export default function Employees() {
  const { user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [error, setError] = useState('');
  const role = user?.Role || user?.role;
  const canCreateEmployees = role === 'Admin';

  const load = () => {
    axios.get('/api/employees').then(r => setEmployees(r.data));
    axios.get('/api/departments').then(r => setDepartments(r.data));
    axios.get('/api/positions').then(r => setPositions(r.data));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setError('');
    setForm(emptyForm);
    setModal(true);
  };

  const openEdit = (employee) => {
    setEditing(employee);
    setError('');
    setForm({
      EmpFirstName: employee.EmpFirstName,
      EmpLastName: employee.EmpLastName,
      EmpGender: employee.EmpGender,
      EmpDateOfBirth: employee.EmpDateOfBirth?.split('T')[0] || '',
      EmpEmail: employee.EmpEmail,
      EmpTelephone: employee.EmpTelephone,
      EmpAddress: employee.EmpAddress,
      EmpHireDate: employee.EmpHireDate?.split('T')[0] || '',
      EmpStatus: employee.EmpStatus,
      DeptID: employee.DeptID || '',
      PosID: employee.PosID || '',
      UserName: employee.UserName || '',
      Password: '',
      Role: employee.Role || 'Employee',
    });
    setModal(true);
  };

  const handleChange = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editing) await axios.put(`/api/employees/${editing.EmpID}`, form);
      else await axios.post('/api/employees', form);
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save employee');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this employee?')) return;
    await axios.delete(`/api/employees/${id}`);
    load();
  };

  const filtered = employees.filter(employee => {
    const name = `${employee.EmpFirstName} ${employee.EmpLastName} ${employee.EmpEmail} ${employee.UserName || ''}`.toLowerCase();
    const matchSearch = name.includes(search.toLowerCase());
    const matchDept = !filterDept || String(employee.DeptID) === filterDept;
    const matchStatus = !filterStatus || employee.EmpStatus === filterStatus;
    return matchSearch && matchDept && matchStatus;
  });

  const statusBadge = (status) => {
    if (status === 'Active') return 'badge-success';
    if (status === 'On Leave') return 'badge-warning';
    return 'badge-danger';
  };

  return (
    <>
      <div className="card">
        <div className="card-header">
          <h3>Employees ({filtered.length})</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <input className="search-bar" placeholder="Search name, email, username" value={search} onChange={e => setSearch(e.target.value)} />
            <select className="search-bar" style={{ width: 160 }} value={filterDept} onChange={e => setFilterDept(e.target.value)}>
              <option value="">All Departments</option>
              {departments.map(d => <option key={d.DeptID} value={d.DeptID}>{d.DepartName}</option>)}
            </select>
            <select className="search-bar" style={{ width: 130 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              <option>Active</option>
              <option>Inactive</option>
              <option>On Leave</option>
            </select>
            {canCreateEmployees && <button className="btn btn-primary" onClick={openCreate}>Add Employee</button>}
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Name</th>
                <th>Gender</th>
                <th>Email</th>
                <th>Telephone</th>
                <th>Department</th>
                <th>Position</th>
                <th>Username</th>
                <th>Role</th>
                <th>Hire Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((employee, index) => (
                <tr key={employee.EmpID}>
                  <td>{index + 1}</td>
                  <td><strong>{employee.EmpFirstName} {employee.EmpLastName}</strong></td>
                  <td>{employee.EmpGender}</td>
                  <td>{employee.EmpEmail}</td>
                  <td>{employee.EmpTelephone}</td>
                  <td>{employee.DepartName || '-'}</td>
                  <td>{employee.PosName || '-'}</td>
                  <td>{employee.UserName || '-'}</td>
                  <td>{employee.Role || '-'}</td>
                  <td>{employee.EmpHireDate?.split('T')[0]}</td>
                  <td><span className={`badge ${statusBadge(employee.EmpStatus)}`}>{employee.EmpStatus}</span></td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(employee)} style={{ marginRight: 6 }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(employee.EmpID)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!filtered.length && (
                <tr><td colSpan="12" style={{ textAlign: 'center', color: '#999', padding: 32 }}>No employees found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2>{editing ? 'Edit Employee' : 'Add New Employee'}</h2>
            {error && <div className="error-msg">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label>First Name</label>
                  <input name="EmpFirstName" value={form.EmpFirstName} onChange={handleChange} required placeholder="Jean" />
                </div>
                <div className="form-group">
                  <label>Last Name</label>
                  <input name="EmpLastName" value={form.EmpLastName} onChange={handleChange} required placeholder="Habimana" />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select name="EmpGender" value={form.EmpGender} onChange={handleChange}>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input name="EmpDateOfBirth" type="date" value={form.EmpDateOfBirth} onChange={handleChange} required />
                </div>
                <div className="form-group full">
                  <label>Email</label>
                  <input name="EmpEmail" type="email" value={form.EmpEmail} onChange={handleChange} required placeholder="jean@dab.rw" />
                </div>
                <div className="form-group">
                  <label>Telephone</label>
                  <input name="EmpTelephone" value={form.EmpTelephone} onChange={handleChange} required placeholder="+250788000000" />
                </div>
                <div className="form-group">
                  <label>Hire Date</label>
                  <input name="EmpHireDate" type="date" value={form.EmpHireDate} onChange={handleChange} required />
                </div>
                <div className="form-group full">
                  <label>Address</label>
                  <input name="EmpAddress" value={form.EmpAddress} onChange={handleChange} required placeholder="KG 15 Ave, Kigali" />
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <select name="DeptID" value={form.DeptID} onChange={handleChange}>
                    <option value="">Select Department</option>
                    {departments.map(d => <option key={d.DeptID} value={d.DeptID}>{d.DepartName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Position</label>
                  <select name="PosID" value={form.PosID} onChange={handleChange}>
                    <option value="">Select Position</option>
                    {positions.map(p => <option key={p.PosID} value={p.PosID}>{p.PosName}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select name="EmpStatus" value={form.EmpStatus} onChange={handleChange}>
                    <option>Active</option>
                    <option>Inactive</option>
                    <option>On Leave</option>
                  </select>
                </div>

                {!editing && (
                  <>
                    <div className="form-group full section-label">
                      <span>Login account</span>
                    </div>
                    <div className="form-group">
                      <label>Username</label>
                      <input name="UserName" value={form.UserName} onChange={handleChange} required placeholder="employee.username" />
                    </div>
                    <div className="form-group">
                      <label>Password</label>
                      <input name="Password" type="password" value={form.Password} onChange={handleChange} required placeholder="Temporary password" />
                    </div>
                    <div className="form-group">
                      <label>Role</label>
                      <select name="Role" value={form.Role} onChange={handleChange}>
                        <option>Employee</option>
                        <option>HR</option>
                        <option>Admin</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update Employee' : 'Add Employee'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
