const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const epreuveController = require('../controllers/epreuve.controller');
const commentaireController = require('../controllers/commentaire.controller');
const { protect } = require('../middleware/auth');

const storage = multer.diskStorage({
    destination: (req,file,cb) => {
        cb(null,'uploads/produit/');
    },
    filename: (req,file,cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random()*1E9);
        cb(null, 'product-'+ uniqueSuffix+path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: {fileSize: 10*1024*1024},
    fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    
    if (mimetype && extname) return cb(null, true);
    cb(new Error('Seules les images sont autorisées'));
  }
});

router.get('/',epreuveController.getEpreuves);
router.get('/mes-produits',protect,epreuveController.getMyEpreuves);
router.get('/:id',epreuveController.getEpreuve);

router.post('/',protect,upload.single('image'),epreuveController.ajouter);
router.put('/:id',protect,upload.single('image'),epreuveController.modifier);
router.delete('/:id',protect,epreuveController.supprimer);

router.post('/:id/commentaire',protect,commentaireController.ajouter);

module.exports = router;
