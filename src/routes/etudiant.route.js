const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const etudiantController = require('../controllers/etudiant.controller');
const { protect } = require('../middleware/auth');

const storage = multer.diskStorage({
    destination: (req,file,cb) => {
        cb (null, 'uploads/avatar/');
    },
    filename: (req,file,cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random()*1E9);
        cb(null, 'avatar-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const uploads = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024},//Maximum 5MB
    fileFilter: (req,file,cb) => {
        const filetypes = /jpeg|jpg|png|webp/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname){
            return cb(null,true);
        }
        cb(new Error('Seules les images sont autorisées.'));
    }
});

router.use(protect);

router.get('/me',etudiantController.getMe);
router.put('/me',etudiantController.updateProfile);
router.put('/me/avatar',uploads.single('avatar'), etudiantController.uploadAvatar);

module.exports = router;