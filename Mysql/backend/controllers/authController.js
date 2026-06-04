const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const generateToken = (user) =>
  jwt.sign(
    { id: user.UserID, username: user.UserName, role: user.Role, empId: user.EmpID },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '8h' }
  );

exports.login = async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await pool.query(
      `SELECT u.*, e.EmpFirstName, e.EmpLastName FROM users u
       JOIN employees e ON u.EmpID = e.EmpID
       WHERE u.UserName = ?`,
      [username]
    );
    if (!rows.length) return res.status(401).json({ message: 'Invalid credentials' });
    const user = rows[0];
    const match = await bcrypt.compare(password, user.Password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });
    res.json({
      token: generateToken(user),
      user: {
        id: user.UserID,
        username: user.UserName,
        role: user.Role,
        empId: user.EmpID,
        firstName: user.EmpFirstName,
        lastName: user.EmpLastName,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.register = async (req, res) => {
  const { username, password, empId, role } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      'INSERT INTO users (UserName, Password, EmpID, Role) VALUES (?, ?, ?, ?)',
      [username, hashed, empId, role || 'Employee']
    );
    res.status(201).json({ message: 'User created', userId: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getMe = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.UserID, u.UserName, u.Role, u.EmpID,
              e.EmpFirstName, e.EmpLastName, e.EmpGender, e.EmpDateOfBirth,
              e.EmpEmail, e.EmpTelephone, e.EmpAddress, e.EmpHireDate, e.EmpStatus,
              d.DepartName, p.PosName, p.RequiredQualification
       FROM users u
       JOIN employees e ON u.EmpID = e.EmpID
       LEFT JOIN departments d ON e.DeptID = d.DeptID
       LEFT JOIN positions p ON e.PosID = p.PosID
       WHERE u.UserID = ?`,
      [req.user.id]
    );
    if (!rows.length) return res.status(404).json({ message: 'User not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
