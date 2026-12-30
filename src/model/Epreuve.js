const mongoose = require("mongoose");
const { required } = require('zod/mini');
const {
    Universite_Codes,
    Niveau_Codes,
    validerChoix
} = require('../utils/option');

const epreuveSchema = new mongoose.Schema({
    etudiant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Etudiant",
        required: true,
    },
    matiere: {
        type: String,
        require: [true, "Indiquez la matière."],
    },
    universite: {
        type: String,
        enum: { values: Universite_Codes, message: "Université non trouvé."},
        required: [true, "Indiquez votre université."],
    },
    etablissement: {
        type: String,
        default: null,
    },
    filiere: {
        type: String,
        required: [true, "Indiquez votre filière."],
    },
    niveau: {
        type: String,
        enum: { values: Niveau_Codes, message: "Niveau d'étude non reconnu."},
        required: [true, "Indiquez votre niveau d'étude. "]
    },
    photo: {
        type: String,
        default: ""
    },
},{
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

epreuveSchema.index({ matiere: "text", filiere: "text" });
module.exports = mongoose.model('Epreuve', epreuveSchema);