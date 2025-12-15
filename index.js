require('dotenv').config();
const express = require('express');
const cors = require('cors');


const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Ruta de prueba
app.get('/', (req, res) => {
    res.send("Backend funcionando");
});

app.post('/test', (req, res) => {
  res.json({ ok: true });
});

// Rutas reales
console.log('>>> index.js iniciado');
app.use('/auth', require('./routes/authRoutes'));
console.log('>>> authRoutes montado en /auth');
app.use('/ocupacion', require('./routes/ocupacionRoutes'));
app.use('/entrada', require('./routes/entradaRoutes'));
app.use('/salida', require('./routes/salidaRoutes'));
app.use('/tarifas', require('./routes/tarifaRoutes'));
app.use('/usuarios', require('./routes/usuariosRoutes'));
app.use('/reportes', require('./routes/reportesRoutes'));





// Servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("Servidor iniciado en puerto", PORT)
});


console.log("SECRET:", process.env.JWT_SECRET);
