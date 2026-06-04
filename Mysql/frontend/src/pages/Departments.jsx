import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Departments() {
  const [depts, setDepts] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ DepartName: '' });
  const [search, setSearch] = useState('');

  const load = () => axios.get('/api/departments').then(r => setDepts(r.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ DepartName: '' }); setModal(true); };
  const openEdit = (d) => { setEditing(d); setForm({ DepartName: d.DepartName }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) await axios.put(`/api/departments/${editing.DeptID}`, form);
    else await axios.post('/api/departments', form);
    setModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this department?')) return;
    await axios.delete(`/api/departments/${id}`);
    load();
  };

  const filtered = depts.filter(d => d.DepartName.toLowerCase().includes(search.toLowerCase()));

  return (
    <>
      <div className="card">
        <div className="card-header">
          <h3>Departments ({filtered.length})</h3>
          <div style={{ display: 'flex', gap: 10 }}>
            <input className="search-bar" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
            <button className="btn btn-primary" onClick={openCreate}>+ Add Department</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Department Name</th>
                <th>Employees</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={d.DeptID}>
                  <td>{i + 1}</td>
                  <td><strong>{d.DepartName}</strong></td>
                  <td><span className="badge badge-info">{d.employeeCount} employees</span></td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(d)} style={{ marginRight: 6 }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.DeptID)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan="4" style={{ textAlign: 'center', color: '#999', padding: 32 }}>No departments found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2>{editing ? 'Edit Department' : 'Add Department'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Department Name</label>
                <input value={form.DepartName} onChange={e => setForm(f => ({ ...f, DepartName: e.target.value }))} required placeholder="e.g. Sales & Marketing" />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-outline" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
