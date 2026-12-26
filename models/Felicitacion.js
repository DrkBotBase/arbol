const mongoose = require('mongoose');

const felicitacionSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    plantilla: { type: String, required: true },
    categoria: { type: String, required: true },
    para: { type: String, trim: true, maxlength: 40, default: '' },
    titulo: { type: String, required: true, trim: true, maxlength: 80 },
    mensaje: { type: String, required: true, trim: true, maxlength: 320 },
    de: { type: String, trim: true, maxlength: 40, default: '' },
    paleta: { type: String, default: 'original' },
    animacion: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Felicitacion', felicitacionSchema);
