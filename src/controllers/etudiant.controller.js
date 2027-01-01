const Etudiant = require('../model/Etudiant');
const {errorResponse, successResponse} = require('../utils/apiResponse');

exports.getMe = async (req,res,next) => {
    try{
        const utilisateur = await Utilisateur.findById(req.utilisateur._id);
        if (!utilisateur){
            return errorResponse(res, 'Utilisateur non trouvé', 404);
        }
        successResponse(res,{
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
            createdAt: utilisateur.createdAt
        });
    }catch(error){
        next(error);
    }
};

exports.updateProfile = async (req,res,next) => {
    try{
        const {nom, prenom, numero,universite,filiere,etablissement,niveau,avatar} = req.body;
        const etudiant = await Etudiant.findByIdAndUpdate(
            req.etudiant._id,
            Object.fromEntries(Object.entries({nom,prenom,numero,universite,filiere,etablissement,niveau,avatar}).filter(([, value]) => value !== undefined)),
            {new: true, runValidators: true}
        );

        if (!etudiant){
            return errorResponse(res, 'Etudiant non trouvé', 404);
        }

        successResponse(res, {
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
            nomComplet: utilisateur.nomComplet
        }, 'Profil mis à jour');
    }catch(error){
        next(error);
    }
};

exports.uploadAvatar = async (req,res,next) => {
    try{
        if (!req.file){
            return errorResponse(res, 'Veuillez fournir une image',400);
        }
        const avatarUrl = `/uploads/${req.file.filename}`;
        const etudiant = await Etudiant.findByIdAndUpdate(
            req.etudiant._id,
            {avatar: avatarUrl},
            {new: true}
        );

        successResponse(res,{
            avatar: etudiant.avatar
        },"Avatar mis à jour");
    }catch(error){
        next(error);
    }
};