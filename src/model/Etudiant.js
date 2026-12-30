const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const {
    Universite_Codes,
    Niveau_Codes,
    validerChoix
} = require('../utils/option');
const { lowercase } = require('zod');
const { required } = require('zod/mini');
const { type } = require('os');

const hashOtp = code => {
    const secret = process.env.OTP_SECRET || process.env.JWT_SECRET;
    if (!secret) throw new Error("OTP_SECRET ou JWT_SECRET doit être configuré.");
    return crypto.createHmac('sha256',secret).update(String(code)).digest();    
};

const otpMatches = (storedOtp, candidate) => {
    if (!storedOtp || typeof candidate !== 'string' || !/^\d{6}$/.test(candidate)) return false;
    const storedHash = Buffer.from(storedOtp, 'hex');
    const candidateHash = hashOtp(candidate);
    return storedHash.length === candidateHash.length && crypto.timingSafeEqual(storedHash, candidateHash);
};

const etudiantSchema = new mongoose.Schema(
    {
        email:{
            type: String,
            required: [true, "L'email est obligatoire."],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, "Le mot de passe est obligatoire."],
            minLenght: [6,"Le mot de passe doit faire au moin 06 caractères."],
            select: false,
        },
        prenom: {
            type: String,
            required: [true,"Le prénom est obligatoire."],
            trim: true,
        },
        nom: {
            type: String,
            required: [true, "Le nom est obligatoire."],
        },
        numero: {
            type: String,
            trim: true,
            default: "",
            match: [/^(\+?[0-9 ]{8,20})?$/, "Numéro de téléphone invalide."],
        },
        universite: {
            type: String,
            enum: { values: Universite_Codes, message: "Université non trouvé." },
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
            required: [true, "Indiquez votre niveau d'étude."],
        },
        avatar : {
            type: String,
            default: ''
        },
        isActive: {
            type: Boolean,
            default: false
        },
        isVerified: {
            type: Boolean,
            default: false
        },
        isAdmin: {
            type: Boolean,
            default: false,
        },
        sessionVersion: {
            type: Number,
            default: 0,
        },
        otpCode: {
            type: String,
            default: null,
        },
        otpExpiresAt: {
            type: Date,
            default: null
        },
        resetOtp: {
            type: String,
            default: null,
        },
        resetOtpExpiresAt: {
            type: Date,
            default: null,
        },
        lastLogin: {
            type: Date,
            default: null,
        }
    }, {
        timestamps: true,
        toJSON: { virtuals: true },
        toObject: { virtuals: true }
    }
);

etudiantSchema.virtual('nomComplet').get(function () {
    return `${this.nom} ${this.prenom}`.trim();
});

etudiantSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

etudiantSchema.methods.comparePassword = async function (candidatePassword){
    return await bcrypt.compare(candidatePassword, this.password);
};

etudiantSchema.methods.generateOTP = function () {
    const otp = crypto.randomInt(100000, 1000000).toString();
    this.otpCode = hashOtp(otp).toString('hex');
    this.otpExpiresAt = Date.now() + 10 * 60 * 1000;
    return otp;
};

etudiantSchema.methods.verifyOTP = function (code) {
    if (!this.otpCode || !this.otpExpiresAt) return false;
    if (Date.now() > this.otpExpiresAt) return false;
    if (otpMatches(this.otpCode, code)){
        this.isActive = true;
        this.isVerified = true;
        this.otpCode = null;
        this.otpExpiresAt = null;
        return true;
    }
    return false;
};

etudiantSchema.methods.generateResetOTP = function () {
    const otp = crypto.randomInt(100000, 1000000).toString();
    this.resetOtp = hash(otp).toString('hex');
    this.resetOtpExpiresAt = Date.now() + 10 * 60 * 1000;
    return otp;
};

etudiantSchema.methods.verifyResetOTP = function (code) {
    if (!this.resetOtp || !this.resetOtpExpiresAt) return false;
    if (Date.now() > this.resetOtpExpiresAt) return false;
    return otpMatches(this.resetOtp, code);
};

etudiantSchema.methods.clearResetOTP = function () {
    this.resetOtp = null;
    this.resetOtpExpiresAt = null;
};
etudiantSchema.methods.profilPublic = function () {
  return {
    id: this._id,
    email: this.email,
    nom: this.nom,
    prenom: this.prenom,
    numero: this.numero,
    universite: this.universite,
    etablissement: this.etablissement,
    filiere: this.filiere,
    niveau: this.niveau,
    avatar: this.avatar,
    isVerified: this.isVerified,
    isActive: this.isActive,
    createdAt: this.createdAt,
  };
};
module.exports = mongoose.model('Etudiant',etudiantSchema);