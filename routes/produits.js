const express = require('express');
const app = express();
const controller = require('../controllers/produitController');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../public/uploads/')),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

app.get('/produits/creer', controller.getCreer);
app.post('/produits/creer', upload.single('image'), controller.postCreer);
app.get('/produits/recevoir', controller.getRecevoir);
app.post('/produits/recevoir', controller.postRecevoir);
app.get('/produits/envoyer', controller.getEnvoyer);
app.post('/produits/envoyer', controller.validerStock, controller.postEnvoyer);
app.get('/produits/afficher', controller.getAfficher);
app.post('/produits/retirer', controller.postRetirer);
app.get('/produits/retirer', controller.getRetirer);

module.exports = app;

