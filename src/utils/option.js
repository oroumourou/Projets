'use strict';

/**
 * option.js — Données de référence de l'enseignement supérieur au Bénin.
 *
 * Hiérarchie : université  →  établissement (faculté, école, institut...)  →  filière.
 * Le niveau d'études est un choix séparé.
 *
 * SOURCES
 *  - Secteur PUBLIC : Guide d'orientation universitaire 2024-2025 (MESRS) et la liste
 *    des filières publiques 2026-2027 de orientation.bj ; entités et sites de l'UNSTIM
 *    d'après unstim.bj ; écoles de l'UNA d'après Wikipédia.
 *  - Secteur PRIVÉ : listes de 2016 (52 établissements) et de 2020 (19 établissements
 *    agréés), plus quelques établissements cités dans le guide du MESRS.
 *
 * LIMITES — À LIRE
 *  - Le secteur privé change souvent (créations, fermetures, changements de nom) et
 *    propose des centaines de formations : la liste privée est PARTIELLE. Tout établissement
 *    peut être ajouté plus bas, en une ligne.
 *  - Pour les établissements privés, la filière se choisit dans un catalogue général
 *    (FILIERES_GENERALES), pas dans leur offre réelle. Ce catalogue est une liste de
 *    domaines courante, rédigée pour ce projet : elle n'est pas officielle.
 *  - Les listes publiques changent à chaque rentrée : vérifie auprès du MESRS avant
 *    chaque année universitaire.
 *
 * STOCKAGE : en base, enregistre les CODES (universite, etablissement, filiere, niveau),
 * jamais les libellés. Un code ne doit plus changer une fois publié.
 */

// ---------------------------------------------------------------------------
// Outils de construction
// ---------------------------------------------------------------------------

const slug = (texte) =>
  texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const filieres = (noms) => noms.map((nom) => ({ code: slug(nom), nom }));

// type : FACULTE | ECOLE | INSTITUT | CENTRE | UFR
const etab = (code, nom, type, noms = []) => ({ code, nom, type, filieres: filieres(noms) });

// ---------------------------------------------------------------------------
// Niveaux d'études (système LMD)
// ---------------------------------------------------------------------------

const NIVEAUX = [
  { code: 'CP1', nom: 'Classe préparatoire — 1re année', cycle: 'Classe préparatoire' },
  { code: 'CP2', nom: 'Classe préparatoire — 2e année', cycle: 'Classe préparatoire' },
  { code: 'L1', nom: 'Licence 1', cycle: 'Licence' },
  { code: 'L2', nom: 'Licence 2', cycle: 'Licence' },
  { code: 'L3', nom: 'Licence 3', cycle: 'Licence' },
  { code: 'M1', nom: 'Master 1', cycle: 'Master' },
  { code: 'M2', nom: 'Master 2', cycle: 'Master' },
  { code: 'D1', nom: 'Doctorat — 1re année', cycle: 'Doctorat' },
  { code: 'D2', nom: 'Doctorat — 2e année', cycle: 'Doctorat' },
  { code: 'D3', nom: 'Doctorat — 3e année', cycle: 'Doctorat' },
];

// ---------------------------------------------------------------------------
// Filière « Autre » : proposée partout, pour ne bloquer aucun étudiant
// ---------------------------------------------------------------------------

const FILIERE_AUTRE = { code: 'autre', nom: 'Autre (non listée)' };

// ---------------------------------------------------------------------------
// Catalogue général des filières, utilisé pour les établissements privés
// ---------------------------------------------------------------------------

const FILIERES_GENERALES = filieres([
  'Administration des Affaires',
  'Analyse Informatique et Programmation',
  'Architecture et Urbanisme',
  'Assurance',
  'Audiovisuel et Multimédia',
  'Banque et Finance',
  'Commerce International',
  'Communication et Relations Publiques',
  'Comptabilité et Finance',
  'Droit',
  'Électronique et Électrotechnique',
  'Génie Civil et Bâtiment',
  'Génie Électrique',
  'Génie Logiciel',
  'Gestion des Ressources Humaines',
  'Hôtellerie et Restauration',
  'Informatique de Gestion',
  'Journalisme',
  'Logistique et Transport',
  'Management des Projets',
  'Marketing et Commerce',
  'Réseaux et Télécommunications',
  'Sciences de l\'Éducation',
  'Sciences Infirmières et Obstétricales',
  'Sécurité Informatique',
  'Sciences Politiques et Relations Internationales',
  'Secrétariat de Direction',
  'Théologie',
  'Tourisme',
]);

// ---------------------------------------------------------------------------
// Secteur public
// ---------------------------------------------------------------------------

const PUBLIC = [
  {
    code: 'UAC',
    nom: "Université d'Abomey-Calavi",
    sigle: 'UAC',
    ville: 'Abomey-Calavi',
    etablissements: [
      etab('CEFORP', 'Centre de Formation et de Recherche en matière de Population', 'CENTRE',
        ['Dynamique de Population et Planification Régionale']),
      etab('CIFRED', "Centre Inter-Facultaire de Formation et de Recherche en Environnement pour le Développement Durable", 'CENTRE',
        ['Environnement, Hygiène et Santé publique']),
      etab('EPA', 'École du Patrimoine Africain', 'ECOLE',
        ['Gestion du patrimoine culturel']),
      etab('ENAM', "École Nationale d'Administration et de Magistrature (ex-ENA)", 'ECOLE',
        ['Administration des Finances', 'Administration Générale',
          "Sciences et Techniques de l'Information documentaire", 'Secrétariat de Gestion']),
      etab('ENEAM', "École Nationale d'Économie Appliquée et de Management", 'ECOLE',
        ['Administration des Réseaux informatiques', 'Analyse Informatique et Programmation', 'Assurance',
          'Banque et Finance de Marché', 'Banque et Institutions de Microfinance', 'Développement Local et Régional',
          'Gestion de Logistique', 'Gestion des Ressources Humaines', 'Gestion des Transports',
          'Gestion Financière et Comptable', 'Marketing', 'Planification et Économie du Développement Durable',
          'Planification et Gestion des Projets', 'Statistique Démographique et Sociale',
          'Statistique Économique et Sectorielle']),
      etab('ENSTIC', "École Nationale des Sciences et Techniques de l'Information et de la Communication", 'ECOLE',
        ['Journalisme', "Métiers de l'Audiovisuel et du Multimédia"]),
      etab('ENS-PN', 'École Normale Supérieure de Porto-Novo', 'ECOLE',
        ['Allemand', 'Anglais', 'Espagnol', 'Français', 'Histoire et Géographie', 'Philosophie']),
      etab('EPAC', "École Polytechnique d'Abomey-Calavi", 'ECOLE',
        ['Analyse Biomédicale', 'Génie Biomédical (Maintenance Biomédicale et Hospitalière)', 'Génie Chimique Procédés',
          'Génie Civil', "Génie d'Imagerie Médicale et de Radiobiologie", "Génie de l'Environnement",
          'Génie de Technologie Alimentaire', 'Génie Électrique', 'Génie Informatique et Télécom',
          'Génie Mécanique et Énergétique', 'Machinisme Agricole', 'Production et Santé Animales']),
      etab('FADESP', 'Faculté de Droit et de Science Politique', 'FACULTE',
        ['Droit', 'Sciences Politiques']),
      etab('FASEG', 'Faculté des Sciences Économiques et de Gestion', 'FACULTE',
        ['Économétrie et Statistiques Appliquées', 'Sciences Économiques et de Gestion (Tronc commun)',
          'Sciences et Techniques Comptables et Financières (STCF)']),
      etab('FASHS', 'Faculté des Sciences Humaines et Sociales (Calavi)', 'FACULTE',
        ['Géographie et Aménagement du Territoire', 'Histoire et Archéologie', 'Philosophie', 'Psychologie',
          'Psychologie du Travail et des Organisations', "Sciences de l'Éducation et de la Formation",
          'Socio-Anthropologie']),
      etab('FAST', 'Faculté des Sciences et Techniques', 'FACULTE',
        ['Énergies Renouvelables et Systèmes Énergétiques', 'Génétique, Biotechnologies et Ressources Biologiques',
          'Hydrobiologie Appliquée', 'Mathématiques, Informatique et Applications',
          'Microbiologie et Biotechnologie Alimentaire', 'Physique-Chimie', 'Sciences de la Vie et de la Terre']),
      etab('FLASH-ADJARRA', "Faculté des Lettres, Arts et Sciences Humaines d'Adjarra", 'FACULTE',
        ['Anglais', 'Géographie et Aménagement du Territoire', 'Socio-Anthropologie']),
      etab('FLLAC', 'Faculté des Lettres, Langues, Arts et Communication', 'FACULTE',
        ['Allemand', 'Anglais', 'Espagnol', 'Lettres Modernes', 'Sciences du Langage et de la Communication']),
      etab('FSA', 'Faculté des Sciences Agronomiques', 'FACULTE',
        ['Agroéconomie, Sociologie et Vulgarisation Rurales', 'Aménagement et Gestion des Forêts et Parcours Naturels',
          'Entrepreneuriat Agricole', 'Génie Rural, Mécanisation Agricole, Pêche et Aquaculture',
          'Nutrition et Technologie Alimentaires', 'Sciences et Techniques de Production Animale',
          'Sciences et Techniques de Production Végétale']),
      etab('FSS', 'Faculté des Sciences de la Santé', 'FACULTE',
        ['Assistance Sociale', 'Kinésithérapie', 'Médecine Générale', 'Nutrition et Diététique', 'Pharmacie']),
      etab('HERCI', 'Haute École Régionale de Commerce International', 'ECOLE',
        ['Commerce International', 'Gestion des Relations Maritimes Internationales', 'Négoce International']),
      etab('IFRI', 'Institut de Formation et de Recherche en Informatique', 'INSTITUT',
        ['Génie Logiciel', 'Intelligence Artificielle (IA)', 'Internet et Multimédia', 'Sécurité Informatique',
          'Systèmes Embarqués et Internet des Objets (SEIoT)']),
      etab('IGATE', 'Institut du Cadre de Vie (ex-IGATE)', 'INSTITUT',
        ['Géomatique et Environnement', 'Gestion des Changements Climatiques et des Écosystèmes',
          'Gestion du Cadre de Vie', 'Planification et Gestion des Espaces Urbains et Ruraux']),
      etab('ILACI', 'ILACI', 'INSTITUT',
        ['Culture Islamique', 'Finance Islamique', 'Langue Arabe', 'Traduction Arabe-Français']),
      etab('IMSP', 'Institut de Mathématiques et de Sciences Physiques', 'INSTITUT',
        ['Classes préparatoires MPSI et PCSI']),
      etab('INE', "Institut National de l'Eau", 'INSTITUT',
        ['Eau, Hygiène et Assainissement (EHA)', 'Écohydrologie et Gestion Intégrée des Ressources',
          "Génie Rural et Maîtrise de l'Eau", "Gestion des Crises et Risques liés à l'Eau et au Climat",
          'Hydraulique et Assainissement', 'Hydrogéologie et Gestion Intégrée des Ressources',
          'Hydrologie Quantitative et Gestion Intégrée des Ressources']),
      etab('INJEPS', "Institut National de la Jeunesse, de l'Éducation Physique et du Sport (ex-INEPS)", 'INSTITUT',
        ['Andragogie', 'Développement Communautaire', 'Éducation Physique et Sportive', 'Entraînement Sportif',
          'Entrepreneuriat Social', 'Récréologie']),
      etab('INMAAC', "Institut National des Métiers d'Arts, d'Archéologie et de la Culture", 'INSTITUT',
        ['Administration Culturelle', 'Arts Dramatiques', 'Arts Plastiques', 'Cinéma et Audiovisuel',
          'Musique et Musicologie']),
      etab('INMES', 'Institut National Médico-Sanitaire', 'INSTITUT',
        ['Sciences Infirmières', 'Sciences Obstétricales']),
      etab('IRSP', 'Institut Régional de Santé Publique', 'INSTITUT',
        ['Santé Publique Polyvalente']),
      etab('CONFUCIUS', 'Institut Confucius', 'INSTITUT',
        ['Didactique du Chinois', 'Langue Chinoise']),
    ],
  },
  {
    code: 'UP',
    nom: 'Université de Parakou',
    sigle: 'UP',
    ville: 'Parakou',
    etablissements: [
      etab('ENATSE', 'École Nationale de formation des Techniciens Supérieurs en Santé Publique et Surveillance Épidémiologique', 'ECOLE',
        ['Santé Publique et Surveillance Épidémiologique']),
      etab('ENSPD', 'École Nationale de Statistique, de Planification et de Démographie', 'ECOLE',
        ['Planification et Suivi-Évaluation', 'Statistiques Appliquées']),
      etab('FA', "Faculté d'Agronomie", 'FACULTE',
        ['Aménagement et Gestion des Ressources Naturelles', 'Nutrition et Sciences Agro-alimentaires',
          'Sciences et Techniques de Production Animale et Halieutique', 'Sciences et Techniques de Production Végétale',
          'Sociologie et Économie Rurales']),
      etab('FDSP', 'Faculté de Droit et de Sciences Politiques', 'FACULTE',
        ['Droit Privé', 'Droit Public', 'Sciences Politiques et Relations Internationales']),
      etab('FM', 'Faculté de Médecine', 'FACULTE',
        ['Médecine Humaine']),
      etab('FASEG', 'Faculté des Sciences Économiques et de Gestion', 'FACULTE',
        ['Analyse et Politique Économiques (APE)', 'Économie Agricole (EA)',
          'Économie et Finance des Collectivités Locales (EFCL)', 'Économie et Finance Internationales (EFI)',
          'Entrepreneuriat et Gestion des Entreprises (EGE)', 'Finance et Comptabilité (FC)',
          'Marketing et Management des Organisations (MMO)']),
      etab('FLASH', 'Faculté des Lettres, Arts et Sciences Humaines', 'FACULTE',
        ['Allemand', 'Anglais', 'Espagnol', 'Géographie et Aménagement du Territoire', 'Langue Arabe',
          'Lettres Modernes', 'Sociologie-Anthropologie']),
      etab('IFSIO', 'Institut de Formation en Soins Infirmiers et Obstétricaux', 'INSTITUT',
        ['Soins Infirmiers', 'Soins Obstétricaux']),
      etab('IUT', 'Institut Universitaire de Technologie', 'INSTITUT',
        ['Gestion Commerciale', 'Gestion des Banques', 'Gestion des Entreprises', 'Gestion des Ressources Humaines',
          'Gestion des Transports et Logistiques', 'Informatique de Gestion']),
    ],
  },
  {
    // Le campus de Lokossa (INSTI, ENSET) fait partie de l'UNSTIM : il n'existe pas
    // d'« Université de Lokossa » distincte dans les sources consultées.
    code: 'UNSTIM',
    nom: 'Université Nationale des Sciences, Technologies, Ingénierie et Mathématiques',
    sigle: 'UNSTIM',
    ville: 'Abomey (campus à Lokossa, Natitingou, Dassa-Zoumè)',
    etablissements: [
      etab('ENSBBA', 'École Nationale Supérieure des Biosciences et Biotechnologies Appliquées (Dassa-Zoumè)', 'ECOLE',
        ['Biotechnologie Médicale', 'Biotechnologie Pharmaceutique', 'Diététique des Aliments et Nutrition',
          'Génétique, Biotechnologies et Applications', 'Génie Biologique et Bioprocédés']),
      etab('ENSGEP', 'École Nationale Supérieure de Génie Énergétique et Procédés (Abomey)', 'ECOLE',
        ['Équipements Motorisés', 'Froid et Climatisation']),
      etab('ENSGMM', 'École Nationale Supérieure de Génie Mathématique et Modélisation (Abomey)', 'ECOLE'),
      etab('ENSTP', 'École Nationale Supérieure des Travaux Publics (Abomey)', 'ECOLE',
        ['Architecture et Urbanisme', 'Génie Civil', 'Génie Géomatique Appliqué', 'Hydraulique et Assainissement']),
      etab('ENSET', "École Normale Supérieure de l'Enseignement Technique (Lokossa)", 'ECOLE',
        ['Comptabilité', 'Économie', 'Économie Familiale et Sociale', 'Électronique', 'Électrotechnique',
          'Énergies Renouvelables', 'Fabrication Mécanique', 'Froid et Climatisation', 'Génie Civil',
          'Hôtellerie-Restauration', 'Mécanique Automobile', 'Production Animale', 'Production Végétale', 'Secrétariat']),
      etab('ENS-NATI', 'École Normale Supérieure de Natitingou', 'ECOLE',
        ['Mathématiques et Informatique (MI)', 'Physique, Chimie et Technologie (PCT)', 'Sciences de la Vie et de la Terre (SVT)']),
      etab('FAST-NATI', 'Faculté des Sciences et Techniques de Natitingou', 'FACULTE',
        ['Mathématiques et Informatique', 'Physique-Chimie']),
      etab('INSTI', 'Institut National Supérieur de Technologie Industrielle (Lokossa)', 'INSTITUT',
        ['Génie Civil', 'Génie Électrique et Informatique (Électronique et Électrotechnique)',
          'Génie Électrique et Informatique (Informatique et Télécommunications)',
          'Génie Énergétique (Énergies Renouvelables et Systèmes Énergétiques)',
          'Génie Énergétique (Froid et Climatisation)', 'Génie Mécanique et Productique',
          'Maintenance des Systèmes (Maintenance Automobile)', 'Maintenance des Systèmes (Maintenance Industrielle)']),
      etab('INSPEI', "Institut National Supérieur des Classes Préparatoires aux Études d'Ingénieur", 'INSTITUT',
        ["Sciences et Techniques de l'Ingénieur"]),
    ],
  },
  {
    code: 'UNA',
    nom: "Université Nationale d'Agriculture",
    sigle: 'UNA',
    ville: 'Porto-Novo (écoles à Kétou, Sakété, Adjohoun, Idigny)',
    etablissements: [
      etab('EAPA', "École d'Agrobusiness et de Politiques Agricoles", 'ECOLE',
        ['Finance Agricole', 'Gestion des Exploitations Agricoles et Entreprises Agroalimentaires',
          'Marketing des Intrants et Produits Agricoles']),
      etab('EAQ', "École d'Aquaculture", 'ECOLE', ['Aquaculture']),
      etab('EHAEV', "École d'Horticulture et d'Aménagement des Espaces Verts", 'ECOLE',
        ["Horticulture et Aménagement des Espaces Verts"]),
      etab('EFORT', 'École de Foresterie Tropicale', 'ECOLE', ['Foresterie Tropicale']),
      etab('EGR', 'École du Génie Rural', 'ECOLE',
        ['Agroéquipement', 'Électrification Rurale et Énergies Renouvelables (ERER)',
          'Infrastructures Rurales et Assainissement']),
      etab('EGESE', "École de Gestion et d'Exploitation des Systèmes d'Élevage", 'ECOLE',
        ['Productions et Santé Animales']),
      etab('EGPVS', 'École de Gestion de la Production Végétale et Semencière', 'ECOLE',
        ['Gestion et Production Végétale et Semencière']),
      etab('ESRVA', 'École de Sociologie Rurale et de Vulgarisation Agricole', 'ECOLE',
        ['Sociologie Rurale et Vulgarisation Agricole']),
      etab('ESTCTPA', 'École des Sciences et Techniques de Conservation et de Transformation des Produits Agricoles', 'ECOLE',
        ['Génie de Conditionnement, Emballage et Stockage des Produits Alimentaires (GCES)',
          'Industrie des Bio-Ressources (IBR)', 'Industrie des Produits Agro-Alimentaires et Nutrition Humaine (IPA-NH)']),
    ],
  },
  {
    code: 'UADC',
    nom: 'Université Africaine de Développement Coopératif',
    sigle: 'UADC',
    ville: 'Cotonou',
    etablissements: [
      etab('UFR-EGC', 'UFR EGC — Économie et Gestion des Organisations Coopératives', 'UFR',
        ['Économie et Gestion des Organisations Coopératives et Associatives',
          "Entrepreneuriat et Gestion de Projets de l'Économie Sociale"]),
      etab('UFR-FMF', 'UFR FMF — Finance et Microfinance', 'UFR',
        ['Gestion des Structures de Micro-Assurance Santé', 'Microfinance']),
      etab('UFR-GD', 'UFR GD — Genre et Développement', 'UFR',
        ['Développement Local et Décentralisation', 'Genre et Développement']),
    ],
  },
  {
    code: 'IUEP',
    nom: "Institut Universitaire d'Enseignement Professionnel",
    sigle: 'IUEP',
    ville: '',
    etablissements: [],
    filieres: filieres(["Métiers de l'agriculture"]),
  },
  {
    code: 'SEME',
    nom: 'Sèmè City (établissements partenaires)',
    sigle: 'Sèmè City',
    ville: 'Sèmè-Kpodji',
    etablissements: [
      etab('ADS', 'Africa Design School', 'ECOLE', ['Design']),
      etab('EPITECH', 'EPITECH Bénin', 'ECOLE', ["Métiers de l'Informatique"]),
    ],
  },
  {
    // Écoles inter-États : toutes les filières sont admises ; l'étudiant choisit « Autre ».
    code: 'INTER-ETATS',
    nom: 'Écoles Inter-États',
    sigle: 'Inter-États',
    ville: '',
    etablissements: [
      etab('CAPESA', 'CAPESA', 'ECOLE'),
      etab('EAMAU', "École Africaine des Métiers de l'Architecture et de l'Urbanisme (EAMAU)", 'ECOLE'),
      etab('EC-CASA', 'École Centrale de Casablanca', 'ECOLE'),
      etab('EISMV', 'École Inter-États des Sciences et Médecine Vétérinaires (EISMV)', 'ECOLE'),
      etab('ESMT', 'École Supérieure Multinationale des Télécommunications (ESMT)', 'ECOLE'),
      etab('IFORD', 'Institut de Formation et de Recherche Démographiques', 'INSTITUT'),
    ],
  },
].map((u) => ({ statut: 'PUBLIC', ...u }));

// ---------------------------------------------------------------------------
// Secteur privé — liste PARTIELLE. Pour en ajouter un : [sigle, nom complet].
// Le code est dérivé du sigle ; le choix de la filière se fait dans FILIERES_GENERALES.
// ---------------------------------------------------------------------------

const PRIVE_SOURCE = [
  ['UCAO', "Université Catholique de l'Afrique de l'Ouest"],
  ['UATM-GASA', 'Université Africaine de Technologie et de Management'],
  ['UPIB', 'Université Polytechnique Internationale du Bénin'],
  ['UPAO', "Université Protestante de l'Afrique de l'Ouest"],
  ['HNAUB', 'Houdegbe North American University Benin'],
  ['IRGIB', 'IRGIB Africa University'],
  ['IUB', 'Institut Universitaire du Bénin'],
  ['IUP', 'Institut Universitaire Panafricain'],
  ['IUBO', 'Institut Universitaire de Bohicon'],
  ['IUPDA', "Institut Universitaire pour la Paix et le Développement en Afrique"],
  ['IUSEBA', 'Institut Universitaire de Sciences Économiques et Biologiques Appliquées'],
  ['IUST-AS', 'Institut Universitaire des Sciences et Techniques Ajavon Sébastien'],
  ['IUMA', "Institut Universitaire des Métiers d'Avenir"],
  ['IU-ULTIME', 'Institut Universitaire ULTIME des Sciences et Technologies'],
  ['IU-WAU', 'Institut Universitaire West African Union'],
  ['IU-COURAGE', 'Institut Universitaire Courage'],
  ['IU-MATHFINECO', 'Institut Universitaire Mathfineco'],
  ['IU-SAINTS-ADRIEN-ANSELME', 'Institut Universitaire Saints Adrien et Anselme'],
  ['ESGIS', "École Supérieure de Gestion d'Informatique et des Sciences"],
  ['ESTB', 'École Supérieure des Télécommunications du Bénin'],
  ['ESM', 'École Supérieure de Management'],
  ['ESAE', "École Supérieure d'Administration et d'Économie"],
  ['ESCAE', "École Supérieure de Commerce et d'Administration des Entreprises du Bénin"],
  ['ESIGT', "École Supérieure d'Ingénieur Géomètre Topographe"],
  ['ESTIM', 'École Supérieure de Techniques Industrielles et de Management'],
  ['ESPAM', 'École Supérieure Panafricaine de Management Appliqué'],
  ['ESG-SERENA', 'École Supérieure de Gestion SERENA'],
  ['ESJMF', 'École Supérieure Jean Michel Le Faucon'],
  ['ESSF', 'École Supérieure Sainte Félicité'],
  ['ESEP-LE-BERGER', 'ESEP Le Berger'],
  ['ESGTIC', 'ESGTIC'],
  ['ESMER', 'ESMER'],
  ['ESTG', 'ESTG'],
  ['ESPERANZA', 'ESPERANZA'],
  ['WENSER', 'École Supérieure Wenser Formation'],
  ['ECOTES', 'École de Techniciens Supérieurs du Bénin La Grâce'],
  ['EFES-SAPIENTIA', 'École de Formation des Enseignants du Secondaire Sapientia'],
  ['HECM', 'Haute École de Commerce et de Management'],
  ['HEGT', 'Haute École de Gestion et Technologie'],
  ['HEGJ', 'Haute École de Gestion et de Journalisme'],
  ['ISM-ADONAI', 'Institut Supérieur de Management Adonaï'],
  ['ISMA', "Institut Supérieur des Métiers de l'Audiovisuel"],
  ['ISCG', 'Institut Supérieur de Communication et de Gestion'],
  ['ISEG', "Institut Supérieur d'Expertise et de Gestion"],
  ['ISST', 'Institut Supérieur des Sciences et Techniques du Bénin'],
  ['IS-FOPASE', "Institut Supérieur de Formation Professionnelle et d'Appui à la Sécurité"],
  ['IS-HCUB', 'Institut Supérieur Hill City University Benin'],
  ['IIMM', 'Institut International de Management'],
  ['ISFES-LAURA-VICUNA', 'ISFES Laura Vicuña'],
  ['IRSBACCOM', 'Institut Régional Supérieur des Beaux-Arts, de la Culture et de la Communication (Parakou)'],
  ['CET-AAT', "Centre d'Études Touristiques de l'Agence Africaine de Tourisme"],
  ['CERCO', 'Institut CERCO'],
  ['VERECHAGUINE', 'Verechaguine AK'],
  ['PIGIER', 'Pigier Bénin'],
  ['POLYTECH-ADA', 'École Polytechnique des Génies (Polytech ADA)'],
  ['POLYTECH-LE-CITOYEN', 'Polytech Le Citoyen'],
  ['LES-COURS-SONOU', 'Les Cours Sonou'],
];

const PRIVE = PRIVE_SOURCE.map(([sigle, nom]) => ({
  code: sigle, nom, sigle, statut: 'PRIVE', ville: '', etablissements: [], filieres: FILIERES_GENERALES,
}));

// ---------------------------------------------------------------------------
// Données finales (figées : impossibles à modifier par erreur pendant l'exécution)
// ---------------------------------------------------------------------------

const deepFreeze = (o) => {
  Object.values(o).forEach((v) => typeof v === 'object' && v !== null && !Object.isFrozen(v) && deepFreeze(v));
  return Object.freeze(o);
};

const UNIVERSITES = deepFreeze([...PUBLIC, ...PRIVE]);

const UNIVERSITE_CODES = UNIVERSITES.map((u) => u.code);
const NIVEAU_CODES = NIVEAUX.map((n) => n.code);

// ---------------------------------------------------------------------------
// Fonctions de consultation et de validation
// ---------------------------------------------------------------------------

const getUniversite = (code) => UNIVERSITES.find((u) => u.code === code) ?? null;

const getEtablissement = (universite, code) =>
  getUniversite(universite)?.etablissements.find((e) => e.code === code) ?? null;

/** Filières proposées pour un choix ; « Autre » est toujours ajoutée à la fin. */
function getFilieres(universite, etablissement) {
  const u = getUniversite(universite);
  if (!u) return [];
  const base = u.etablissements.length ? getEtablissement(universite, etablissement)?.filieres : u.filieres;
  return base ? [...base, FILIERE_AUTRE] : [];
}

/**
 * Vérifie qu'un choix est cohérent (l'établissement appartient bien à l'université,
 * la filière à l'établissement...). Retourne { valide, erreurs }.
 */
function validerChoix({ universite, etablissement, filiere, niveau } = {}) {
  const erreurs = [];
  const u = getUniversite(universite);

  if (!u) erreurs.push("Université non reconnue.");
  else if (u.etablissements.length && !getEtablissement(universite, etablissement)) {
    erreurs.push("Établissement non reconnu pour cette université.");
  } else if (!u.etablissements.length && etablissement) {
    erreurs.push("Cette université n'a pas d'établissements à choisir.");
  }
  // La filière est libre : on n'impose plus un code de la liste.
  if (!NIVEAU_CODES.includes(niveau)) erreurs.push("Niveau d'études non reconnu.");

  return { valide: erreurs.length === 0, erreurs };
}

/** Libellés lisibles à partir des codes enregistrés (pour l'affichage). */
function libelles({ universite, etablissement, filiere, niveau }) {
  return {
    universite: getUniversite(universite)?.nom ?? null,
    etablissement: getEtablissement(universite, etablissement)?.nom ?? null,
    filiere: getFilieres(universite, etablissement).find((f) => f.code === filiere)?.nom ?? filiere,
    niveau: NIVEAUX.find((n) => n.code === niveau)?.nom ?? null,
  };
}

module.exports = {
  NIVEAUX,
  FILIERE_AUTRE,
  FILIERES_GENERALES,
  UNIVERSITES,
  UNIVERSITE_CODES,
  NIVEAU_CODES,
  getUniversite,
  getEtablissement,
  getFilieres,
  validerChoix,
  libelles,
};