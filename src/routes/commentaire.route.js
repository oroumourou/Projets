const express = require('express');
const router = express.Router();
const commentaireController = require('../controllers/commentaire.controller');
const {protect} = require('../middleware/auth');

router.get('/epreuve/:epreuveId', commentaireController.afficher);
router.post('/epreuve/:epreuveId', protect, commentaireController.ajouter);
router.put('/:id', protect, commentaireController.modifier);
router.delete('/:id', protect, commentaireController.supprimer);

module.exports = router;