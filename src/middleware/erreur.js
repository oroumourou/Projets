const errorHandler = (err,req,res,next) => {
    let error = { ...err };
    error.message = err.message;

    console.error('Erreur: ',err);

    if (err.name === 'CastError'){
        error.message = 'Ressource non trouvée.';
        return res.status(404).json({
            success: false,
            message: error.message
        });
    }

    if (err.code === 11000){
        error.message = 'Cette valeur existe déjà.';
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }

    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message);
        return res.status(400).json({
            success: false,
            message: message.join(', ')
        });
    }

    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Token invalide.'
        });
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            message: 'Token expiré.'
        });
    }

    res.status(err.statusCode || 500).json({
        success: false,
        message: error.message || "Erreur serveur.",
        ...err(process.env.NODE_ENV === 'development' && { statck: err.statck });
    });
    
};
module.exports = errorHandler;