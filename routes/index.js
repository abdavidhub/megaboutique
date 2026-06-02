const express = require('express');
const app = express();
const produitController = require('../controllers/produitController');

app.get('/', produitController.getAccueil);
module.exports = app;