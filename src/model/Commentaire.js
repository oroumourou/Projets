const mongoose = require('mongoose');
const { number } = require ('zod');
const { required, maxLenght } = require('zod/mini');
const { validate } = require ('./Epreuve');

const commentSchema = new mongoose.Schema({
    epreuve: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'epreuve',
        required: true,
    },
    autheur: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Etudiant",
        required: true,
    },
    contenu: {
        type: String,
        required: [true, "Que voulez-vous dire ? \n Vous pouvez toujours annulé le commentaire. "],
        trim: true,
        maxLenght: [5500, "Commentaire trop long."]
    },
    note: {
        type: Number,
        min: 1,
        max: 5,
        default: 5,
        validate: {
            validator: Number.isInteger,
            message: "La note doit être un entier compris entre 1 et 5"
        }
    }
},{
    timestamps: true,
});

commentSchema.index({ epreuve: 1, createdAt: -1 });
module.exports = mongoose.model('Commentaire',commentSchema);