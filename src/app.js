const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
require('dotenv').config();
const errorHandler = require('./middleware/erreur');
const etudiantRoute = require('./routes/etudiant.route');
const epreuveRoute = require('./routes/epreuve.route');
const commentaireRoute = require('./routes/commentaire.route');
const authRoute = require('./routes/auth.route');
const { timeStamp } = require('console');
const { success } = require('zod');
const app = express();
const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map(origin => origin.trim()).filter(Boolean);

// Montée avant helmet() pour que sa politique CSP ne bloque pas l'interface Swagger.
const swaggerDocument = YAML.load(path.join(__dirname, 'docs/openApi.yaml'));

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customSiteTitle: 'API Épreuves & Étudiants — Documentation'
}));

app.get('/openapi.yaml', (req, res) => {
    res.sendFile(path.join(__dirname, 'docs/openApi.yaml'));
});

app.use(helmet());
app.use(express.json());
app.use(cors({
    origin: (origin, callback) => callback(null, !origin || allowedOrigins.includes(origin)),
    methods: [ 'GET','POST','PUT','DELETE','PATCH'],
    allowedHeaders: ['Content-Type','Authorization']
}));

app.use(express.urlencoded({extended: true}));
app.use('/uploads',express.static(path.join(__dirname,'../uploads')));
app.use(express.static(path.join(__dirname,'../public')));
app.use('/api/auth',authRoute);
app.use('/api/etudiant',etudiantRoute);
app.use('/api/epreuve',epreuveRoute);
app.use('/api/commentaire',commentaireRoute);

app.get('/verification-email/:etudiantId',(req,res) => {
    res.sendFile(path.join(__dirname,"../public/verify-email.html"));
});

app.get('/health',(req,res) => {
    res.json({status: 'OK',timeStamp: new Date().toISOString()});
});

app.use((req,res) => {
    res.status(404).json({
        success: false,
        message: "Route non trouvée."
    });
});
app.use(errorHandler);
module.exports = app;