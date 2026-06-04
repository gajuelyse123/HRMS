-- ============================================================
-- DAB Enterprise LTD - HRMS Database Schema (MySQL)
-- ============================================================

CREATE DATABASE IF NOT EXISTS hrms_dab;
USE hrms_dab;

-- ============================================================
-- TABLE: departments
-- ============================================================
CREATE TABLE IF NOT EXISTS departments (
  DeptID      INT AUTO_INCREMENT PRIMARY KEY,
  DepartName  VARCHAR(100) NOT NULL UNIQUE,
  CreatedAt   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: positions
-- ============================================================
CREATE TABLE IF NOT EXISTS positions (
  PosID                 INT AUTO_INCREMENT PRIMARY KEY,
  PosName              VARCHAR(100) NOT NULL UNIQUE,
  RequiredQualification VARCHAR(255) NOT NULL,
  CreatedAt            TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- TABLE: employees
-- ============================================================
CREATE TABLE IF NOT EXISTS employees (
  EmpID          INT AUTO_INCREMENT PRIMARY KEY,
  EmpFirstName   VARCHAR(100) NOT NULL,
  EmpLastName    VARCHAR(100) NOT NULL,
  EmpGender      ENUM('Male','Female','Other') NOT NULL,
  EmpDateOfBirth DATE NOT NULL,
  EmpEmail       VARCHAR(150) NOT NULL UNIQUE,
  EmpTelephone   VARCHAR(20) NOT NULL,
  EmpAddress     VARCHAR(255) NOT NULL,
  EmpHireDate    DATE NOT NULL,
  EmpStatus      ENUM('Active','Inactive','On Leave') DEFAULT 'Active',
  DeptID         INT,
  PosID          INT,
  CreatedAt      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_dept   FOREIGN KEY (DeptID) REFERENCES departments(DeptID) ON DELETE SET NULL,
  CONSTRAINT fk_pos    FOREIGN KEY (PosID)  REFERENCES positions(PosID)    ON DELETE SET NULL
);

-- ============================================================
-- TABLE: users  (a user is also an employee)
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  UserID    INT AUTO_INCREMENT PRIMARY KEY,
  UserName  VARCHAR(100) NOT NULL UNIQUE,
  Password  VARCHAR(255) NOT NULL,
  EmpID     INT NOT NULL UNIQUE,
  Role      ENUM('Admin','HR','Employee') DEFAULT 'Employee',
  CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_emp FOREIGN KEY (EmpID) REFERENCES employees(EmpID) ON DELETE CASCADE
);

-- ============================================================
-- MOCK DATA: departments
-- ============================================================
INSERT INTO departments (DepartName) VALUES
  ('Human Resources'),
  ('Sales & Marketing'),
  ('Procurement'),
  ('Warehouse & Logistics'),
  ('Finance & Accounting'),
  ('Information Technology');

-- ============================================================
-- MOCK DATA: positions
-- ============================================================
INSERT INTO positions (PosName, RequiredQualification) VALUES
  ('HR Manager',           'Bachelor''s Degree in Human Resource Management'),
  ('Sales Representative', 'Diploma in Business Administration'),
  ('Procurement Officer',  'Bachelor''s Degree in Supply Chain Management'),
  ('Warehouse Supervisor', 'Diploma in Logistics and Transport'),
  ('Accountant',           'Bachelor''s Degree in Accounting or Finance'),
  ('IT Support Technician','Diploma in Information Technology'),
  ('General Manager',      'Master''s Degree in Business Administration'),
  ('Sales Manager',        'Bachelor''s Degree in Marketing');

-- ============================================================
-- MOCK DATA: employees
-- ============================================================
INSERT INTO employees (EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DeptID, PosID) VALUES
  ('Jean',      'Habimana',  'Male',   '1985-03-15', 'jean.habimana@dab.rw',    '+250788000001', 'KG 15 Ave, Kigali',     '2018-01-10', 'Active',   1, 1),
  ('Alice',     'Uwimana',   'Female', '1990-07-22', 'alice.uwimana@dab.rw',    '+250788000002', 'KN 3 Rd, Kigali',       '2019-03-05', 'Active',   2, 2),
  ('Patrick',   'Nkurunziza','Male',   '1988-11-30', 'patrick.n@dab.rw',        '+250788000003', 'KG 7 St, Kigali',       '2017-06-15', 'Active',   3, 3),
  ('Marie',     'Mukamana',  'Female', '1992-04-18', 'marie.mukamana@dab.rw',   '+250788000004', 'KN 12 Ave, Kigali',     '2020-09-01', 'Active',   4, 4),
  ('Eric',      'Niyonzima', 'Male',   '1987-08-09', 'eric.niyonzima@dab.rw',   '+250788000005', 'KG 22 Rd, Kigali',      '2016-02-20', 'Active',   5, 5),
  ('Grace',     'Iradukunda','Female', '1995-01-25', 'grace.iradukunda@dab.rw', '+250788000006', 'KN 9 St, Kigali',       '2021-11-08', 'Active',   6, 6),
  ('David',     'Bizimana',  'Male',   '1980-05-12', 'david.bizimana@dab.rw',   '+250788000007', 'KG 1 Blvd, Kigali',     '2015-01-01', 'Active',   1, 7),
  ('Claudine',  'Uwineza',   'Female', '1993-09-03', 'claudine.uwineza@dab.rw', '+250788000008', 'KN 5 Rd, Kigali',       '2022-03-14', 'Active',   2, 8),
  ('Samuel',    'Kagabo',    'Male',   '1991-12-20', 'samuel.kagabo@dab.rw',    '+250788000009', 'KG 33 Ave, Kigali',     '2019-07-22', 'On Leave', 3, 3),
  ('Vestine',   'Nyiransaba', 'Female','1989-06-14', 'vestine.n@dab.rw',        '+250788000010', 'KN 18 St, Kigali',      '2018-10-30', 'Active',   5, 5);

-- ============================================================
-- MOCK DATA: users  (passwords are bcrypt of 'password123')
-- ============================================================
INSERT INTO users (UserName, Password, EmpID, Role) VALUES
  ('admin',    '$2a$10$ZamoaUdbvB1v/YmRPKfOUuddFHH3hRoIl4HNPnOFm0ngMPe0F.cci', 7, 'Admin'),
  ('jean.h',   '$2a$10$ZamoaUdbvB1v/YmRPKfOUuddFHH3hRoIl4HNPnOFm0ngMPe0F.cci', 1, 'HR'),
  ('alice.u',  '$2a$10$ZamoaUdbvB1v/YmRPKfOUuddFHH3hRoIl4HNPnOFm0ngMPe0F.cci', 2, 'Employee'),
  ('eric.n',   '$2a$10$ZamoaUdbvB1v/YmRPKfOUuddFHH3hRoIl4HNPnOFm0ngMPe0F.cci', 5, 'Employee');
