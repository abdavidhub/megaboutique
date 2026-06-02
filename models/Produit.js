const mongoose = require('mongoose');

const produitSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true },
    nom: { type: String, required: true },
    prix: { type: Number, required: true },
    quantite: { type: Number, default: 0 },
    image: { type: String, default: 'default.jpg'},
    retire: { type: Boolean, default: false }
});

module.exports = mongoose.model('Produit', produitSchema);