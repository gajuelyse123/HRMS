const { pool } = require('../config/db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM positions ORDER BY PosName');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM positions WHERE PosID = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Position not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.create = async (req, res) => {
  const { PosName, RequiredQualification } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO positions (PosName, RequiredQualification) VALUES (?, ?)',
      [PosName, RequiredQualification]
    );
    res.status(201).json({ message: 'Position created', PosID: result.insertId });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  const { PosName, RequiredQualification } = req.body;
  try {
    const [result] = await pool.query(
      'UPDATE positions SET PosName = ?, RequiredQualification = ? WHERE PosID = ?',
      [PosName, RequiredQualification, req.params.id]
    );
    if (!result.affectedRows) return res.status(404).json({ message: 'Position not found' });
    res.json({ message: 'Position updated' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM positions WHERE PosID = ?', [req.params.id]);
    if (!result.affectedRows) return res.status(404).json({ message: 'Position not found' });
    res.json({ message: 'Position deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
