/* ==========================================================================
   SkyCV — Données : types de CV, designs, palettes et exemples
   ========================================================================== */
window.CVData = (function () {
  'use strict';

  // Titres de sections par défaut (surchargés par chaque type de CV)
  const LABELS = {
    summary: 'Profil',
    experience: 'Expérience professionnelle',
    education: 'Formation',
    skills: 'Compétences',
    languages: 'Langues',
    projects: 'Projets',
    certifications: 'Certifications',
    interests: "Centres d'intérêt",
    contact: 'Contact',
  };

  const LANG_LEVELS = [
    { v: 1, label: 'Notions' },
    { v: 2, label: 'Intermédiaire' },
    { v: 3, label: 'Avancé' },
    { v: 4, label: 'Courant' },
    { v: 5, label: 'Bilingue / Natif' },
  ];

  const PALETTES = [
    { name: 'Ciel', value: '#0ea5e9' },
    { name: 'Azur', value: '#3b82f6' },
    { name: 'Océan', value: '#2563eb' },
    { name: 'Marine', value: '#1e3a8a' },
    { name: 'Lagon', value: '#0891b2' },
    { name: 'Indigo', value: '#4f46e5' },
    { name: 'Ardoise', value: '#334155' },
    { name: 'Émeraude', value: '#059669' },
    { name: 'Corail', value: '#e11d48' },
  ];

  // layout : sidebar | columns | single — skillStyle : bars | dots | tags
  const DESIGNS = [
    { id: 'horizon', name: 'Horizon', desc: 'Barre latérale en dégradé, moderne et lumineux', layout: 'sidebar', side: 'left', dark: true, skillStyle: 'bars' },
    { id: 'moderne', name: 'Moderne', desc: 'Grand bandeau coloré et deux colonnes', layout: 'columns', skillStyle: 'bars' },
    { id: 'elegant', name: 'Élégant', desc: 'Typographie serif raffinée, colonne teintée', layout: 'sidebar', side: 'left', dark: false, skillStyle: 'dots' },
    { id: 'classique', name: 'Classique', desc: 'Sobre et intemporel, idéal pour les recruteurs', layout: 'single', skillStyle: 'tags' },
    { id: 'minimal', name: 'Minimal', desc: 'Épuré, aéré, des lignes fines', layout: 'single', skillStyle: 'dots' },
    { id: 'timeline', name: 'Chrono', desc: 'Frise chronologique pour votre parcours', layout: 'columns', skillStyle: 'bars' },
    { id: 'tech', name: 'Tech', desc: 'Esprit développeur, colonne sombre à droite', layout: 'sidebar', side: 'right', dark: true, skillStyle: 'bars' },
    { id: 'compact', name: 'Compact', desc: 'Dense et efficace, tient sur une page', layout: 'columns', skillStyle: 'tags' },
  ];

  const TYPES = [
    {
      id: 'pro', name: 'Professionnel', tagline: 'Expérience confirmée', icon: 'briefcase',
      desc: 'Mettez en avant votre parcours, vos résultats chiffrés et votre expertise métier.',
      recommended: ['horizon', 'moderne', 'elegant', 'classique'],
      labels: { summary: 'Profil professionnel' },
      order: { main: ['summary', 'experience', 'education', 'projects', 'certifications'], side: ['contact', 'skills', 'languages', 'interests'] },
    },
    {
      id: 'stage', name: 'Stage & Alternance', tagline: 'Décrocher un stage', icon: 'rocket',
      desc: 'Valorisez votre formation, vos projets et votre motivation pour un stage ou une alternance.',
      recommended: ['compact', 'timeline', 'horizon', 'minimal'],
      labels: { summary: 'Objectif de stage', experience: 'Expériences & stages' },
      order: { main: ['summary', 'education', 'experience', 'projects'], side: ['contact', 'skills', 'languages', 'certifications', 'interests'] },
    },
    {
      id: 'etudiant', name: 'Étudiant / 1er emploi', tagline: 'Jeune diplômé', icon: 'graduation',
      desc: 'Un CV clair qui met en avant vos études, projets académiques et engagements.',
      recommended: ['timeline', 'minimal', 'compact', 'moderne'],
      labels: { summary: 'À propos de moi', experience: 'Expériences', projects: 'Projets académiques' },
      order: { main: ['summary', 'education', 'projects', 'experience'], side: ['contact', 'skills', 'languages', 'certifications', 'interests'] },
    },
    {
      id: 'creatif', name: 'Créatif & Design', tagline: 'Faites-vous remarquer', icon: 'palette',
      desc: 'Pour les métiers du design, de la communication et de la création.',
      recommended: ['moderne', 'elegant', 'horizon', 'timeline'],
      labels: { summary: 'Qui suis-je ?', projects: 'Portfolio' },
      order: { main: ['summary', 'projects', 'experience', 'education'], side: ['contact', 'skills', 'languages', 'interests', 'certifications'] },
    },
    {
      id: 'tech', name: 'Tech & IT', tagline: 'Développeurs & ingénieurs', icon: 'code',
      desc: 'Stack technique, projets open source et certifications au premier plan.',
      recommended: ['tech', 'minimal', 'compact', 'horizon'],
      labels: { summary: 'Profil', skills: 'Stack technique', projects: 'Projets & open source' },
      order: { main: ['summary', 'experience', 'projects', 'education'], side: ['contact', 'skills', 'languages', 'certifications', 'interests'] },
    },
    {
      id: 'academique', name: 'Académique & Recherche', tagline: 'Chercheurs & enseignants', icon: 'book',
      desc: 'Publications, thématiques de recherche, enseignement et distinctions.',
      recommended: ['classique', 'minimal', 'elegant', 'timeline'],
      labels: { summary: 'Thématiques de recherche', experience: 'Postes & enseignement', projects: 'Publications', certifications: 'Distinctions & bourses' },
      order: { main: ['summary', 'education', 'experience', 'projects', 'certifications'], side: ['contact', 'skills', 'languages', 'interests'] },
    },
  ];

  /* ---------------------------- Exemples ---------------------------- */
  const person = (o) => Object.assign({
    firstName: '', lastName: '', title: '', email: '', phone: '', address: '',
    website: '', linkedin: '', extra: '', photo: '', summary: '',
  }, o);

  const SAMPLES = {
    pro: {
      personal: person({
        firstName: 'Alex', lastName: 'Martin', title: 'Chef de projet digital',
        email: 'alex.martin@email.com', phone: '+33 6 12 34 56 78', address: 'Lyon, France',
        website: 'alexmartin.fr', linkedin: 'linkedin.com/in/alexmartin', extra: 'Permis B',
        summary: "Chef de projet digital avec 7 ans d'expérience dans le pilotage de projets web et mobile. J'aime coordonner des équipes pluridisciplinaires et transformer les besoins métier en produits performants, livrés dans les délais et le budget.",
      }),
      experiences: [
        { role: 'Chef de projet digital senior', company: 'Nova Group', city: 'Lyon', start: '2021', end: 'Présent', desc: "Pilotage de 12 projets web (budget global 1,2 M€)\nManagement d'une équipe de 8 personnes en méthode Agile\nHausse de 35 % du taux de conversion du site e-commerce" },
        { role: 'Chef de projet web', company: 'Agence Pixel', city: 'Paris', start: '2018', end: '2021', desc: 'Gestion de projets pour plus de 20 clients grands comptes\nRédaction des cahiers des charges et suivi de la recette' },
        { role: 'Chargé de communication digitale', company: 'Bleu Horizon', city: 'Paris', start: '2016', end: '2018', desc: 'Animation des réseaux sociaux et des campagnes e-mailing' },
      ],
      education: [
        { degree: 'Master Management de projet digital', school: 'IAE Lyon', city: 'Lyon', start: '2014', end: '2016', desc: '' },
        { degree: 'Licence Information-Communication', school: 'Université Lumière Lyon 2', city: 'Lyon', start: '2011', end: '2014', desc: '' },
      ],
      skills: [
        { name: 'Gestion de projet', level: 5 }, { name: 'Agile / Scrum', level: 5 },
        { name: 'UX & Design thinking', level: 4 }, { name: 'Analyse de données', level: 4 },
        { name: 'Budget & planning', level: 4 },
      ],
      languages: [{ name: 'Français', level: 5 }, { name: 'Anglais', level: 4 }, { name: 'Espagnol', level: 2 }],
      projects: [{ name: 'Refonte de la plateforme e-commerce', link: '', desc: 'Migration vers une architecture headless : +40 % de performance' }],
      certifications: [
        { name: 'Professional Scrum Master I', org: 'Scrum.org', year: '2022' },
        { name: 'PMP', org: 'PMI', year: '2020' },
      ],
      interests: 'Photographie, Randonnée, Bénévolat associatif',
    },

    stage: {
      personal: person({
        firstName: 'Camille', lastName: 'Durand', title: 'Recherche stage en marketing digital — 6 mois',
        email: 'camille.durand@email.com', phone: '+33 7 98 76 54 32', address: 'Clermont-Ferrand',
        linkedin: 'linkedin.com/in/camilledurand', extra: 'Disponible dès janvier 2027 · Permis B',
        summary: "En 4e année d'école de commerce, je recherche un stage de 6 mois en marketing digital à partir de janvier 2027 pour mettre en pratique mes compétences en stratégie de contenu et en analyse de données.",
      }),
      education: [
        { degree: 'Programme Grande École — Majeure Marketing', school: 'ESC Clermont', city: 'Clermont-Ferrand', start: '2023', end: '2027', desc: "Projet de fin d'année : stratégie social media pour une start-up locale" },
        { degree: 'Baccalauréat général — mention Bien', school: 'Lycée Blaise Pascal', city: 'Clermont-Ferrand', start: '', end: '2023', desc: '' },
      ],
      experiences: [
        { role: 'Stage assistant marketing', company: 'Maison Volcan', city: 'Clermont-Ferrand', start: 'Juin 2025', end: 'Août 2025', desc: "Création de contenus Instagram et LinkedIn (+25 % d'abonnés)\nAnalyse des performances des campagnes" },
        { role: "Job d'été — Conseil client", company: 'Decathlon', city: 'Clermont-Ferrand', start: 'Juil. 2024', end: 'Août 2024', desc: 'Accueil et conseil client, gestion des stocks' },
      ],
      projects: [{ name: 'Concours national de marketing', link: '', desc: 'Finaliste parmi 120 équipes avec une campagne pour une marque éco-responsable' }],
      skills: [
        { name: 'Canva & Figma', level: 4 }, { name: 'Google Analytics', level: 3 },
        { name: 'Rédaction web', level: 4 }, { name: 'Pack Office', level: 4 }, { name: 'Prise de parole', level: 4 },
      ],
      languages: [{ name: 'Français', level: 5 }, { name: 'Anglais', level: 4 }, { name: 'Allemand', level: 2 }],
      certifications: [{ name: 'Google Analytics Certification', org: 'Google', year: '2025' }],
      interests: 'Théâtre, Course à pied, Podcasts marketing',
    },

    etudiant: {
      personal: person({
        firstName: 'Sacha', lastName: 'Bernard', title: 'Licence en gestion — À la recherche d’un premier emploi',
        email: 'sacha.bernard@email.com', phone: '+33 6 45 67 89 01', address: 'Bordeaux',
        linkedin: 'linkedin.com/in/sachabernard', extra: 'Disponible immédiatement',
        summary: "Récemment diplômé(e) d'une licence en gestion, je suis rigoureux(se), organisé(e) et motivé(e) à l'idée de rejoindre une équipe dynamique où je pourrai apprendre et contribuer rapidement.",
      }),
      education: [
        { degree: 'Licence Économie-Gestion', school: 'Université de Bordeaux', city: 'Bordeaux', start: '2023', end: '2026', desc: 'Mention Assez Bien · Parcours contrôle de gestion' },
        { degree: 'Baccalauréat STMG', school: 'Lycée Montesquieu', city: 'Bordeaux', start: '', end: '2023', desc: '' },
      ],
      projects: [
        { name: "Création d'une mini-entreprise étudiante", link: '', desc: 'Gestion du budget et de la trésorerie pour 15 associés' },
        { name: 'Étude de marché — commerce local', link: '', desc: 'Enquête auprès de 200 consommateurs, présentation à la mairie' },
      ],
      experiences: [
        { role: 'Employé(e) polyvalent(e)', company: 'Carrefour City', city: 'Bordeaux', start: '2024', end: '2026', desc: 'Travail à temps partiel pendant les études : caisse, mise en rayon' },
      ],
      skills: [
        { name: 'Excel', level: 4 }, { name: 'Comptabilité', level: 3 }, { name: "Travail d'équipe", level: 5 }, { name: 'Organisation', level: 4 },
      ],
      languages: [{ name: 'Français', level: 5 }, { name: 'Anglais', level: 3 }],
      certifications: [{ name: 'PIX — Compétences numériques', org: 'PIX', year: '2025' }],
      interests: 'Football, Association étudiante, Cuisine',
    },

    creatif: {
      personal: person({
        firstName: 'Noa', lastName: 'Lefèvre', title: 'Designer graphique & UI',
        email: 'hello@noalefevre.design', phone: '+33 6 22 33 44 55', address: 'Nantes',
        website: 'noalefevre.design', linkedin: 'behance.net/noalefevre',
        summary: "Designer graphique depuis 5 ans, je crée des identités visuelles et des interfaces qui racontent une histoire. Je combine sens esthétique, curiosité et approche centrée utilisateur.",
      }),
      projects: [
        { name: 'Identité visuelle — Festival Lumières', link: 'noalefevre.design/lumieres', desc: 'Logo, affiches, signalétique et déclinaisons digitales' },
        { name: 'Application mobile « Vélo Nantes »', link: '', desc: 'Conception UI/UX, design system et prototypes Figma' },
      ],
      experiences: [
        { role: 'Designer graphique', company: 'Studio Marée', city: 'Nantes', start: '2022', end: 'Présent', desc: 'Direction artistique de campagnes pour 15 marques\nCréation de chartes graphiques' },
        { role: 'Designer junior', company: 'Agence Coquelicot', city: 'Rennes', start: '2020', end: '2022', desc: 'Mise en page print et web, motion design' },
      ],
      education: [{ degree: 'DN MADE Graphisme', school: 'École de design Nantes Atlantique', city: 'Nantes', start: '2017', end: '2020', desc: '' }],
      skills: [
        { name: 'Figma', level: 5 }, { name: 'Illustrator', level: 5 }, { name: 'Photoshop', level: 4 },
        { name: 'After Effects', level: 3 }, { name: 'Typographie', level: 4 },
      ],
      languages: [{ name: 'Français', level: 5 }, { name: 'Anglais', level: 4 }],
      certifications: [],
      interests: 'Illustration, Céramique, Expositions',
    },

    tech: {
      personal: person({
        firstName: 'Sam', lastName: 'Rakoto', title: 'Full-Stack Developer · React / Node.js',
        email: 'sam.rakoto@email.com', phone: '+261 34 12 345 67', address: 'Antananarivo, Madagascar',
        website: 'github.com/samrakoto', linkedin: 'linkedin.com/in/samrakoto',
        summary: "Développeur full-stack avec 4 ans d'expérience sur des applications web à fort trafic. Passionné par le code propre, la performance et l'open source.",
      }),
      experiences: [
        { role: 'Développeur Full-Stack', company: 'CloudNine', city: 'Remote', start: '2023', end: 'Présent', desc: 'Développement d’une plateforme SaaS (React, Node.js, PostgreSQL)\nRéduction de 45 % du temps de chargement\nMise en place de la CI/CD (GitHub Actions, Docker)' },
        { role: 'Développeur Front-End', company: 'WebFactory', city: 'Antananarivo', start: '2021', end: '2023', desc: 'Intégration de maquettes et création de composants réutilisables' },
      ],
      projects: [
        { name: 'tiny-store', link: 'github.com/samrakoto/tiny-store', desc: 'Librairie de gestion d’état (1,2k ⭐ sur GitHub)' },
        { name: 'MadaMeteo', link: '', desc: 'Application météo PWA utilisée par 10 000 personnes' },
      ],
      education: [{ degree: 'Master Génie Logiciel', school: 'ENI Fianarantsoa', city: 'Fianarantsoa', start: '2016', end: '2021', desc: '' }],
      skills: [
        { name: 'JavaScript / TypeScript', level: 5 }, { name: 'React / Next.js', level: 5 }, { name: 'Node.js', level: 4 },
        { name: 'PostgreSQL', level: 4 }, { name: 'Docker', level: 3 }, { name: 'Tailwind CSS', level: 5 },
      ],
      languages: [{ name: 'Malagasy', level: 5 }, { name: 'Français', level: 5 }, { name: 'Anglais', level: 4 }],
      certifications: [{ name: 'AWS Cloud Practitioner', org: 'Amazon Web Services', year: '2024' }],
      interests: 'Open source, Échecs, Trail',
    },

    academique: {
      personal: person({
        firstName: 'Dominique', lastName: 'Laurent', title: 'Docteur·e en écologie marine — Post-doctorat',
        email: 'd.laurent@univ-exemple.fr', phone: '+33 4 11 22 33 44', address: 'Marseille',
        website: 'orcid.org/0000-0002-1234-5678',
        summary: "Écologie des récifs coralliens, impact du réchauffement climatique sur la biodiversité marine, modélisation statistique des populations.",
      }),
      education: [
        { degree: 'Doctorat en écologie marine', school: 'Aix-Marseille Université', city: 'Marseille', start: '2019', end: '2022', desc: 'Thèse : « Résilience des récifs coralliens face aux vagues de chaleur »' },
        { degree: 'Master Sciences de la mer', school: 'Sorbonne Université', city: 'Paris', start: '2017', end: '2019', desc: '' },
      ],
      experiences: [
        { role: 'Chercheur·e post-doctoral·e', company: 'Institut Méditerranéen d’Océanologie', city: 'Marseille', start: '2023', end: 'Présent', desc: 'Coordination d’un projet ANR (4 laboratoires partenaires)\nEncadrement de 3 étudiant·es de master' },
        { role: 'Chargé·e de TD — Écologie', company: 'Aix-Marseille Université', city: 'Marseille', start: '2019', end: '2022', desc: '192 h d’enseignement en licence' },
      ],
      projects: [
        { name: 'Laurent D. et al. (2024). Heatwaves and coral resilience. Nature Ecology & Evolution', link: '', desc: '' },
        { name: 'Laurent D., Petit A. (2023). Population models for reef fish. Marine Biology', link: '', desc: '' },
      ],
      certifications: [
        { name: 'Prix de thèse', org: 'Société Française d’Écologie', year: '2023' },
        { name: 'Bourse doctorale', org: 'Ministère de la Recherche', year: '2019' },
      ],
      skills: [
        { name: 'R & statistiques', level: 5 }, { name: 'Plongée scientifique', level: 4 }, { name: 'Python', level: 3 }, { name: 'SIG / QGIS', level: 4 },
      ],
      languages: [{ name: 'Français', level: 5 }, { name: 'Anglais', level: 5 }, { name: 'Portugais', level: 2 }],
      interests: 'Photographie sous-marine, Vulgarisation scientifique',
    },
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));

  function sampleFor(type) {
    return clone(SAMPLES[type] || SAMPLES.pro);
  }

  function emptyCV() {
    return {
      personal: person({}),
      experiences: [{ role: '', company: '', city: '', start: '', end: '', desc: '' }],
      education: [{ degree: '', school: '', city: '', start: '', end: '', desc: '' }],
      skills: [{ name: '', level: 3 }],
      languages: [{ name: '', level: 3 }],
      projects: [],
      certifications: [],
      interests: '',
    };
  }

  return { LABELS, LANG_LEVELS, PALETTES, DESIGNS, TYPES, sampleFor, emptyCV };
})();
