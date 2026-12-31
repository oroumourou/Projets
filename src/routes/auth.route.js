const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const authController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth');
const { errorResponse } = require('../utils/apiResponse');

const createRateLimit = (limit, windowMs) => rateLimit({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: {
        success: false,
        message: "Trop de tentatives. Veuillez réessayer plus tard."
    }
});

const signupLimit = createRateLimit(5, 60 * 60 * 1000);
const authAttemptLimit = createRateLimit(10, 15 * 60 * 1000);
const emailLimit = createRateLimit(3, 60 * 60 * 1000);

const validateRequest = (req,res,next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return errorResponse(res, errors.array().map(error => error.msg).join(', '),400);
    }
    next();
};

const validationInscription = [
    body('email').isEmail().normalizeEmail().withMessage('Email invalide'),
    body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit avoir au moins 6 caractères'),
    //body('password_confirm').custom((value, {req}) => value === req.body.password)
        //.withMessage('Le mot de passe est différent de celui confirmé.'),
    body('prenom').trim().notEmpty().withMessage('Le prenom est obligatoire'),
    body('nom').trim().notEmpty().withMessage('Le nom est obligatoire'),
    body('universite').trim().notEmpty().withMessage('Entrez votre université.'),
    body('filiere').trim().notEmpty().withMessage('Indiquez votre filière.')
];

const validationConnexion = [
    body('email').isEmail().normalizeEmail(),
    body('password').isString().notEmpty()
];

const validationOtp = [
    body('email').isEmail().normalizeEmail(),
    body('otpCode').isString().matches(/^\d{6}$/).withMessage('Le code OTP doit contenir 6 chiffres.')
];

router.post('/inscription', signupLimit,validationInscription,validateRequest,authController.inscription);
router.post('/verificetion-otp',authAttemptLimit,validationOtp,validateRequest,authController.verificationOTP);
router.post('/renvoi-otp',emailLimit,body('email').isEmail().normalizeEmail(),validateRequest,authController.renvoieOTP);
router.post('/connexion',authAttemptLimit,validationConnexion,validateRequest,authController.connexion);
router.post('/password-oublie',emailLimit,body('email').isEmail().normalizeEmail(),validateRequest,authController.forgotPassword);
router.post('/resset-password',authAttemptLimit,[
    ...validationOtp,
    body('newPassword').isString().isLength({ min: 6 }).withMessage('Le mot de passe doit avoir au moins 6 caractères.')
],validateRequest,authController.resetPassword);
router.post('/changer-password',protect,[
    body('oldPassword').isString().notEmpty(),
    body('newPassword').isString().isLength({ min: 6}).withMessage('Le mot de passe doit avoir au moins 6 caractères.')
], validateRequest, authController.changePassword);
router.post('/deconnexion',protect,authController.deconnexion);

module.exports = router;