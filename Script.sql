-- Crear base de datos
CREATE DATABASE transportista;

-- Conectarte a la base
\c transportista;

-- Crear tabla conductores
CREATE TABLE conductores (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    apellido VARCHAR(50) NOT NULL,
    licencia VARCHAR(20) UNIQUE NOT NULL,
    telefono VARCHAR(15),
    fecha_registro DATE NOT NULL DEFAULT CURRENT_DATE
);
