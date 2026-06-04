import React, { useEffect, useState } from 'react';
import axios from 'axios';

export default function Positions() {
  const [positions, setPositions] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ PosName: '', RequiredQualification: '' });
  const [search, setSearch] = useState('');

  const load = () => axios.get('/api/positions').then(r => setPositions(r.data));
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm({ PosName: '', RequiredQualification: '' }); setModal(true); };
  const openEdit = (p) => { setEditing(p); setForm({ PosName: p.PosName, RequiredQualification: p.RequiredQualification }); setModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) await axios.put(`/api/positions/${editing.PosID}`, form);
    else await axios.post('/api/positions', form);
    setModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this position?')) return;
    await axios.delete(`/api/positions/${id}`);
    load();
  };

  const filtered = positions.filter(p =>
    p.PosName.toLowerCase().includes(search.toLowerCase()) ||
    p.RequiredQualification.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="card">
        <div className="card-header">
          <h3>Positions ({filtered.length})</h3>
          <div style={{ display: 'flex', gap: 10 }}>
            <input className="search-bar" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
            <button className="btn btn-primary" onClick={openCreate}>+ Add Position</button>
          </div>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Position Name</th>
                <th>Required Qualification</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p, i) => (
                <tr key={p.PosID}>
                  <td>{i + 1}</td>
                  <td><strong>{p.PosName}</strong></td>
                  <td>{p.RequiredQualification}</td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)} style={{ marginRight: 6 }}>Edit</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.PosID)}>Delete</button>
                  </td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan="4" style={{ textAlign: 'center', color: '#999', padding: 32 }}>No positions found.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <h2>{editing ? 'Edit Position' : 'Add Position'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group" style={{ marginBottom: 14 }}>
                <label>Position Name</label>
                <input value={form.PosName} onChange={e => setForm(f => ({ ...f, PosName: e.target.value }))} required placeholder="e.g. Sales Manager" />
              </div>
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label>Required Qualification</label>
                <input value={form.RequiredQualification} onChange={e => setForm(f => ({ ...f, RequiredQualification: e.target.value }))} required placeholder="e.g. Bachelor's Degree in Business" />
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
