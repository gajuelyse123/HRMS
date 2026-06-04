const { pool } = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, COUNT(e.EmpID) as employeeCount
       FROM departments d
       LEFT JOIN employees e ON d.DeptID = e.DeptID
       GROUP BY d.DeptID ORDER BY d.DepartName`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM departments WHERE DeptID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Department not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  const { DepartName } = req.body;
  try {
    const [result] = await pool.query('INSERT INTO departments (DepartName) VALUES (?)', [DepartName]);
    res.status(201).json({ message: 'Department created', DeptID: result.insertId, DepartName });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  const { DepartName } = req.body;
  try {
    const [result] = await pool.query('UPDATE departments SET DepartName = ? WHERE DeptID = ?', [DepartName, req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Department not found' });
    res.json({ message: 'Department updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM departments WHERE DeptID = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Department not found' });
    res.json({ message: 'Department deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
