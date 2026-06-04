const { pool } = require('./db');

const PASSWORD123_HASH = '$2a$10$ZamoaUdbvB1v/YmRPKfOUuddFHH3hRoIl4HNPnOFm0ngMPe0F.cci';

const ensureDemoAdmin = async () => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      'INSERT IGNORE INTO departments (DepartName) VALUES (?)',
      ['Human Resources']
    );
    await conn.query(
      'INSERT IGNORE INTO positions (PosName, RequiredQualification) VALUES (?, ?)',
      ['General Manager', "Master's Degree in Business Administration"]
    );

    const [[dept]] = await conn.query(
      'SELECT DeptID FROM departments WHERE DepartName = ?',
      ['Human Resources']
    );
    const [[position]] = await conn.query(
      'SELECT PosID FROM positions WHERE PosName = ?',
      ['General Manager']
    );

    await conn.query(
      `INSERT IGNORE INTO employees
       (EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail,
        EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DeptID, PosID)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'David',
        'Bizimana',
        'Male',
        '1980-05-12',
        'david.bizimana@dab.rw',
        '+250788000007',
        'KG 1 Blvd, Kigali',
        '2015-01-01',
        'Active',
        dept.DeptID,
        position.PosID,
      ]
    );

    const [[adminEmployee]] = await conn.query(
      'SELECT EmpID FROM employees WHERE EmpEmail = ?',
      ['david.bizimana@dab.rw']
    );

    await conn.query(
      `INSERT INTO users (UserName, Password, EmpID, Role)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE Password = VALUES(Password), Role = VALUES(Role)`,
      ['admin', PASSWORD123_HASH, adminEmployee.EmpID, 'Admin']
    );

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

const repairDemoPasswords = async () => {
  await ensureDemoAdmin();
  await pool.query(
    `UPDATE users
     SET Password = ?
     WHERE UserName IN ('admin', 'jean.h', 'alice.u', 'eric.n')`,
    [PASSWORD123_HASH]
  );
};

module.exports = { ensureDemoAdmin, repairDemoPasswords };
