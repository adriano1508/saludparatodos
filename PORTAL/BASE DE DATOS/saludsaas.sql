CREATE DATABASE saludsaas
USE saludsaas;
CREATE TABLE entidad_salud(
    id_entidad SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    ruc VARCHAR(11) UNIQUE,
    direccion VARCHAR(150),
    telefono VARCHAR(20),
    correo VARCHAR(100),
    logo VARCHAR(255),
    estado BOOLEAN DEFAULT TRUE
);
CREATE TABLE usuario(
    id_usuario SERIAL PRIMARY KEY,
    id_entidad INT,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    correo VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    rol VARCHAR(50) NOT NULL,
    estado BOOLEAN DEFAULT TRUE,

    CONSTRAINT fk_usuario_entidad
    FOREIGN KEY(id_entidad)
    REFERENCES entidad_salud(id_entidad)
);
CREATE TABLE paciente (
    id_paciente SERIAL PRIMARY KEY,
    id_entidad INT NOT NULL,
    dni VARCHAR(8) UNIQUE NOT NULL,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    fecha_nacimiento DATE,
    telefono VARCHAR(20),
    correo VARCHAR(100),
    direccion VARCHAR(150),

    CONSTRAINT fk_paciente_entidad
    FOREIGN KEY(id_entidad) 
    REFERENCES entidad_salud(id_entidad)
);
CREATE TABLE cita_medica (
    id_cita SERIAL PRIMARY KEY,
    id_paciente INT NOT NULL,
    id_medico INT NOT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    motivo TEXT,
    estado VARCHAR(30) DEFAULT 'PROGRAMADA',

    CONSTRAINT fk_cita_paciente
    FOREIGN KEY(id_paciente)
    REFERENCES paciente(id_paciente),

    CONSTRAINT fk_cita_medico
    FOREIGN KEY(id_medico)
    REFERENCES usuario(id_usuario)
);
CREATE TABLE historia_clinica (
    id_historia SERIAL PRIMARY KEY,
    id_paciente INT NOT NULL,
    id_medico INT NOT NULL,
    fecha_consulta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    diagnostico TEXT,
    tratamiento TEXT,
    observaciones TEXT,

    CONSTRAINT fk_historia_paciente
    FOREIGN KEY(id_paciente)
    REFERENCES paciente(id_paciente),

    CONSTRAINT fk_historia_medico
    FOREIGN KEY(id_medico)
    REFERENCES usuario(id_usuario)
);
CREATE TABLE factura (
    id_factura SERIAL PRIMARY KEY,
    id_paciente INT NOT NULL,
    concepto VARCHAR(200),
    monto DECIMAL(10,2),
    fecha DATE,
    estado_pago VARCHAR(20),

    CONSTRAINT fk_factura_paciente
    FOREIGN KEY(id_paciente)
    REFERENCES paciente(id_paciente)
);  
CREATE TABLE inventario (
    id_producto SERIAL PRIMARY KEY,
    id_entidad INT NOT NULL,
    nombre VARCHAR(100),
    cantidad INT,
    unidad_medida VARCHAR(20),
    fecha_vencimiento DATE,
    stock_minimo INT,

    CONSTRAINT fk_inventario_entidad
    FOREIGN KEY(id_entidad)
    REFERENCES entidad_salud(id_entidad)
);
