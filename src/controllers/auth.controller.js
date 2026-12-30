const jwt = require('jsonwebtoken');
const Etudiant = require('../model/Etudiant');
const { successResponse, errorresponse, errorResponse } = require('../utils/apiResponse');

const generateToken = (etudiant) => {
    return jwt.sign({id: etudiant._id, tokenVersion: etudiant.sessionVersion},process.env.JWT_SECRET,{
        expiresIn: process.env.JWT_EXPIRE || '7d'
    });
};

exports.inscription = async (req,res,next) => {
    try {
        const {email,password,nom,prenom,numero,universite,etablissement,filiere,niveau} = req.body;
        const existingEmail = await Etudiant.findOne({ email });
        if ( existingEmail ) {
            return errorresponse(res,"Cet email est déjà utilisé pour un compte.",400);
        }

        const etudiant = await Etudiant.create({
            email,
            password,
            nom,
            prenom,
            numero: numero || "",
            universite,
            etablissement,
            filiere,
            niveau
        });

        const otp = etudiant.generateOTP();
        await etudiant.save({ validateBeforeSave: false });

        try {
            await sendEmail({
                to: etudiant.email,
                subject: 'Votre code de vérification',
                text: `Bonjour ${etudiant.prenom},\n\nVotre code de vérification est : ${otp}\n\nCe code est valable pendant 10 minutes.\n\nCordialement,\nL'équipe Mobile API`,
                html: `
                    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #667eea;">Vérification de votre compte</h2>
                    <p>Bonjour <strong>${etudiant.prenom}</strong>,</p>
                    <p>Votre code de vérification est :</p>
                    <div style="background: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
                    <span style="font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px;">${otp}</span>
                    </div>
                    <p>Ce code est valable pendant <strong>10 minutes</strong>.</p>
                    <p>Si vous n'avez pas demandé ce code, ignorez cet email.</p>
                    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
                    <p style="color: #6b7280; font-size: 12px;">© 2024 Mobile API. Tous droits réservés.</p>
                    </div>`
            });
            successResponse(res,{
                etudiantID: etudiant._id,
                email: etudiant.email,
                otpCode: process.env.NODE_ENV === 'development' ? otp : undefined
            },'Inscription réussie. Vérifier votre email pour le code OTP.', 201);
        } catch (emailError) {
            console.error('Erreur détaillée lors de l\'envoi email:', emailError);
            await Etudiant.findByIdAndDelete(etudiant._id);
            if (process.env.NODE_ENV === 'development') {
                return errorResponse(res, `Erreur email: ${emailError.message}`, 500);
            }
            return errorResponse(res, "Erreur lors de l'envoi de l'email. Veuillez réessayer.", 500);
        }
    } catch (error) {
        next(error);
    }
};

exports.verificationOTP = async (req,res,next) => {
    try {
        const {email,otpCode} = req.body;
        const etudiant = await Etudiant.findOne({ email });
        if (!etudiant){
            return errorResponse(res,"Etudiant non trouvé.",404);
        }

        if (etudiant.verifyOTP(otpCode)){
            await etudiant.save({ validateBeforeSave: false });
            const token = generateToken(etudiant);
            successResponse(res,{
                etudiant:{
                    id: etudiant._id,
                    email: etudiant.email,
                    nom: etudiant.nom,
                    prenom: etudiant.prenom,
                    numero: etudiant.numero,
                    universite: etudiant.universite,
                    etablissement: etudiant.etablissement,
                    filiere: etudiant.filiere,
                    niveau: etudiant.niveau,
                    avatar: etudiant.avatar,
                    isVerified: etudiant.isVerified,
                    nomComplet: etudiant.nomComplet,
                },token
            },"Compte vérifié avec succès.");
        }else{
            errorResponse(res,"Code OTP invalide ou expiré.",400);
        }
    } catch (error) {
        next(error);
    }
};

exports.renvoieOTP = async (req,res,next) => {
    try {
        const { email } = req.body;
        const etudiant = await Etudiant.findOne({ email });
        if (!etudiant){
            return errorResponse(res,"Etudiant non trouvé.",404);
        }

        if (etudiant.isVerified){
            return errorResponse(res,"Ce compte est déjà vérifié.",400);
        }

        const otp = etudiant.generateOTP();
        await etudiant.save({ validateBeforeSave: false });

        await sendEmail({
            to: etudiant.email,
            subject: 'Nouveau code de vérification',
            text:`Bonjour ${etudiant.prenom},\n\n Votre nouveau code est : ${otp}\n\nCe code est valable pendant 10 minutes.\n\nCordialement,\nL'équipe Mobile API`,
            html: `

            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #667eea;">Vérification de votre compte</h2>
            <p>Bonjour <strong>${etudiant.prenom}</strong>,</p>
            <p>Votre nouveau code de vérification est :</p>
            <div style="background: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px;">${otp}</span>
            </div>
            <p>Ce code est valable pendant <strong>10 minutes</strong>.</p>
            <p>Si vous n'avez pas demandé ce code, ignorez cet email.</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="color: #6b7280; font-size: 12px;">© 2024 Mobile API. Tous droits réservés.</p>
            </div>`
        });

        successResponse(res,{
            otpCode: process.env.NODE_ENV === "development" ? otp : undefined
        }, "Nouveau code otp envoyé");

    } catch (error) {
        next(error);
    }
};

exports.connexion = async (req,res,next) => {
    try {
        const { email,password } = req.body;
        const etudiant = await Etudiant.findOne({ email }).select('+password');
        if (!etudiant || !(await etudiant.comparePassword(password))){
            return errorResponse(res, "Email ou mot de passe incorrect.",400);
        }
        if (!etudiant.isActive || !etudiant.isVerified){
            return errorResponse(res,"Compte non vérifiée.\n Vérifiez votre email.",403);
        }
        etudiant.lastLogin = Date.now();
        await etudiant.save({ validateBeforeSave: false });
        const token = generateToken(etudiant);

        successResponse(res,{
                etudiant:{
                    id: etudiant._id,
                    email: etudiant.email,
                    nom: etudiant.nom,
                    prenom: etudiant.prenom,
                    numero: etudiant.numero,
                    universite: etudiant.universite,
                    etablissement: etudiant.etablissement,
                    filiere: etudiant.filiere,
                    niveau: etudiant.niveau,
                    avatar: etudiant.avatar,
                    isVerified: etudiant.isVerified,
                    nomComplet: etudiant.nomComplet,
                },token
            },"Connexion réussie.");
    } catch (error) {
        next(error);
    }
};

exports.forgotPassword = async (req,res,next) => {
    try{
        const {email} = req.body;
        const etudiant = await Etudiant.findOne({email});
        if (!etudiant){
            return successResponse(res,{}," Si cet email existe, un code de réinstalisation a été envoyé.");
        }
        const otp = etudiant.generateResetOTP();
        await etudiant.save({validateBeforeSave: false});
        await sendEmail({
            to: etudiant.email,
            subject: 'Réinitialisation de votre mot de passe',
            text:`Bonjour ${etudiant.prenom},\n\nVotre code de réinitialisation est : ${otp}\n\nCe code est valable pendant 10 minutes.\n\nCordialement,\nL'équipe Mobile API`,
            html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #667eea;">Réinitialisation de votre mot de passe</h2>
            <p>Bonjour <strong>${etudiant.prenom}</strong>,</p>
            <p>Votre code de réinitialisation est :</p>
            <div style="background: #f3f4f6; padding: 20px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 5px;">${otp}</span>
            </div>
            <p>Ce code est valable pendant <strong>10 minutes</strong>.</p>
            <p>Si vous n'avez pas demandé ce code, ignorez cet email.</p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 20px 0;">
            <p style="color: #6b7280; font-size: 12px;">© 2024 Mobile API. Tous droits réservés.</p>
            </div>`
        });

        successResponse(res,{
            email,
            resetOtp: process.env.NODE_ENV === 'development' ? otp : undefined
        }, "Code de réinitialisation envoyé")
    }catch(error){
        next(error);
    }
};

exports.resetPassword = async (req, res, next) => {
    try {
        const { email, otpCode, newPassword } = req.body;
        const etudiant = await Etudiant.findOne({ email }); // ← correction : Utilisateur avec majuscule
        if (!etudiant) {
            return errorResponse(res, "Etudiant non trouvé.", 404);
        }

        if (!etudiant.verifyResetOTP(otpCode)) {  // ← correction : verifyResetOTP au lieu de verifyOTP
            return errorResponse(res, "Code invalide ou expiré.", 400);
        }

        etudiant.password = newPassword;
        etudiant.sessionVersion += 1;
        etudiant.clearResetOTP();   // nettoie les champs resetOtp / resetOtpExpiresAt
        await etudiant.save();
        successResponse(res, {}, "Mot de passe réinitialisé avec succès.");
    } catch (error) {
        next(error);
    }
};

exports.changePassword = async (req, res, next) => {
    try{
        const {oldPassword, newPassword} = req.body;
        const etudiant = await Etudiant.findById(req.etudiant._id).select('+password');
        if (!(await etudiant.comparePassword(oldPassword))){
            return errorResponse(res, "Ancien mot de passe incorrect",400);
        }
        etudiant.password = newPassword;
        etudiant.sessionVersion += 1;
        await etudiant.save();
        successResponse(res,{},'Mot de passe changé avec succès');
    }catch(error){
        next(error);
    }
};

exports.deconnexion = async (req, res, next) => {
    try {
        req.etudiant.sessionVersion += 1;
        await req.etudiant.save({validateBeforeSave: false});
        res.clearCookie('Authorization').status(200).json({success:true, message:'Déconnexion réussie'});
    } catch (error) {
        next(error);
    }
};