const mongoose = require('mongoose');
const Commentaire = require('../model/Commentaire');
const Produit = require ('../model/Epreuve');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const Epreuve = require('../model/Epreuve');

const auteur = 'nom prenom nomComplet';

const parsePagination = (req,res) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
        errorResponse(res, "La pagination doit utiliser une page positive entre 1 et 100 au plus.",400);
        return null;
    }
    return { page, limit, skip: (page - 1) * limit};
};

const validateComment = (body, res, {allowPartial = false} = {}) => {
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        errorResponse(res, 'Les données du commentaire sont invalides.', 400);
        return null;
    }

    const data = {};
    if (body.contenu !== undefined) {
        if (typeof body.contenu !== 'string' || !body.contenu.trim() || body.contenu.trim().length > 1000) {
            errorResponse(res, 'Le commentaire doit contenir entre 1 et 1000 caractères.', 400);
            return null;
        }
        data.contenu = body.contenu.trim();
    } else if (!allowPartial) {
        errorResponse(res, 'Le contenu du commentaire est obligatoire.', 400);
        return null;
    }

    if (body.note !== undefined) {
        if (!Number.isInteger(body.note) || body.note < 1 || body.note > 5) {
            errorResponse(res, 'La note doit être un nombre entier entre 1 et 5.', 400);
            return null;
        }
        data.note = body.note;
    }

    if (allowPartial && Object.keys(data).length === 0) {
        errorResponse(res, 'Indiquez le contenu ou la note à modifier.', 400);
        return null;
    }

    return data;
};

const canManage = (commentaire, etudiant) =>
    commentaire.autheur.toString() === etudiant._id.toString() || etudiant.isAdmin;

exports.afficher = async (req,res,next) => {
    try {
        const { epreuveId } = req.params;
        if (!mongoose.isValidObjectId(epreuveId)) {
            return errorResponse(res, "Identifiant de l'épreuve invalide.",400);
        }

        const pagination = parsePagination(req,res);
        if (!pagination) return;

        const epreuve = await Epreuve.findById(epreuveId);

        if (!epreuve) {
            return errorResponse(res,"Epreuve non trouvé.",404);
        }

        const [commentaire,total,stats] = await Promise.all([
            Commentaire.find({ epreuve: epreuveId })
                .populate('autheur', auteur)
                .sort('-createdAt')
                .skip(pagination.skip)
                .limit(pagination.limit),
            Commentaire.countDocuments({ epreuve: epreuveId }),
            Commentaire.aggregate([
                {$match: {epreuve: new mongoose.Types.ObjectId(epreuveId)}},
                {$group: {_id: null, moyenne: {$avg: '$note'}}}
            ])
        ]);
        successResponse(res, {
            commentaire,
            moyenne: stats.length ? Number(stats[0].moyenne.toFixed(1)) : 0,
            pagination: {
                total,
                page: pagination.page,
                pages: Math.ceil(total / pagination.limit),
                limit: pagination.limit
            }
        });
    } catch (error) {
        
    }
}

exports.ajouter = async (req, res, next) => {
    try {
        const epreuveId = req.params.epreuveId || req.params.id;
        if (!mongoose.isValidObjectId(epreuveId)) {
            return errorResponse(res, "Identifiant de l'épreuve invalide.", 400);
        }

        const data = validateComment(req.body, res);
        if (!data) return;

        const epreuve = await Epreuve.findById(epreuveId);
        if (!epreuve) {
            return errorResponse(res, 'Epreuve non trouvé', 404);
        }

        const commentaire = await Commentaire.create({
            epreuve: epreuve._id,
            autheur: req.etudiant._id,
            ...data,
            note: data.note === undefined ? 5 : data.note
        });
        const populatedComment = await Commentaire.findById(commentaire._id)
            .populate('autheur', auteur);
        successResponse(res, {commentaire: populatedComment}, 'Commentaire ajouté', 201);
    } catch (error) {
        next(error);
    }
};

exports.modifier = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return errorResponse(res, 'Identifiant de commentaire invalide.', 400);
        }
        const data = validateComment(req.body, res, {allowPartial: true});
        if (!data) return;

        const commentaire = await Commentaire.findById(req.params.id);
        if (!commentaire) {
            return errorResponse(res, 'Commentaire non trouvé', 404);
        }
        if (!canManage(commentaire, req.etudiant)) {
            return errorResponse(res, 'Vous ne pouvez modifier que vos propres commentaires.', 403);
        }

        Object.assign(commentaire, data);
        await commentaire.save();
        await commentaire.populate('autheur', auteur);
        successResponse(res, {commentaire}, 'Commentaire mis à jour.');
    } catch (error) {
        next(error);
    }
};

exports.supprimer = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return errorResponse(res, 'Identifiant de commentaire invalide.', 400);
        }
        const commentaire = await Commentaire.findById(req.params.id);
        if (!commentaire) {
            return errorResponse(res, 'Commentaire non trouvé', 404);
        }
        if (!canManage(commentaire, req.etudiant)) {
            return errorResponse(res, 'Vous ne pouvez supprimer que vos propres commentaires.', 403);
        }

        await commentaire.deleteOne();
        successResponse(res, {}, 'Commentaire supprimé.');
    } catch (error) {
        next(error);
    }
};