// Solo usamos .env en local. Si no existe, no pasa nada.
if (!process.env.DATABASE_URL) {
  require('dotenv').config();
}

const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');

const app = express();

app.use(cors());
app.use(express.json());

// Pool de conexión
let pool;

if (process.env.DATABASE_URL) {
  // MODO RENDER
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  });
} else {
  // MODO LOCAL (por si quieres probar en tu máquina)
  pool = new Pool({
    host: process.env.PGHOST || 'localhost',
    port: process.env.PGPORT || 5432,
    database: process.env.PGDATABASE || 'transportista',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || 'tu_password',
  });
}

app.get('/', (req, res) => {
  res.json({ mensaje: 'API Transportista funcionando 🚚' });
});

// POST /conductores  -> registrar conductor
app.post('/conductores', async (req, res) => {
  try {
    const { nombre, apellido, licencia, telefono } = req.body;

    if (!nombre || !apellido || !licencia) {
      return res.status(400).json({
        error: 'nombre, apellido y licencia son obligatorios',
      });
    }

    const query = `
      INSERT INTO conductores (nombre, apellido, licencia, telefono)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const values = [nombre, apellido, licencia, telefono || null];

    const result = await pool.query(query, values);

    return res.status(201).json({
      mensaje: 'Conductor registrado correctamente',
      conductor: result.rows[0],
    });
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({
        error: 'Ya existe un conductor con esa licencia',
      });
    }

    console.error('Error al registrar conductor:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET /conductores/:licencia -> consulta por licencia
app.get('/conductores/:licencia', async (req, res) => {
  try {
    const { licencia } = req.params;

    const query = `
      SELECT id, nombre, apellido, licencia, telefono, fecha_registro
      FROM conductores
      WHERE licencia = $1;
    `;
    const result = await pool.query(query, [licencia]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: 'No se encontró ningún conductor con esa licencia',
      });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    console.error('Error al consultar conductor:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET /conductores -> lista todos
app.get('/conductores', async (req, res) => {
  try {
    const query = `
      SELECT id, nombre, apellido, licencia, telefono, fecha_registro
      FROM conductores
      ORDER BY id;
    `;
    const result = await pool.query(query);

    return res.json(result.rows);
  } catch (error) {
    console.error('Error al listar conductores:', error);
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Puerto
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});
