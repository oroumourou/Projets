const jwt = require('jsonwebtoken');
const Etudiant = require('../model/Etudiant');

exports.protect = async (req,res,next) => {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')){
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token){
            return res.status(401).json({
                success: false,
                message: "Accès non autorisé. Veuillez vous connecter."
            });
        }
        let decoded;
        try {
            decoded = jwt.verify(token,process.env.JWT_SECRET);
        } catch(error) {
            return res.status(401).json({
                success: false,
                message: 'Token invalide'
            });
        }

        const etudiant =  await Etudiant.findById(decoded.id);
        if (!etudiant){
            return res.status(401).json({
                success: false,
                message: "Etudiant non trouvé."
            })
        }

        if (!etudiant.isActive){
            return res.status(401).json({
                success: false,
                message: "Compte désactivé. Vérifiez votre email."
            });
        }

        if ((decoded.tokenVersion || 0) !== (etudiant.sessionVersion || 0)){
            return res.status(401).json({
                success: false,
                message: "Session expirée. Veuillez vous reconnecter."
            });
        }
        req.etudiant = etudiant;
        next();
    } catch (error) {
        next(error);
    }
};

exports.adminOnly = (req,res,next) => {
    if (!req.etudiant.isAdmin){
        return res.status(403).json({
            success: false,
            message: "Accès réservé aux administrateurs."
        });
    }
    next();
}