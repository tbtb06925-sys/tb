const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// --- CONFIGURACIONES IMPORTANTES ---
// Permitimos que tu app de Ionic se conecte a esta API
app.use(cors());

// ¡Súper importante! Aumentamos el límite de tamaño a 50mb
// porque las fotos en Base64 son cadenas de texto muy largas.
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// --- 1. CONEXIÓN A MONGODB ---
// Cambia esta URL si usas MongoDB Atlas (en la nube)
const mongoURI = 'mongodb://127.0.0.1:27017/miAppReciclaje';

mongoose.connect(mongoURI)
  .then(() => console.log('✅ Conectado a MongoDB con éxito'))
  .catch(err => console.error('❌ Error al conectar a MongoDB:', err));

// --- 2. DEFINIR EL MODELO DE DATOS ---
// Le decimos a MongoDB cómo es un "registro"
const registroSchema = new mongoose.Schema({
  material: String,
  cantidad: Number,
  unidad: String,
  foto: String, // Aquí se guardará el texto larguísimo de la imagen Base64
  fecha: Date,
  idSincronizacion: String // El ID temporal que generó el celular
});

const Registro = mongoose.model('Registro', registroSchema);

// --- 3. CREAR LA RUTA (ENDPOINT) DE RECEPCIÓN ---
app.post('/api/reciclaje', async (req, res) => {
  try {
    const { registros } = req.body; // Recibimos el arreglo de registros de Ionic

    if (!registros || registros.length === 0) {
      return res.status(400).json({ mensaje: 'No se enviaron registros.' });
    }

    // Adaptamos los datos para guardarlos en MongoDB
    const datosAGuardar = registros.map(reg => ({
      material: reg.material,
      cantidad: reg.cantidad,
      unidad: reg.unidad,
      foto: reg.foto,
      fecha: reg.fecha,
      idSincronizacion: reg.id // Guardamos el ID que mandó el celular por si acaso
    }));

    // Guardamos todos los registros de golpe en la base de datos
    await Registro.insertMany(datosAGuardar);

    console.log(`📥 Se recibieron y guardaron ${registros.length} registros nuevos.`);
    res.status(200).json({ mensaje: '¡Sincronización exitosa!' });

  } catch (error) {
    console.error('Error al guardar los registros:', error);
    res.status(500).json({ error: 'Hubo un error en el servidor al guardar los datos.' });
  }
});

// --- 4. ENCENDER EL SERVIDOR ---
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor API corriendo en http://localhost:${PORT}`);
});
