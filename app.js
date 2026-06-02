const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const multer = require('multer');
const produitController = require('./controllers/produitController');

const app = express();

mongoose.connect('mongodb://127.0.0.1:27017/megaboutique')
  .then(() => console.log('Connecté à MongoDB'))
  .catch(err => console.error('Erreur de connexion à MongoDB:', err));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));

const storage = multer.diskStorage({
  destination: (req, file, cb) =>
    cb(null, path.join(__dirname, 'public/uploads/')),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });


app.get('/', produitController.getAccueil);

app.get('/produits/creer', produitController.getCreer);
app.post('/produits/creer', upload.single('image'), produitController.postCreer);

app.get('/produits/recevoir', produitController.getRecevoir);
app.post('/produits/recevoir', produitController.postRecevoir);

app.get('/produits/envoyer', produitController.getEnvoyer);
app.post('/produits/envoyer', produitController.validerStock, produitController.postEnvoyer);

app.get('/produits/afficher', produitController.getAfficher);

app.get('/produits/retirer', produitController.getRetirer);
app.post('/produits/retirer', produitController.postRetirer);

app.listen(3000, () => {
  console.log('application écoute sur le port 3000');
});
