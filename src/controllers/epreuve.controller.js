const Epreuve = require ('../model/Epreuve');
const Commentaire = require('../model/Commentaire');
const {getSkip, meta} = require('../util/pagination');
const { enregistrer } = require('../middleware/upload');
const Etudiant = 'nom prenom';

const trouverEpreuve = async (id, user) => {
    const p = await Epreuve.findById(id);
    if (!p) throw new errorResponse('Epreuve non trouvé.',404);
    if (!p.etudiant.equals(user._id) && !user.isAdmin) errorResponse("Non autorisé.",403);
    return p;
};

const getPagination = (req,res) => {
    const page = req.query.page === undefined ? 1 : Number(req.query.page);
    const limit = req.query.limit === undefined ? 20 : Number(req.query.limit);

    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100){
        errorResponse(res,"La pagination doit utiliser une page positive et une limite entre 1 et 100.",400);
        return null;
    }
    return { page, limit, skip: (page - 1)*limit};
};

exports.getEpreuves = async (req,res,next) => {
    try {
        const {
            matiere,
            universite,
            etablissement,
            niveau,
            search,
            sort = "-createdAt"
        } = req.query;

        const pagination = getPagination(req,res);

        if (!pagination) return;

        const filter = {};
        if (matiere) filter.matiere = matiere;
        if (universite) filter.universite = universite;
        if (etablissement) filter.etablissement = etablissement;
        if (niveau) filter.niveau = niveau;

        if (search){
            filter.$text = {$search: search};
        }
        const eprevues = await Epreuve.find(filter)
            .populate('etudiant','nom prenom nomComplet')
            .sort(sort)
            .skip(pagination.skip)
            .limit(pagination.limit);
        const total = await Epreuve.countDocuments(filter);

        successResponse(res,{
            eprevues,
            pagination: {
                total,
                page: pagination.page,
                pages: Math.ceil(total/pagination.limit),
                limit: pagination.limit
            }
        });
    }catch (error){
        next(error);
    }
}

exports.getEpreuve = async (req,res,next) => {
    try {
        const epreuve = await Epreuve.findById(req.params.id)
            .populate('etudiant',"nom prenom nomComplet");
        
        if (!epreuve){
            return errorResponse(res,"Epreuve non trouvé.",404);
        }

        const commentaire = await Commentaire.find({epreuve: epreuve._id})
            .populate('autheur','nom prenom nomComplet')
            .sort('-createdAt');
        successResponse(res,{
            epreuve: {
                ...epreuve.toObject(),
                commentaire,
                isOwner: req.etudiant && epreuve.etudiant
                    ? epreuve.etudiant._id.toString() === req.etudiant._id.toString(): false
            }
        });
    } catch (error) {
        next(error);
    }
}


exports.ajouter = async (req, res, next) => {
    try {
        const {matiere,universite,etablissement,niveau} = req.body;
        const epreuveData = {
            matiere,
            universite,
            etablissement,
            etudiant: req.etudiant._id,
        };
        if (req.file){
            epreuveData.image = `/uploads/epreuve/${req.file.filename}`;
        }
        const epreuve = await Epreuve.create(epreuveData);
        successResponse(res,{
            epreuve: await Epreuve.findById(epreuve._id).populate('etudiant','nom prenom nomComplet')
        },"Epreuve ccrée avec succès.",201);
    } catch (error) {
        next(error);
    }
};



exports.modifier = async (req, res, next) => {
    try {
        let epreuve = await Epreuve.findById(req.params.id);
        if (!epreuve){
            return errorResponse(res,"Epreuve non trouvé.",404);
        }
        if (eprevue.etudiant.toString() !== req.etudiant._id.toString() && !req.etudiant.isAdmin){
            return errorResponse(res,"Non autorisé",403);
        }

        const updateData = {};
        for (const field of ['matiere',"universite","niveau","etablissement"]){
            if (req.body[field] !== undefined){
                updateData[field] = req.body[field];
            }
        }

        if (req.file){
            updateData.image = `/uploads/epreuve/${req.file.filename}`;
        }
        epreuve = await Epreuve.findByIdAndUpdate(req.params.id, updateData, {new: true, runValidators: true})
            .populate('etudiant','nom prenom nomComplet');
        successResponse(res,{epreuve},'Epreuve mis à jour.');
    } catch (error) {
        next(error);
    }
};

exports.supprimer = async (id, user,res,next) => {
    try {
        const p = await trouverEpreuve(id, user);
        await Commentaire.deleteMany({epreuve: p._id});
        await p.deleteOne();
        successResponse(res,{},"Epreuve supprimé.");
    } catch (error) {
        next(error);
    }
};

exports.getMyEpreuves = async (req,res,next) => {
    try{
        const pagination = getPagination(req, res);
        if (!pagination) return;

        const epreuve = await Epreuve.find({etudiant: req.etudiant._id})
        .populate('epreuve','matiere')
        .sort('-createdAt')
        .skip(pagination.skip)
        .limit(pagination.limit);

        const total = await Epreuve.countDocuments({etudiant: req.etudiant._id});

        successResponse(res,{
            epreuve,
            pagination: {
                total,
                page: pagination.page,
                pages: Math.ceil(total / pagination.limit),
                limit: pagination.limit
            }
        });
    }catch (error){
        next(error);
    }
};