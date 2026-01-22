-- Base de datos: SIRSI

-- 1. DROP TABLES (Limpieza en orden inverso a dependencias)
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS token_blacklist;
DROP TABLE IF EXISTS observations;
DROP TABLE IF EXISTS incidents;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS departments;

-- 2. CREATE TABLES (Creación en orden de dependencias)

-- Tabla: departments (Independiente)
CREATE TABLE departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

-- Tabla: categories (Independiente)
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

-- Tabla: users (Depende de departments si tiene FK, o puede ser NULL)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'superuser', 'user') DEFAULT 'user', -- Agregado 'superuser' al ENUM
    department_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL
);

-- Tabla: incidents (Depende de users, departments, categories)
CREATE TABLE incidents (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    user_id INT NOT NULL,
    department_id INT NOT NULL,
    status ENUM('Reportada', 'En Atencion', 'Resuelta', 'Cerrada', 'open', 'in_progress', 'resolved', 'closed') DEFAULT 'Reportada',
    priority ENUM('Baja', 'Media', 'Alta', 'Critica', 'low', 'medium', 'high', 'critical') DEFAULT 'Media',
    category_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE RESTRICT,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Tabla: observations (Depende de incidents, users)
CREATE TABLE observations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    incident_id INT NOT NULL,
    user_id INT NOT NULL,
    comment TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (incident_id) REFERENCES incidents(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabla: token_blacklist (Para Logout / Independiente)
CREATE TABLE IF NOT EXISTS token_blacklist (
    id INT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(512) NOT NULL,
    user_id INT NULL, -- Agregado para filtrar por rol
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabla: audit_logs (Bitácora de Auditoría)
CREATE TABLE IF NOT EXISTS audit_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(255) NOT NULL, -- Ej: 'SYSTEM_RESET', 'DELETE_USER'
    details TEXT, -- Descripción detallada
    user_id INT NULL, -- Quién lo hizo (NULL si es sistema o desconocido)
    ip_address VARCHAR(45), -- IP del cliente
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 3. INSERT DATA (Datos Iniciales / Seed)

-- Departments
INSERT INTO departments (name) VALUES 
('Recursos Humanos'), 
('Sistemas'), 
('Mantenimiento'), 
('Contabilidad'), 
('Dirección General');

-- Categories
INSERT INTO categories (name) VALUES 
('Hardware'), 
('Software'), 
('Redes'), 
('Mobiliario'),
('Acceso / Seguridad');

-- Admin & SuperUser (Preserved from previous state)
INSERT INTO users (name, email, password, role) VALUES 
('Administrador', 'admin@sirsi.com', '$2b$08$2nS1oR980Kz3ygvGOWrwMOkzs5oJr5XcIAY8jIAdYwKJJEzpolRie', 'admin'),
('Super Usuario', 'super@sirsi.com', '$2b$08$/vOMZsybcLOjVbFGGzp/1.C1cNf0mzvUl6.IA0UbqJ9V.B/c5DB2u', 'superuser');
