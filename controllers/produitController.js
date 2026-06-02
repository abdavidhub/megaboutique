const Produit = require('../models/Produit');
const fs = require('fs');

exports.getAccueil = async (req, res) => {
  const count = await Produit.countDocuments({ retire: false });
  res.render('index', { titre: 'Accueil', page: 'accueil', nombreProduits: count });
};

exports.getCreer = (req, res) => {
  res.render('creer', { titre: 'Créer un Produit', page: 'creer', erreurs: [], valeurs: {} });
};

exports.postCreer = async (req, res) => {
  const { code, nom, prix } = req.body;
  const erreurs = [];

  if (!code || code.trim() === '') erreurs.push('Le code est obligatoire.');
  if (!nom  || nom.trim()  === '') erreurs.push('Le nom est obligatoire.');
  if (!prix || isNaN(prix) || Number(prix) < 0) erreurs.push('Le prix doit être un nombre positif.');

  if (code && code.trim() !== '') {
    const existant = await Produit.findOne({ code: code.trim() });
    if (existant) erreurs.push(`Le code "${code}" est déjà utilisé.`);
  }

  if (erreurs.length > 0) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.render('creer', { titre: 'Créer un Produit', page: 'creer', erreurs, valeurs: { code, nom, prix } });
  }

  await new Produit({
    code: code.trim(), nom: nom.trim(), prix: Number(prix),
    quantite: 0, image: req.file ? req.file.filename : 'default.png'
  }).save();

  res.redirect('/');
};

exports.getRecevoir = (req, res) => {
  res.render('recevoir', { titre: 'Recevoir des Stocks', page: 'recevoir', erreur: null, succes: null });
};

exports.postRecevoir = async (req, res) => {
  const { code, quantite } = req.body;
  const produit = await Produit.findOne({ code: code.trim() });
  if (!produit) return res.render('recevoir', { titre: 'Recevoir des Stocks', page: 'recevoir', erreur: `Code "${code}" introuvable.`, succes: null });
  produit.quantite += Number(quantite);
  await produit.save();
  res.render('recevoir', { titre: 'Recevoir des Stocks', page: 'recevoir', erreur: null, succes: `Stock de "${produit.nom}" → ${produit.quantite} unités.` });
};

exports.getEnvoyer = (req, res) => {
  res.render('envoyer', { titre: 'Envoyer des Stocks', page: 'envoyer', erreur: null, succes: null });
};

exports.validerStock = async (req, res, next) => {
  const { code, quantite } = req.body;
  const produit = await Produit.findOne({ code: code.trim() });
  if (!produit) return res.render('envoyer', { titre: 'Envoyer des Stocks', page: 'envoyer', erreur: `Code "${code}" introuvable.`, succes: null });
  if (produit.quantite - Number(quantite) < 0) return res.render('envoyer', { titre: 'Envoyer des Stocks', page: 'envoyer', erreur: `Stock insuffisant. Stock actuel : ${produit.quantite}.`, succes: null });
  req.produit = produit;
  next();
};

exports.postEnvoyer = async (req, res) => {
  req.produit.quantite -= Number(req.body.quantite);
  await req.produit.save();
  res.render('envoyer', { titre: 'Envoyer des Stocks', page: 'envoyer', erreur: null, succes: `Stock de "${req.produit.nom}" → ${req.produit.quantite} unités.` });
};

exports.getAfficher = async (req, res) => {
  const recherche = req.query.q || '';
  const filtre = { retire: false };
  if (recherche.trim() !== '') filtre.nom = { $regex: recherche.trim(), $options: 'i' };
  const produits = await Produit.find(filtre).sort({ nom: 1 });
  res.render('afficher', { titre: 'Liste des Produits', page: 'afficher', produits, recherche });
};

exports.getRetirer = (req, res) => {
  res.render('retirer', { titre: 'Retirer un Produit', page: 'retirer', erreur: null, succes: null });
};

exports.postRetirer = async (req, res) => {
  const { code } = req.body;
  const produit = await Produit.findOne({ code: code.trim() });
  if (!produit) return res.render('retirer', { titre: 'Retirer un Produit', page: 'retirer', erreur: `Code "${code}" introuvable.`, succes: null });
  produit.retire = true;
  await produit.save();
  res.render('retirer', { titre: 'Retirer un Produit', page: 'retirer', erreur: null, succes: `"${produit.nom}" retiré de la liste.` });
};