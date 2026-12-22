const mongoose = require('mongoose');

const regaloSchema = new mongoose.Schema(
  {
    de: { type: String, required: true, trim: true, maxlength: 40 },
    mensaje: { type: String, required: true, trim: true, maxlength: 500 },
    creado: { type: Date, default: Date.now },
  },
  { _id: true }
);

const lookSchema = new mongoose.Schema(
  {
    color: { type: String, default: 'pino' },
    remate: { type: String, default: 'estrella' },
    luces: { type: String, default: 'calidas' },
    adornos: { type: String, default: 'clasicos' },
    suelo: { type: String, default: 'nieve' },
  },
  { _id: false }
);

const arbolSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, index: true },
    claveHash: { type: String, required: true },
    fechaApertura: { type: Date, required: true },
    look: { type: lookSchema, default: () => ({}) },
    regalos: { type: [regaloSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Arbol', arbolSchema);
