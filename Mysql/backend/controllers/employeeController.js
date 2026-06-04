const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');

const baseQuery = `
  SELECT e.*, d.DepartName, p.PosName, p.RequiredQualification, u.UserName, u.Role
  FROM employees e
  LEFT JOIN departments d ON e.DeptID = d.DeptID
  LEFT JOIN positions p ON e.PosID = p.PosID
  LEFT JOIN users u ON e.EmpID = u.EmpID
`;

exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query(baseQuery + ' ORDER BY e.EmpLastName');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const [rows] = await pool.query(baseQuery + ' WHERE e.EmpID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Employee not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  const {
    EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth,
    EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DeptID, PosID,
    UserName, Password, Role
  } = req.body;
  if (!UserName || !Password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO employees
       (EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail,
        EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DeptID, PosID)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail,
       EmpTelephone, EmpAddress, EmpHireDate, EmpStatus || 'Active', DeptID || null, PosID || null]
    );

    const hashed = await bcrypt.hash(Password, 10);
    await conn.query(
      'INSERT INTO users (UserName, Password, EmpID, Role) VALUES (?, ?, ?, ?)',
      [UserName, hashed, result.insertId, Role || 'Employee']
    );

    await conn.commit();
    res.status(201).json({ message: 'Employee and login account created', EmpID: result.insertId });
  } catch (err) {
    await conn.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email or username already exists' });
    }
    res.status(500).json({ message: err.message });
  } finally {
    conn.release();
  }
};

exports.update = async (req, res) => {
  const {
    EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth,
    EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DeptID, PosID
  } = req.body;
  try {
    const [result] = await pool.query(
      `UPDATE employees SET
        EmpFirstName=?, EmpLastName=?, EmpGender=?, EmpDateOfBirth=?, EmpEmail=?,
        EmpTelephone=?, EmpAddress=?, EmpHireDate=?, EmpStatus=?, DeptID=?, PosID=?
       WHERE EmpID=?`,
      [EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail,
       EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DeptID || null, PosID || null, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM employees WHERE EmpID = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [[{ total }]] = await pool.query('SELECT COUNT(*) as total FROM employees');
    const [[{ active }]] = await pool.query("SELECT COUNT(*) as active FROM employees WHERE EmpStatus='Active'");
    const [[{ onLeave }]] = await pool.query("SELECT COUNT(*) as onLeave FROM employees WHERE EmpStatus='On Leave'");
    const [[{ inactive }]] = await pool.query("SELECT COUNT(*) as inactive FROM employees WHERE EmpStatus='Inactive'");
    const [[{ deptCount }]] = await pool.query('SELECT COUNT(*) as deptCount FROM departments');
    const [[{ posCount }]] = await pool.query('SELECT COUNT(*) as posCount FROM positions');
    const [byDept] = await pool.query(
      `SELECT d.DepartName, COUNT(e.EmpID) as count
       FROM departments d LEFT JOIN employees e ON d.DeptID = e.DeptID
       GROUP BY d.DeptID ORDER BY count DESC`
    );
    const [recent] = await pool.query(
      baseQuery + ' ORDER BY e.CreatedAt DESC LIMIT 5'
    );
    res.json({ total, active, onLeave, inactive, deptCount, posCount, byDept, recent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
