export type ElementKind = 'component' | 'directive' | 'service' | 'pipe' | 'form';

export type ElementKindFilter = 'all' | ElementKind;

export interface DecisionAlternative {
  readonly name: string;
  readonly selector: string;
  readonly route: string;
  readonly reason: string;
}

export interface DecisionRecommendation {
  readonly id: string;
  readonly name: string;
  readonly kind: ElementKind;
  readonly selector: string;
  readonly route: string;
  readonly summary: string;
  readonly whenToUse: string;
  readonly snippet: string;
  readonly keywords: readonly string[];
  readonly alternatives?: readonly DecisionAlternative[];
}

export interface DecisionOption {
  readonly label: string;
  readonly description: string;
  readonly nextId: DecisionNode['id'];
}

export interface DecisionQuestionNode {
  readonly type: 'question';
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly options: readonly DecisionOption[];
}

export interface DecisionResultNode {
  readonly type: 'result';
  readonly id: string;
  readonly recommendation: DecisionRecommendation;
}

export type DecisionNode = DecisionQuestionNode | DecisionResultNode;

export const DECISION_TREE: Readonly<Record<string, DecisionNode>> = {
  root: {
    type: 'question',
    id: 'root',
    title: 'Que souhaitez-vous faire ?',
    subtitle: 'Choisissez votre besoin principal pour être guidé vers l’élément @cdk/core adapté.',
    options: [
      {
        label: 'Saisir ou valider des données',
        description: 'Champs texte, cases à cocher, listes déroulantes, dates, heures, curseurs ou validateurs.',
        nextId: 'forms',
      },
      {
        label: 'Déclencher une action',
        description: 'Bouton principal, menu déroulant d’actions ou groupe segmenté.',
        nextId: 'actions',
      },
      {
        label: 'Afficher une information ou un état',
        description: 'Badge, puces, icône, carte ou indicateur de progression.',
        nextId: 'display',
      },
      {
        label: 'Structurer la mise en page ou naviguer',
        description: 'Barre d’outils, panneau latéral, grille, séparateur, onglets, accordéon ou étapes.',
        nextId: 'layout',
      },
      {
        label: 'Afficher un élément temporaire ou superposé',
        description: 'Modale, panneau inférieur, notification, infobulle ou service d’overlay.',
        nextId: 'overlays',
      },
      {
        label: 'Présenter ou parcourir une collection',
        description: 'Tableau triable/paginé, liste, arborescence, pagination ou en-tête de tri.',
        nextId: 'data',
      },
      {
        label: 'Transformer une valeur ou ajouter un comportement',
        description: 'Pipes HTML/formatage Angular et directives réutilisables (tooltip, ripple, menu).',
        nextId: 'behaviors',
      },
    ],
  },

  // --- AXE 1 : FORMULAIRES & SAISIE ---
  forms: {
    type: 'question',
    id: 'forms',
    title: 'Quel type de donnée ou d’aide au formulaire ?',
    subtitle: 'Tous les contrôles du CDK s’intègrent nativement à Angular Signal Forms via [formField].',
    options: [
      {
        label: 'Du texte libre ou une recherche avec suggestions',
        description: 'Champ texte classique, e-mail, mot de passe ou saisie filtrée.',
        nextId: 'forms-text',
      },
      {
        label: 'Un choix binaire (oui / non)',
        description: 'Consentement, préférence activable ou état indéterminé.',
        nextId: 'forms-boolean',
      },
      {
        label: 'Un choix unique parmi plusieurs options',
        description: 'Radio, boutons segmentés ou liste déroulante.',
        nextId: 'forms-choice',
      },
      {
        label: 'Un nombre, une date ou une heure',
        description: 'Curseur borné, calendrier mensuel ou sélecteur de créneau horaire.',
        nextId: 'forms-value',
      },
      {
        label: 'Habiller un champ ou gérer la validation',
        description: 'Enveloppe préfixe/suffixe, validateurs ou création d’un contrôle personnalisé.',
        nextId: 'forms-infra',
      },
    ],
  },
  'forms-text': {
    type: 'question',
    id: 'forms-text',
    title: 'Avez-vous besoin de suggestions filtrées pendant la saisie ?',
    subtitle: 'Choisissez entre une saisie brute et une liste filtrée en overlay.',
    options: [
      {
        label: 'Non, une saisie texte simple',
        description: 'Texte, e-mail, password, téléphone, URL, recherche avec masque éventuel.',
        nextId: 'res-input',
      },
      {
        label: 'Oui, filtrer une liste d’options',
        description: 'Propose les choix correspondants (sans diacritiques) au fil de la frappe.',
        nextId: 'res-autocomplete',
      },
      {
        label: 'Une zone de texte multiligne',
        description: 'Commentaire ou description avec hauteur auto et compteur.',
        nextId: 'res-textarea',
      },
      {
        label: 'Un code OTP / PIN segmenté',
        description: 'Cases individuelles avec avancement automatique et collage.',
        nextId: 'res-otp-input',
      },
      {
        label: 'Des tags ou mots-clés libres',
        description: 'Puces ajoutées par Entrée/virgule avec suggestions optionnelles.',
        nextId: 'res-chip-input',
      },
    ],
  },
  'forms-boolean': {
    type: 'question',
    id: 'forms-boolean',
    title: 'S’agit-il d’un réglage instantané ou d’une sélection de formulaire ?',
    subtitle: 'Les deux héritent de AbstractBooleanControl.',
    options: [
      {
        label: 'Sélection, consentement ou état indéterminé',
        description: 'Classique dans les formulaires et la sélection de lignes.',
        nextId: 'res-checkbox',
      },
      {
        label: 'Activation / désactivation immédiate',
        description: 'Interrupteur visuel de type paramètre (ON / OFF).',
        nextId: 'res-slide-toggle',
      },
    ],
  },
  'forms-choice': {
    type: 'question',
    id: 'forms-choice',
    title: 'Combien d’options et quel encombrement visuel ?',
    subtitle: 'Adaptez le contrôle à la taille de la liste d’options.',
    options: [
      {
        label: '2 à 4 libellés courts, toujours visibles en ligne',
        description: 'Bascule compacte (ex. mode d’affichage, unité, orientation).',
        nextId: 'res-button-toggle',
      },
      {
        label: '2 à 5 options avec libellés plus longs',
        description: 'Boutons radio alignés verticalement ou horizontalement.',
        nextId: 'res-radio',
      },
      {
        label: 'Plus de 5 options ou espace réduit',
        description: 'Menu déroulant compact avec recherche optionnelle sans accents.',
        nextId: 'res-select',
      },
      {
        label: 'Plusieurs options simultanément',
        description: 'Liste déroulante en mode [multiple]="true" avec cases à cocher et puces.',
        nextId: 'res-select',
      },
      {
        label: 'Liste longue nécessitant une recherche',
        description: 'Filtrage clavier instantané au fil de la saisie.',
        nextId: 'res-autocomplete',
      },
    ],
  },
  'forms-value': {
    type: 'question',
    id: 'forms-value',
    title: 'Quel format de valeur attendez-vous ?',
    subtitle: 'Sélectionnez le sélecteur spécialisé.',
    options: [
      {
        label: 'Un nombre dans un intervalle continu ou par pas',
        description: 'Réglage visuel avec unité (%, ms, px) et affichage optionnel.',
        nextId: 'res-slider',
      },
      {
        label: 'Un nombre saisi avec boutons − / +',
        description: 'Champ numérique typé number avec unité et bornage automatique.',
        nextId: 'res-number-input',
      },
      {
        label: 'Une date (YYYY-MM-DD)',
        description: 'Calendrier mensuel borné par minDate / maxDate.',
        nextId: 'res-datepicker',
      },
      {
        label: 'Une plage de dates (début → fin)',
        description: 'cdk-datepicker mode="range" avec raccourcis « 7 jours » / « Ce mois ».',
        nextId: 'res-datepicker',
      },
      {
        label: 'Une date et une heure combinées',
        description: 'cdk-datetime-picker : double saisie date + heure et panneau overlay.',
        nextId: 'res-datetime-picker',
      },
      {
        label: 'Une durée segmentée (j / h / min / s)',
        description: 'cdk-duration-input avec choix des segments haut (maxUnit) et bas (minUnit).',
        nextId: 'res-duration-input',
      },
      {
        label: 'Une heure (HH:mm)',
        description: 'Liste de créneaux générée selon stepMinutes.',
        nextId: 'res-timepicker',
      },
      {
        label: 'Une couleur hexadécimale (#rrggbb)',
        description: 'Palette de raccourcis et sélecteur natif.',
        nextId: 'res-color-picker',
      },
      {
        label: 'Des fichiers à importer',
        description: 'Zone glisser-déposer avec contrôle taille/quota.',
        nextId: 'res-file-input',
      },
    ],
  },
  'forms-infra': {
    type: 'question',
    id: 'forms-infra',
    title: 'Quel outil d’infrastructure formulaire recherchez-vous ?',
    subtitle: 'Le socle Signal Forms du CDK est réutilisable pour vos propres contrôles.',
    options: [
      {
        label: 'Habiller un champ natif (label, préfixe, suffixe, erreur)',
        description: 'Conteneur visuel et accessible partagé par tous les contrôles de saisie.',
        nextId: 'res-form-field',
      },
      {
        label: 'Appliquer des règles de validation',
        description: 'Point d’entrée unique Validators (required, email, minLength, pattern…).',
        nextId: 'res-validators',
      },
      {
        label: 'Créer un nouveau contrôle compatible [formField]',
        description: 'Hériter de AbstractControl et de ses sous-classes spécialisées.',
        nextId: 'res-abstract-control',
      },
    ],
  },

  // --- AXE 2 : ACTIONS ---
  actions: {
    type: 'question',
    id: 'actions',
    title: 'Combien d’actions exposez-vous à cet endroit ?',
    subtitle: 'Choisissez le bon niveau de hiérarchie visuelle.',
    options: [
      {
        label: 'Une action principale ou secondaire',
        description: 'Bouton unique (primary, secondary, ghost, danger).',
        nextId: 'res-button',
      },
      {
        label: 'Une liste d’actions secondaires regroupées',
        description: 'Menu contextuel déclenché par un bouton ou un élément.',
        nextId: 'res-menu',
      },
      {
        label: 'Basculer entre 2 à 4 modes exclusifs',
        description: 'Groupe de boutons segmentés.',
        nextId: 'res-button-toggle',
      },
    ],
  },

  // --- AXE 3 : AFFICHAGE ---
  display: {
    type: 'question',
    id: 'display',
    title: 'Quel type d’information souhaitez-vous afficher ?',
    subtitle: 'Sélectionnez le composant d’affichage le plus lisible.',
    options: [
      {
        label: 'Un statut court (En ligne, Alerte, Erreur)',
        description: 'Pastille sémantique compacte non interactive.',
        nextId: 'res-badge',
      },
      {
        label: 'Des tags sélectionnables ou supprimables',
        description: 'Puces interactives (filtres, mots-clés, participants).',
        nextId: 'res-chips',
      },
      {
        label: 'Une icône vectorielle',
        description: 'Symbole FontAwesome redimensionnable et accessible.',
        nextId: 'res-icon',
      },
      {
        label: 'Un bloc de contenu structuré',
        description: 'En-tête, corps et pied de carte avec élévation liée au thème.',
        nextId: 'res-card',
      },
      {
        label: 'Une image, un code ou une citation avec légende',
        description: 'Conteneur sémantique autonome <figure> et <figcaption>.',
        nextId: 'res-figure',
      },
      {
        label: 'Une progression ou un chargement en cours',
        description: 'Barre horizontale ou indicateur circulaire.',
        nextId: 'display-progress',
      },
    ],
  },
  'display-progress': {
    type: 'question',
    id: 'display-progress',
    title: 'Quelle forme d’indicateur convient à l’espace disponible ?',
    subtitle: 'Les deux supportent les modes determinate et indeterminate.',
    options: [
      {
        label: 'Horizontale (en-tête, carte, barre de tampon)',
        description: 'Accepte aussi le mode buffer pour les téléchargements.',
        nextId: 'res-progress-bar',
      },
      {
        label: 'Compacte et circulaire (dans un bouton ou centrée)',
        description: 'SVG léger en tailles sm, md et lg.',
        nextId: 'res-progress-spinner',
      },
    ],
  },

  // --- AXE 4 : MISE EN PAGE & NAVIGATION ---
  layout: {
    type: 'question',
    id: 'layout',
    title: 'Comment souhaitez-vous organiser l’écran ?',
    subtitle: 'Choisissez entre structure globale et découpage de sections.',
    options: [
      {
        label: 'Une barre d’en-tête avec actions à gauche/droite',
        description: 'Barre d’outils horizontale éventuellement sticky.',
        nextId: 'res-toolbar',
      },
      {
        label: 'Un panneau latéral de navigation ou de filtres',
        description: 'Mode side (pousse le contenu) ou over (superposé).',
        nextId: 'res-sidenav',
      },
      {
        label: 'Une grille multi-colonnes avec fusions de cellules',
        description: 'Tableaux de bord et mosaïques de tuiles.',
        nextId: 'res-grid-list',
      },
      {
        label: 'Une simple ligne de séparation',
        description: 'Horizontale ou verticale, avec marge optionnelle.',
        nextId: 'res-divider',
      },
      {
        label: 'Découper un contenu en vues (onglets, accordéon, étapes)',
        description: 'Limitez la charge cognitive en n’affichant qu’une partie.',
        nextId: 'layout-sections',
      },
    ],
  },
  'layout-sections': {
    type: 'question',
    id: 'layout-sections',
    title: 'Les sections doivent-elles être parcourues dans un ordre précis ?',
    subtitle: 'Comparez onglets, panneaux dépliables et assistant par étapes.',
    options: [
      {
        label: 'Oui, parcours séquentiel guidé (étape 1 → 2 → 3)',
        description: 'Assistant avec mode linéaire optionnel.',
        nextId: 'res-stepper',
      },
      {
        label: 'Non, navigation libre entre vues parallèles',
        description: 'Barre d’onglets horizontale avec badges de compteur.',
        nextId: 'res-tabs',
      },
      {
        label: 'Non, sections empilées dépliables à la demande',
        description: 'Panneau individuel ou accordéon (simple / multiple).',
        nextId: 'res-expansion-panel',
      },
    ],
  },

  // --- AXE 5 : OVERLAYS ---
  overlays: {
    type: 'question',
    id: 'overlays',
    title: 'Quel niveau d’interruption ou d’ancrage ?',
    subtitle: 'Tous les overlays héritent automatiquement du thème et du mode actifs.',
    options: [
      {
        label: 'Bloquante au centre de l’écran (confirmation, formulaire)',
        description: 'Piège de focus clavier, fermeture Escape/backdrop configurable.',
        nextId: 'res-modal',
      },
      {
        label: 'Ancrée en bas d’écran (actions rapides, mobile)',
        description: 'Panneau inférieur glissant géré par BottomSheetService.',
        nextId: 'res-bottom-sheet',
      },
      {
        label: 'Notification temporaire non bloquante',
        description: 'File FIFO avec action optionnelle et durée configurable.',
        nextId: 'res-snackbar',
      },
      {
        label: 'Aide courte au survol ou au focus clavier',
        description: 'Infobulle positionnée autour de l’élément déclencheur.',
        nextId: 'res-tooltip',
      },
      {
        label: 'Orchestrer un overlay personnalisé par code',
        description: 'Ouverture programmatique de composants ou templates.',
        nextId: 'res-overlay-service',
      },
    ],
  },

  // --- AXE 6 : DONNÉES ---
  data: {
    type: 'question',
    id: 'data',
    title: 'Quelle structure représentent vos données ?',
    subtitle: 'Choisissez le composant adapté à la forme de la collection.',
    options: [
      {
        label: 'Des lignes avec colonnes (tri + pagination intégrés)',
        description: 'Tableau structuré prêt à l’emploi.',
        nextId: 'res-table',
      },
      {
        label: 'Une suite simple d’éléments cliquables ou statiques',
        description: 'Liste verticale avec mode dense et séparateurs.',
        nextId: 'res-list',
      },
      {
        label: 'Une hiérarchie dossiers / enfants',
        description: 'Arborescence dépliable avec sélection et expandAll/collapseAll.',
        nextId: 'res-tree',
      },
      {
        label: 'Uniquement la barre de pagination',
        description: 'À coupler avec votre propre vue de résultats.',
        nextId: 'res-paginator',
      },
      {
        label: 'Uniquement un en-tête de colonne triable',
        description: 'À intégrer dans un tableau HTML personnalisé.',
        nextId: 'res-sort-header',
      },
    ],
  },

  // --- AXE 7 : PIPES & DIRECTIVES ---
  behaviors: {
    type: 'question',
    id: 'behaviors',
    title: 'Voulez-vous transformer une valeur ou enrichir un élément DOM ?',
    subtitle: 'Les pipes et directives se combinent directement avec tous les composants.',
    options: [
      {
        label: 'Assainir ou injecter du HTML via [innerHTML]',
        description: 'Protection XSS par défaut via DomSanitizer.',
        nextId: 'res-safe-html',
      },
      {
        label: 'Formater une date, devise, nombre, texte ou flux async',
        description: 'Les 13 pipes standards d’@angular/common réexportés par @cdk/core.',
        nextId: 'res-angular-pipes',
      },
      {
        label: 'Ajouter une infobulle sur un élément existant',
        description: 'Directive [cdkTooltip] positionnable sur 4 côtés.',
        nextId: 'res-tooltip',
      },
      {
        label: 'Ajouter un effet d’onde tactile au clic',
        description: 'Directive [cdkRipple] (onde libre ou centrée).',
        nextId: 'res-ripple',
      },
      {
        label: 'Ouvrir un menu au clic depuis un déclencheur',
        description: 'Directive [cdkMenuTriggerFor] liée à un ng-template.',
        nextId: 'res-menu-trigger',
      },
    ],
  },

  // --- RÉSULTATS : COMPOSANTS, DIRECTIVES, SERVICES, PIPES, FORMULAIRES ---
  'res-button': {
    type: 'result',
    id: 'res-button',
    recommendation: {
      id: 'button',
      name: 'ButtonComponent',
      kind: 'component',
      selector: '<cdk-button>',
      route: '/cdk/composants/button',
      summary: 'Bouton interactif accessible avec 4 variantes (primary, secondary, ghost, danger).',
      whenToUse: 'Pour déclencher toute action ponctuelle (soumettre, confirmer, annuler, supprimer).',
      snippet: `<cdk-button variant="primary" (clicked)="save()">Enregistrer</cdk-button>`,
      keywords: ['bouton', 'action', 'clic', 'submit', 'primary', 'danger', 'ghost', 'secondary'],
      alternatives: [
        { name: 'MenuComponent', selector: '<cdk-menu>', route: '/cdk/composants/menu', reason: 'Si plusieurs actions secondaires peuvent être regroupées.' },
        { name: 'ButtonToggleComponent', selector: '<cdk-button-toggle>', route: '/formulaires/selection/button-toggle', reason: 'Pour basculer entre des modes exclusifs.' },
      ],
    },
  },
  'res-badge': {
    type: 'result',
    id: 'res-badge',
    recommendation: {
      id: 'badge',
      name: 'BadgeComponent',
      kind: 'component',
      selector: '<cdk-badge>',
      route: '/cdk/composants/badge',
      summary: 'Pastille de statut compacte (success, warning, danger, info) avec point optionnel.',
      whenToUse: 'Pour signaler un état, une version ou un compteur non interactif.',
      snippet: `<cdk-badge variant="success" [dot]="true">En ligne</cdk-badge>`,
      keywords: ['badge', 'statut', 'etiquette', 'label', 'compteur', 'pastille', 'status'],
      alternatives: [
        { name: 'ChipsComponent', selector: '<cdk-chips>', route: '/cdk/composants/chips', reason: 'Si l’utilisateur doit sélectionner ou supprimer les étiquettes.' },
      ],
    },
  },
  'res-card': {
    type: 'result',
    id: 'res-card',
    recommendation: {
      id: 'card',
      name: 'CardComponent',
      kind: 'component',
      selector: '<cdk-card>',
      route: '/cdk/composants/card',
      summary: 'Conteneur structuré avec en-tête, corps, pied de carte et élévation liée au thème.',
      whenToUse: 'Pour regrouper un résumé, des KPI ou un mini-formulaire dans une surface délimitée.',
      snippet: `<cdk-card title="Synthèse" subtitle="À jour"><p>Contenu</p></cdk-card>`,
      keywords: ['carte', 'card', 'conteneur', 'surface', 'panel', 'kpi', 'bloc'],
      alternatives: [
        { name: 'ExpansionPanelComponent', selector: '<cdk-expansion-panel>', route: '/cdk/composants/expansion-panel', reason: 'Si le contenu doit être repliable.' },
      ],
    },
  },
  'res-figure': {
    type: 'result',
    id: 'res-figure',
    recommendation: {
      id: 'figure',
      name: 'FigureComponent / FigureCaptionComponent',
      kind: 'component',
      selector: '<cdk-figure> / <cdk-figure-caption>',
      route: '/cdk/composants/figure',
      summary: 'Conteneur sémantique <figure> avec légende <figcaption> optionnelle et source <cite>.',
      whenToUse: 'Pour encadrer une image, un diagramme, un extrait de code ou une citation légendée.',
      snippet: `<cdk-figure src="/assets/schema.svg" alt="Flux" caption="Figure 1 — Flux" />`,
      keywords: ['figure', 'figcaption', 'legende', 'caption', 'image', 'illustration', 'citation', 'cite', 'media'],
      alternatives: [
        { name: 'CardComponent', selector: '<cdk-card>', route: '/cdk/composants/card', reason: 'Pour une surface structurée avec titre, actions de pied de carte et avatar.' },
      ],
    },
  },
  'res-chips': {
    type: 'result',
    id: 'res-chips',
    recommendation: {
      id: 'chips',
      name: 'ChipsComponent / ChipComponent',
      kind: 'component',
      selector: '<cdk-chips> / <cdk-chip>',
      route: '/cdk/composants/chips',
      summary: 'Puces compactes sélectionnables et/ou supprimables avec variantes sémantiques.',
      whenToUse: 'Pour gérer des filtres actifs, mots-clés, catégories ou tags manipulables.',
      snippet: `<cdk-chips><cdk-chip [selectable]="true" [removable]="true">Angular</cdk-chip></cdk-chips>`,
      keywords: ['puces', 'chips', 'chip', 'tags', 'filtres', 'mots-cles'],
      alternatives: [
        { name: 'BadgeComponent', selector: '<cdk-badge>', route: '/cdk/composants/badge', reason: 'Pour un simple indicateur statique.' },
      ],
    },
  },
  'res-divider': {
    type: 'result',
    id: 'res-divider',
    recommendation: {
      id: 'divider',
      name: 'DividerComponent',
      kind: 'component',
      selector: '<cdk-divider>',
      route: '/cdk/composants/divider',
      summary: 'Séparateur sémantique horizontal ou vertical avec marge optionnelle.',
      whenToUse: 'Pour aérer et délimiter visuellement des blocs sans ajouter de carte.',
      snippet: `<cdk-divider orientation="horizontal" [inset]="true" />`,
      keywords: ['separateur', 'divider', 'ligne', 'hr', 'separation'],
    },
  },
  'res-icon': {
    type: 'result',
    id: 'res-icon',
    recommendation: {
      id: 'icon',
      name: 'IconComponent',
      kind: 'component',
      selector: '<cdk-icon>',
      route: '/cdk/composants/icon',
      summary: 'Icône vectorielle basée sur @fortawesome/angular-fontawesome (nom ou définition).',
      whenToUse: 'Pour afficher une icône cohérente avec le thème, optionnellement animée (spin).',
      snippet: `<cdk-icon icon="check" size="md" label="Validé" />`,
      keywords: ['icone', 'icon', 'fontawesome', 'svg', 'symbole', 'spin'],
    },
  },
  'res-progress-bar': {
    type: 'result',
    id: 'res-progress-bar',
    recommendation: {
      id: 'progress-bar',
      name: 'ProgressBarComponent',
      kind: 'component',
      selector: '<cdk-progress-bar>',
      route: '/cdk/composants/progress-bar',
      summary: 'Barre linéaire determinate, indeterminate ou buffer avec 4 teintes.',
      whenToUse: 'Pour matérialiser l’avancement d’un téléversement, export ou chargement de page.',
      snippet: `<cdk-progress-bar mode="determinate" [value]="65" variant="primary" />`,
      keywords: ['barre', 'progression', 'progress', 'chargement', 'loading', 'buffer'],
      alternatives: [
        { name: 'ProgressSpinnerComponent', selector: '<cdk-progress-spinner>', route: '/cdk/composants/progress-spinner', reason: 'Lorsque l’espace est carré ou restreint.' },
      ],
    },
  },
  'res-progress-spinner': {
    type: 'result',
    id: 'res-progress-spinner',
    recommendation: {
      id: 'progress-spinner',
      name: 'ProgressSpinnerComponent',
      kind: 'component',
      selector: '<cdk-progress-spinner>',
      route: '/cdk/composants/progress-spinner',
      summary: 'Indicateur circulaire SVG en modes indeterminate ou determinate (sm, md, lg).',
      whenToUse: 'Pour signaler une attente dans une zone compacte ou une jauge circulaire.',
      snippet: `<cdk-progress-spinner mode="indeterminate" size="md" />`,
      keywords: ['spinner', 'loader', 'chargement', 'circulaire', 'jauge', 'loading'],
      alternatives: [
        { name: 'ProgressBarComponent', selector: '<cdk-progress-bar>', route: '/cdk/composants/progress-bar', reason: 'Pour une progression horizontale ou avec tampon (buffer).' },
      ],
    },
  },
  'res-list': {
    type: 'result',
    id: 'res-list',
    recommendation: {
      id: 'list',
      name: 'ListComponent / ListItemComponent',
      kind: 'component',
      selector: '<cdk-list> / <cdk-list-item>',
      route: '/cdk/composants/list',
      summary: 'Liste verticale dense ou standard avec séparateurs et éléments interactifs.',
      whenToUse: 'Pour afficher une collection simple d’items sans colonnes tabulaires.',
      snippet: `<cdk-list [divided]="true"><cdk-list-item [interactive]="true">Option</cdk-list-item></cdk-list>`,
      keywords: ['liste', 'list', 'elements', 'menu vertical', 'collection'],
      alternatives: [
        { name: 'TableComponent', selector: '<cdk-table>', route: '/cdk/composants/table', reason: 'Si vous avez plusieurs colonnes, du tri ou de la pagination.' },
        { name: 'TreeComponent', selector: '<cdk-tree>', route: '/cdk/composants/tree', reason: 'Si vos données sont imbriquées / hiérarchiques.' },
      ],
    },
  },
  'res-toolbar': {
    type: 'result',
    id: 'res-toolbar',
    recommendation: {
      id: 'toolbar',
      name: 'ToolbarComponent',
      kind: 'component',
      selector: '<cdk-toolbar>',
      route: '/cdk/composants/toolbar',
      summary: 'Barre horizontale 3 zones (start, centre, end) en surface, subtle ou primary, sticky.',
      whenToUse: 'En en-tête d’application, de page ou de panneau d’actions.',
      snippet: `<cdk-toolbar variant="surface"><span cdkToolbarStart>Titre</span></cdk-toolbar>`,
      keywords: ['toolbar', 'barre', 'outils', 'header', 'entete', 'sticky'],
    },
  },
  'res-grid-list': {
    type: 'result',
    id: 'res-grid-list',
    recommendation: {
      id: 'grid-list',
      name: 'GridListComponent / GridTileComponent',
      kind: 'component',
      selector: '<cdk-grid-list> / <cdk-grid-tile>',
      route: '/cdk/composants/grid-list',
      summary: 'Grille CSS configurable (cols, gap, rowHeight) avec fusion colspan/rowspan.',
      whenToUse: 'Pour disposer des tuiles ou indicateurs sur une grille régulière.',
      snippet: `<cdk-grid-list [cols]="3" gap="md"><cdk-grid-tile [colspan]="2">KPI</cdk-grid-tile></cdk-grid-list>`,
      keywords: ['grille', 'grid', 'tuiles', 'colonnes', 'layout', 'mosaique'],
    },
  },
  'res-expansion-panel': {
    type: 'result',
    id: 'res-expansion-panel',
    recommendation: {
      id: 'expansion-panel',
      name: 'ExpansionPanelComponent / AccordionComponent',
      kind: 'component',
      selector: '<cdk-expansion-panel> / <cdk-accordion>',
      route: '/cdk/composants/expansion-panel',
      summary: 'Panneau dépliable seul ou en accordéon (ouverture simple ou multiple).',
      whenToUse: 'Pour masquer des détails secondaires ou des paramètres avancés à la demande.',
      snippet: `<cdk-accordion [multi]="false"><cdk-expansion-panel title="Détails">...</cdk-expansion-panel></cdk-accordion>`,
      keywords: ['accordeon', 'accordion', 'depliable', 'expansion', 'collapse', 'faq'],
      alternatives: [
        { name: 'TabsComponent', selector: '<cdk-tabs>', route: '/cdk/composants/tabs', reason: 'Pour basculer entre vues de même importance au même emplacement.' },
      ],
    },
  },
  'res-tabs': {
    type: 'result',
    id: 'res-tabs',
    recommendation: {
      id: 'tabs',
      name: 'TabsComponent / TabComponent',
      kind: 'component',
      selector: '<cdk-tabs> / <cdk-tab>',
      route: '/cdk/composants/tabs',
      summary: 'Navigation par onglets avec clavier, badges et onglets désactivables.',
      whenToUse: 'Pour organiser plusieurs vues parallèles sans recharger la page.',
      snippet: `<cdk-tabs [(selectedIndex)]="tab"><cdk-tab label="Aperçu">...</cdk-tab></cdk-tabs>`,
      keywords: ['onglets', 'tabs', 'navigation', 'vues', 'tabpanel'],
      alternatives: [
        { name: 'StepperComponent', selector: '<cdk-stepper>', route: '/cdk/composants/stepper', reason: 'Si les sections doivent être complétées dans l’ordre.' },
        { name: 'ExpansionPanelComponent', selector: '<cdk-expansion-panel>', route: '/cdk/composants/expansion-panel', reason: 'Si l’utilisateur doit pouvoir en voir plusieurs en même temps.' },
      ],
    },
  },
  'res-stepper': {
    type: 'result',
    id: 'res-stepper',
    recommendation: {
      id: 'stepper',
      name: 'StepperComponent / StepComponent',
      kind: 'component',
      selector: '<cdk-stepper> / <cdk-step>',
      route: '/cdk/composants/stepper',
      summary: 'Parcours guidé horizontal ou vertical avec mode linéaire optionnel.',
      whenToUse: 'Pour découper un workflow complexe (onboarding, création, paiement) en étapes.',
      snippet: `<cdk-stepper [linear]="true"><cdk-step label="Compte">...</cdk-step></cdk-stepper>`,
      keywords: ['stepper', 'etapes', 'assistant', 'wizard', 'parcours', 'linear'],
    },
  },
  'res-form-field': {
    type: 'result',
    id: 'res-form-field',
    recommendation: {
      id: 'form-field',
      name: 'FormFieldComponent',
      kind: 'component',
      selector: '<cdk-form-field>',
      route: '/formulaires/champ/form-field',
      summary: 'Enveloppe partagée gérant label, requis, préfixe/suffixe, hint et erreur.',
      whenToUse: 'Pour habiller un champ natif ou bâtir un nouveau contrôle homogène avec le CDK.',
      snippet: `<cdk-form-field label="Domaine" hint="Public" htmlFor="dom"><input id="dom" /></cdk-form-field>`,
      keywords: ['form-field', 'champ', 'label', 'prefixe', 'suffixe', 'erreur', 'hint'],
    },
  },
  'res-input': {
    type: 'result',
    id: 'res-input',
    recommendation: {
      id: 'input',
      name: 'InputComponent',
      kind: 'component',
      selector: '<cdk-input>',
      route: '/formulaires/texte/input',
      summary: 'Champ de saisie Signal Forms (texte, email, password, tel, url, search, number) avec masque et clearable.',
      whenToUse: 'Pour toute saisie texte simple intégrée à [formField] et Validators.',
      snippet: `<cdk-input label="E-mail" type="email" [formField]="form.email" [clearable]="true" />`,
      keywords: ['input', 'saisie', 'texte', 'email', 'password', 'tel', 'url', 'masque', 'formulaire', 'champ'],
      alternatives: [
        { name: 'AutocompleteComponent', selector: '<cdk-autocomplete>', route: '/formulaires/texte/autocomplete', reason: 'Pour proposer des suggestions filtrées pendant la frappe.' },
        { name: 'TextareaComponent', selector: '<cdk-textarea>', route: '/formulaires/texte/textarea', reason: 'Pour une saisie multiligne avec hauteur automatique.' },
      ],
    },
  },
  'res-textarea': {
    type: 'result',
    id: 'res-textarea',
    recommendation: {
      id: 'textarea',
      name: 'TextareaComponent',
      kind: 'component',
      selector: '<cdk-textarea>',
      route: '/formulaires/texte/textarea',
      summary: 'Zone de texte multiligne avec autoResize et compteur de caractères.',
      whenToUse: 'Pour les descriptions, commentaires ou notes longues.',
      snippet: `<cdk-textarea label="Notes" [autoResize]="true" [showCounter]="true" [formField]="form.notes" />`,
      keywords: ['textarea', 'multiligne', 'texte', 'commentaire', 'description', 'autoresize', 'compteur'],
    },
  },
  'res-number-input': {
    type: 'result',
    id: 'res-number-input',
    recommendation: {
      id: 'number-input',
      name: 'NumberInputComponent',
      kind: 'component',
      selector: '<cdk-number-input>',
      route: '/formulaires/numerique/number-input',
      summary: 'Champ numérique typé number avec steppers − / +, unité et bornage automatique.',
      whenToUse: 'Pour saisir précisément un entier ou décimal (quantité, montant, durée).',
      snippet: `<cdk-number-input label="Quantité" [step]="1" unit="unités" [formField]="form.quantity" />`,
      keywords: ['number', 'nombre', 'numerique', 'quantite', 'stepper', 'unite', 'decimal'],
    },
  },
  'res-file-input': {
    type: 'result',
    id: 'res-file-input',
    recommendation: {
      id: 'file-input',
      name: 'FileInputComponent',
      kind: 'component',
      selector: '<cdk-file-input>',
      route: '/formulaires/specialises/file-input',
      summary: 'Zone glisser-déposer et import de fichiers avec contrôle taille/quota.',
      whenToUse: 'Pour téléverser une ou plusieurs pièces jointes.',
      snippet: `<cdk-file-input label="Pièces jointes" [multiple]="true" accept=".pdf,.png" [formField]="form.files" />`,
      keywords: ['file', 'fichier', 'upload', 'import', 'dropzone', 'drag', 'piece jointe'],
    },
  },
  'res-color-picker': {
    type: 'result',
    id: 'res-color-picker',
    recommendation: {
      id: 'color-picker',
      name: 'ColorPickerComponent',
      kind: 'component',
      selector: '<cdk-color-picker>',
      route: '/formulaires/specialises/color-picker',
      summary: 'Sélecteur hexadécimal (#rrggbb) avec palette prédéfinie et input color natif.',
      whenToUse: 'Pour personnaliser une couleur de thème, étiquette ou graphique.',
      snippet: `<cdk-color-picker label="Accent" [formField]="form.accentColor" />`,
      keywords: ['color', 'couleur', 'hex', 'palette', 'picker', 'theme'],
    },
  },
  'res-chip-input': {
    type: 'result',
    id: 'res-chip-input',
    recommendation: {
      id: 'chip-input',
      name: 'ChipInputComponent',
      kind: 'component',
      selector: '<cdk-chip-input>',
      route: '/formulaires/texte/chip-input',
      summary: 'Saisie libre de tags / mots-clés avec suggestions filtrées sans diacritiques.',
      whenToUse: 'Pour laisser l’utilisateur saisir une liste ouverte d’étiquettes.',
      snippet: `<cdk-chip-input label="Tags" [suggestions]="suggestions" [formField]="form.tags" />`,
      keywords: ['chip', 'tag', 'tags', 'puces', 'mots-cles', 'keywords', 'saisie'],
    },
  },
  'res-otp-input': {
    type: 'result',
    id: 'res-otp-input',
    recommendation: {
      id: 'otp-input',
      name: 'OtpInputComponent',
      kind: 'component',
      selector: '<cdk-otp-input>',
      route: '/formulaires/texte/otp-input',
      summary: 'Saisie segmentée de code OTP / PIN avec auto-focus et support du collage.',
      whenToUse: 'Pour les codes de vérification 2FA, SMS ou PIN.',
      snippet: `<cdk-otp-input label="Code" [length]="6" mode="numeric" [formField]="form.code" />`,
      keywords: ['otp', 'pin', 'code', 'verification', '2fa', 'token', 'securite'],
    },
  },
  'res-checkbox': {
    type: 'result',
    id: 'res-checkbox',
    recommendation: {
      id: 'checkbox',
      name: 'CheckboxComponent',
      kind: 'component',
      selector: '<cdk-checkbox>',
      route: '/formulaires/selection/checkbox',
      summary: 'Case à cocher booléenne supportant l’état indéterminé et la position du libellé.',
      whenToUse: 'Pour les consentements, choix multiples indépendants ou sélections partielles.',
      snippet: `<cdk-checkbox label="J'accepte les conditions" [formField]="form.accept" />`,
      keywords: ['checkbox', 'case', 'cocher', 'booleen', 'indeterminate', 'consentement'],
      alternatives: [
        { name: 'SlideToggleComponent', selector: '<cdk-slide-toggle>', route: '/formulaires/selection/slide-toggle', reason: 'Pour un réglage ON/OFF à effet immédiat.' },
      ],
    },
  },
  'res-slide-toggle': {
    type: 'result',
    id: 'res-slide-toggle',
    recommendation: {
      id: 'slide-toggle',
      name: 'SlideToggleComponent',
      kind: 'component',
      selector: '<cdk-slide-toggle>',
      route: '/formulaires/selection/slide-toggle',
      summary: 'Interrupteur booléen à glissière (role="switch") compatible Signal Forms.',
      whenToUse: 'Pour activer ou désactiver immédiatement une option ou un mode.',
      snippet: `<cdk-slide-toggle label="Mode maintenance" [(value)]="maintenance" />`,
      keywords: ['toggle', 'switch', 'interrupteur', 'booleen', 'on/off', 'parametre'],
      alternatives: [
        { name: 'CheckboxComponent', selector: '<cdk-checkbox>', route: '/formulaires/selection/checkbox', reason: 'Pour une case soumise dans un formulaire ou nécessitant l’état indéterminé.' },
      ],
    },
  },
  'res-radio': {
    type: 'result',
    id: 'res-radio',
    recommendation: {
      id: 'radio',
      name: 'RadioComponent',
      kind: 'component',
      selector: '<cdk-radio>',
      route: '/formulaires/selection/radio',
      summary: 'Groupe de boutons radio à sélection unique, vertical ou horizontal.',
      whenToUse: 'Quand l’utilisateur doit voir toutes les options (2 à 5) avant de choisir.',
      snippet: `<cdk-radio label="Environnement" [options]="envs" [(value)]="env" />`,
      keywords: ['radio', 'choix', 'unique', 'options', 'groupe'],
      alternatives: [
        { name: 'SelectComponent', selector: '<cdk-select>', route: '/formulaires/selection/select', reason: 'Au-delà de 5 options ou pour gagner de la place.' },
        { name: 'ButtonToggleComponent', selector: '<cdk-button-toggle>', route: '/formulaires/selection/button-toggle', reason: 'Pour des libellés très courts présentés en ligne.' },
      ],
    },
  },
  'res-button-toggle': {
    type: 'result',
    id: 'res-button-toggle',
    recommendation: {
      id: 'button-toggle',
      name: 'ButtonToggleComponent',
      kind: 'component',
      selector: '<cdk-button-toggle>',
      route: '/formulaires/selection/button-toggle',
      summary: 'Contrôle segmenté pour choisir rapidement parmi 2 à 4 options exclusives.',
      whenToUse: 'Pour basculer entre modes de vue, unités, densités ou filtres courts.',
      snippet: `<cdk-button-toggle label="Densité" [options]="options" [(value)]="mode" />`,
      keywords: ['button-toggle', 'segmente', 'bascule', 'mode', 'choix'],
      alternatives: [
        { name: 'RadioComponent', selector: '<cdk-radio>', route: '/formulaires/selection/radio', reason: 'Si les libellés sont longs ou accompagnés de descriptions.' },
      ],
    },
  },
  'res-slider': {
    type: 'result',
    id: 'res-slider',
    recommendation: {
      id: 'slider',
      name: 'SliderComponent',
      kind: 'component',
      selector: '<cdk-slider>',
      route: '/formulaires/numerique/slider',
      summary: 'Curseur numérique borné (min/max/step) avec unité et affichage de la valeur.',
      whenToUse: 'Pour ajuster visuellement un seuil, pourcentage ou grandeur numérique bornée.',
      snippet: `<cdk-slider label="Seuil CPU" unit="%" [fallbackMin]="0" [fallbackMax]="100" [(value)]="cpu" />`,
      keywords: ['slider', 'curseur', 'range', 'nombre', 'seuil', 'pourcentage'],
    },
  },
  'res-select': {
    type: 'result',
    id: 'res-select',
    recommendation: {
      id: 'select',
      name: 'SelectComponent',
      kind: 'component',
      selector: '<cdk-select>',
      route: '/formulaires/selection/select',
      summary: 'Liste déroulante accessible (simple ou [multiple]="true") avec recherche sans diacritiques.',
      whenToUse: 'Pour choisir une ou plusieurs options parmi une liste moyenne à longue.',
      snippet: `<cdk-select label="Région" [options]="regions" [searchable]="true" [(value)]="region" />`,
      keywords: ['select', 'dropdown', 'liste', 'deroulante', 'multi-select', 'multiple', 'choix', 'checkbox', 'puces', 'option'],
      alternatives: [
        { name: 'AutocompleteComponent', selector: '<cdk-autocomplete>', route: '/formulaires/texte/autocomplete', reason: 'Pour permettre la recherche par frappe dans une longue liste.' },
        { name: 'RadioComponent', selector: '<cdk-radio>', route: '/formulaires/selection/radio', reason: 'Si toutes les options doivent rester visibles.' },
      ],
    },
  },
  'res-autocomplete': {
    type: 'result',
    id: 'res-autocomplete',
    recommendation: {
      id: 'autocomplete',
      name: 'AutocompleteComponent',
      kind: 'component',
      selector: '<cdk-autocomplete>',
      route: '/formulaires/texte/autocomplete',
      summary: 'Champ de saisie avec filtrage instantané des suggestions en overlay.',
      whenToUse: 'Lorsque la liste d’options est longue (pays, utilisateurs, villes) et filtrable au clavier.',
      snippet: `<cdk-autocomplete label="Pays" [options]="countries" [(value)]="country" />`,
      keywords: ['autocomplete', 'autocompletion', 'recherche', 'suggestions', 'filtre', 'combobox'],
      alternatives: [
        { name: 'SelectComponent', selector: '<cdk-select>', route: '/formulaires/selection/select', reason: 'Si la liste est courte et ne nécessite pas de saisie libre.' },
      ],
    },
  },
  'res-datepicker': {
    type: 'result',
    id: 'res-datepicker',
    recommendation: {
      id: 'datepicker',
      name: 'DatepickerComponent',
      kind: 'component',
      selector: '<cdk-datepicker>',
      route: '/formulaires/date-et-heure/datepicker',
      summary: 'Sélecteur de date unifié : date simple ou plage (mode="range").',
      whenToUse: 'Pour saisir ou choisir une date ou une période bornée par minDate/maxDate.',
      snippet: `<cdk-datepicker label="Livraison" mode="date" minDate="2026-01-01" [(value)]="date" />`,
      keywords: ['datepicker', 'date', 'range', 'plage', 'periode', 'calendrier', 'iso', 'jour', 'mois'],
      alternatives: [
        { name: 'DatetimePickerComponent', selector: '<cdk-datetime-picker>', route: '/formulaires/date-et-heure/datetime-picker', reason: 'Pour saisir simultanément une date et une heure.' },
        { name: 'TimepickerComponent', selector: '<cdk-timepicker>', route: '/formulaires/date-et-heure/timepicker', reason: 'Pour choisir uniquement un horaire (HH:mm).' },
      ],
    },
  },
  'res-datetime-picker': {
    type: 'result',
    id: 'res-datetime-picker',
    recommendation: {
      id: 'datetime-picker',
      name: 'DatetimePickerComponent',
      kind: 'component',
      selector: '<cdk-datetime-picker>',
      route: '/formulaires/date-et-heure/datetime-picker',
      summary: 'Sélecteur combiné date et heure (YYYY-MM-DDTHH:mm ou avec secondes).',
      whenToUse: 'Pour planifier une échéance précise avec date et heure saisies ensemble.',
      snippet: `<cdk-datetime-picker label="Mise en ligne" [stepMinutes]="30" [(value)]="releaseAt" />`,
      keywords: ['datetime', 'date', 'heure', 'horodatage', 'timestamp', 'secondes', 'calendrier'],
    },
  },
  'res-duration-input': {
    type: 'result',
    id: 'res-duration-input',
    recommendation: {
      id: 'duration-input',
      name: 'DurationInputComponent',
      kind: 'component',
      selector: '<cdk-duration-input>',
      route: '/formulaires/date-et-heure/duration-input',
      summary: 'Durée segmentée (j / h / min / s) avec bornes maxUnit / minUnit et export ISO 8601.',
      whenToUse: 'Pour saisir une durée en secondes avec uniquement les segments utiles.',
      snippet: `<cdk-duration-input label="Durée" maxUnit="h" minUnit="m" [(value)]="seconds" />`,
      keywords: ['duree', 'duration', 'temps', 'secondes', 'minutes', 'heures', 'jours', 'iso', 'pt'],
    },
  },
  'res-timepicker': {
    type: 'result',
    id: 'res-timepicker',
    recommendation: {
      id: 'timepicker',
      name: 'TimepickerComponent',
      kind: 'component',
      selector: '<cdk-timepicker>',
      route: '/formulaires/date-et-heure/timepicker',
      summary: 'Sélecteur d’heure (HH:mm) avec créneaux générés selon stepMinutes.',
      whenToUse: 'Pour sélectionner un créneau horaire régulier (5, 15, 30, 60 min).',
      snippet: `<cdk-timepicker label="Début" [stepMinutes]="15" [(value)]="time" />`,
      keywords: ['timepicker', 'heure', 'horaire', 'creneau', 'time', 'minutes'],
      alternatives: [
        { name: 'DatepickerComponent', selector: '<cdk-datepicker>', route: '/formulaires/date-et-heure/datepicker', reason: 'Pour choisir une date calendaire.' },
      ],
    },
  },
  'res-menu': {
    type: 'result',
    id: 'res-menu',
    recommendation: {
      id: 'menu',
      name: 'MenuComponent',
      kind: 'component',
      selector: '<cdk-menu>',
      route: '/cdk/composants/menu',
      summary: 'Menu contextuel d’actions (items, séparateurs, danger, disabled) couplé à [cdkMenuTriggerFor].',
      whenToUse: 'Pour regrouper des actions secondaires derrière un bouton « Actions » ou « ⋯ ».',
      snippet: `<cdk-button [cdkMenuTriggerFor]="tpl">Actions</cdk-button>\n<ng-template #tpl><cdk-menu [items]="items" (itemSelected)="run($event)" /></ng-template>`,
      keywords: ['menu', 'contextuel', 'actions', 'dropdown', 'trigger'],
    },
  },
  'res-menu-trigger': {
    type: 'result',
    id: 'res-menu-trigger',
    recommendation: {
      id: 'menu-trigger',
      name: 'MenuTriggerDirective',
      kind: 'directive',
      selector: '[cdkMenuTriggerFor]',
      route: '/cdk/composants/menu',
      summary: 'Directive déclenchant l’ouverture d’un <ng-template> de menu dans un overlay CDK.',
      whenToUse: 'Pour attacher un menu contextuel à n’importe quel bouton, icône ou ligne.',
      snippet: `<cdk-button [cdkMenuTriggerFor]="actionsTpl">Options</cdk-button>`,
      keywords: ['directive', 'menu', 'trigger', 'cdkMenuTriggerFor', 'ouvrir'],
    },
  },
  'res-sidenav': {
    type: 'result',
    id: 'res-sidenav',
    recommendation: {
      id: 'sidenav',
      name: 'SidenavComponent',
      kind: 'component',
      selector: '<cdk-sidenav>',
      route: '/cdk/composants/sidenav',
      summary: 'Panneau latéral rétractable en mode side ou over, ancré à start ou end.',
      whenToUse: 'Pour héberger une navigation principale, un sommaire ou un panneau de filtres.',
      snippet: `<cdk-sidenav mode="over" [(opened)]="open"><nav cdkSidenavDrawer>...</nav><main>...</main></cdk-sidenav>`,
      keywords: ['sidenav', 'drawer', 'tiroir', 'lateral', 'navigation', 'sidebar'],
    },
  },
  'res-modal': {
    type: 'result',
    id: 'res-modal',
    recommendation: {
      id: 'modal',
      name: 'ModalComponent',
      kind: 'component',
      selector: '<cdk-modal>',
      route: '/cdk/composants/modal',
      summary: 'Fenêtre de dialogue accessible (sm, md, lg) avec piège de focus clavier (cdkTrapFocus).',
      whenToUse: 'Pour une confirmation critique ou une édition courte nécessitant l’attention complète.',
      snippet: `<cdk-modal title="Confirmer" size="md" (closed)="ref.close()">...</cdk-modal>`,
      keywords: ['modal', 'modale', 'dialog', 'dialogue', 'popup', 'confirmation', 'overlay'],
      alternatives: [
        { name: 'BottomSheetComponent', selector: '<cdk-bottom-sheet>', route: '/cdk/composants/bottom-sheet', reason: 'Pour une feuille d’actions ancrée en bas d’écran.' },
        { name: 'OverlayService', selector: 'OverlayService', route: '/cdk/services/overlay', reason: 'Service pour ouvrir et contrôler la modale par code.' },
      ],
    },
  },
  'res-bottom-sheet': {
    type: 'result',
    id: 'res-bottom-sheet',
    recommendation: {
      id: 'bottom-sheet',
      name: 'BottomSheetComponent / BottomSheetService',
      kind: 'component',
      selector: '<cdk-bottom-sheet>',
      route: '/cdk/composants/bottom-sheet',
      summary: 'Panneau inférieur glissant ouvert via BottomSheetService (disableClose, Escape).',
      whenToUse: 'Pour afficher des actions rapides ou des options contextuelles sur mobile ou bureau.',
      snippet: `this.sheets.openTemplate(sheetTpl, this.vcr, { disableClose: false });`,
      keywords: ['bottom-sheet', 'panneau', 'inferieur', 'mobile', 'sheet', 'overlay'],
      alternatives: [
        { name: 'ModalComponent', selector: '<cdk-modal>', route: '/cdk/composants/modal', reason: 'Pour une boîte de dialogue centrée classique.' },
      ],
    },
  },
  'res-snackbar': {
    type: 'result',
    id: 'res-snackbar',
    recommendation: {
      id: 'snackbar',
      name: 'SnackbarComponent / SnackbarService',
      kind: 'component',
      selector: '<cdk-snackbar>',
      route: '/cdk/composants/snackbar',
      summary: 'Notification temporaire en file FIFO avec variantes, action et durée réglable.',
      whenToUse: 'Pour confirmer brièvement une action (sauvegarde, suppression, erreur réseau) sans bloquer.',
      snippet: `this.snackbar.open('Enregistré', 'Annuler', { variant: 'success', duration: 3500 });`,
      keywords: ['snackbar', 'toast', 'notification', 'alerte', 'feedback', 'temporaire'],
    },
  },
  'res-tooltip': {
    type: 'result',
    id: 'res-tooltip',
    recommendation: {
      id: 'tooltip',
      name: 'TooltipDirective',
      kind: 'directive',
      selector: '[cdkTooltip]',
      route: '/cdk/composants/tooltip',
      summary: 'Infobulle accessible déclenchée au survol et au focus (top, bottom, left, right).',
      whenToUse: 'Pour apporter un complément court sur une icône, un bouton ou un terme technique.',
      snippet: `<cdk-button cdkTooltip="Enregistrer" cdkTooltipPosition="top">OK</cdk-button>`,
      keywords: ['tooltip', 'infobulle', 'survol', 'hover', 'directive', 'aide'],
    },
  },
  'res-overlay-service': {
    type: 'result',
    id: 'res-overlay-service',
    recommendation: {
      id: 'overlay-service',
      name: 'OverlayService',
      kind: 'service',
      selector: 'OverlayService',
      route: '/cdk/services/overlay',
      summary: 'Service singleton orchestrant @angular/cdk/overlay, backdrop, Escape, focus et closeAll().',
      whenToUse: 'Pour ouvrir dynamiquement un composant ou ng-template dans un overlay global.',
      snippet: `const ref = this.overlay.openTemplate(tpl, this.vcr, { size: 'md', restoreFocus: true });`,
      keywords: ['service', 'overlay', 'dialog', 'modal', 'portal', 'backdrop', 'closeAll'],
      alternatives: [
        { name: 'BottomSheetService', selector: 'BottomSheetService', route: '/cdk/composants/bottom-sheet', reason: 'Pour ouvrir un panneau ancré en bas.' },
        { name: 'SnackbarService', selector: 'SnackbarService', route: '/cdk/composants/snackbar', reason: 'Pour une notification temporaire en file FIFO.' },
      ],
    },
  },
  'res-table': {
    type: 'result',
    id: 'res-table',
    recommendation: {
      id: 'table',
      name: 'TableComponent',
      kind: 'component',
      selector: '<cdk-table>',
      route: '/cdk/composants/table',
      summary: 'Tableau de données complet avec tri, pagination, mode dense, emptyText et rowClicked.',
      whenToUse: 'Pour afficher et manipuler des jeux de données structurés en colonnes.',
      snippet: `<cdk-table [columns]="columns" [rows]="rows" [paginated]="true" [pageSize]="10" />`,
      keywords: ['table', 'tableau', 'donnees', 'grille', 'tri', 'pagination', 'colonnes'],
      alternatives: [
        { name: 'ListComponent', selector: '<cdk-list>', route: '/cdk/composants/list', reason: 'Si vos éléments n’ont pas besoin de colonnes alignées.' },
        { name: 'TreeComponent', selector: '<cdk-tree>', route: '/cdk/composants/tree', reason: 'Si les données sont hiérarchiques.' },
      ],
    },
  },
  'res-tree': {
    type: 'result',
    id: 'res-tree',
    recommendation: {
      id: 'tree',
      name: 'TreeComponent',
      kind: 'component',
      selector: '<cdk-tree>',
      route: '/cdk/composants/tree',
      summary: 'Arborescence hiérarchique dépliable avec sélection et expandAll() / collapseAll().',
      whenToUse: 'Pour naviguer dans des dossiers, taxonomies ou structures parent/enfant.',
      snippet: `<cdk-tree [nodes]="nodes" (nodeSelected)="onSelect($event)" />`,
      keywords: ['tree', 'arbre', 'arborescence', 'hierarchie', 'dossiers', 'noeuds'],
    },
  },
  'res-paginator': {
    type: 'result',
    id: 'res-paginator',
    recommendation: {
      id: 'paginator',
      name: 'PaginatorComponent',
      kind: 'component',
      selector: '<cdk-paginator>',
      route: '/cdk/composants/paginator',
      summary: 'Barre de pagination autonome exposant pageIndex, pageSize et PageEvent.',
      whenToUse: 'Pour paginer une liste personnalisée ou une grille de cartes en dehors de cdk-table.',
      snippet: `<cdk-paginator [length]="total" [pageSize]="10" (pageChanged)="onPage($event)" />`,
      keywords: ['paginator', 'pagination', 'pages', 'navigation', 'collection'],
    },
  },
  'res-sort-header': {
    type: 'result',
    id: 'res-sort-header',
    recommendation: {
      id: 'sort-header',
      name: 'SortHeaderComponent',
      kind: 'component',
      selector: '<cdk-sort-header>',
      route: '/cdk/composants/sort-header',
      summary: 'En-tête de colonne triable (asc / desc / none) émettant SortState.',
      whenToUse: 'Pour ajouter le tri sur un tableau HTML sur-mesure.',
      snippet: `<cdk-sort-header column="name" [active]="col" [direction]="dir" (sortChanged)="sort($event)">Nom</cdk-sort-header>`,
      keywords: ['sort', 'tri', 'colonne', 'entete', 'asc', 'desc'],
    },
  },
  'res-ripple': {
    type: 'result',
    id: 'res-ripple',
    recommendation: {
      id: 'ripple',
      name: 'RippleDirective',
      kind: 'directive',
      selector: '[cdkRipple]',
      route: '/cdk/directives/ripple',
      summary: 'Directive d’onde tactile déclenchée au clic (point de clic ou centrée).',
      whenToUse: 'Pour ajouter un retour visuel discret sur une surface interactive ou un bouton custom.',
      snippet: `<div cdkRipple [cdkRippleCentered]="false">Zone cliquable</div>`,
      keywords: ['ripple', 'onde', 'directive', 'clic', 'feedback', 'animation'],
    },
  },
  'res-safe-html': {
    type: 'result',
    id: 'res-safe-html',
    recommendation: {
      id: 'safe-html',
      name: 'SafeHtmlPipe',
      kind: 'pipe',
      selector: '| cdkSafeHtml',
      route: '/cdk/pipes/safe-html',
      summary: 'Pipe pur d’assainissement HTML via DomSanitizer (protection XSS par défaut).',
      whenToUse: 'Pour afficher un fragment HTML riche dans [innerHTML] en bloquant les scripts.',
      snippet: `<div [innerHTML]="richContent | cdkSafeHtml"></div>`,
      keywords: ['pipe', 'html', 'xss', 'sanitizer', 'innerHTML', 'securite'],
    },
  },
  'res-angular-pipes': {
    type: 'result',
    id: 'res-angular-pipes',
    recommendation: {
      id: 'angular-pipes',
      name: 'Pipes Angular réexportés',
      kind: 'pipe',
      selector: '| date, | currency, | async…',
      route: '/cdk/pipes/angular-pipes',
      summary: 'Les 13 pipes standards d’@angular/common centralisés dans @cdk/core (règle use-cdk-pipes).',
      whenToUse: 'Dès que vous formatez une date, devise, nombre, texte, objet, slice ou flux async.',
      snippet: `import { AsyncPipe, CurrencyPipe, DatePipe } from '@cdk/core';`,
      keywords: ['pipe', 'date', 'currency', 'number', 'percent', 'async', 'json', 'keyvalue', 'slice', 'i18nPlural', 'i18nSelect', 'uppercase', 'lowercase', 'titlecase'],
    },
  },
  'res-validators': {
    type: 'result',
    id: 'res-validators',
    recommendation: {
      id: 'validators',
      name: 'Validators',
      kind: 'form',
      selector: 'Validators.*',
      route: '/api/classes/core/Validators',
      summary: 'Point d’entrée unique réexposant les 14 validateurs de @angular/forms/signals.',
      whenToUse: 'Pour valider un schéma Signal Forms sans importer directement les validateurs bruts.',
      snippet: `Validators.required(schema.email);\nValidators.email(schema.email);`,
      keywords: ['validators', 'validation', 'required', 'email', 'minLength', 'maxLength', 'pattern', 'formulaire'],
    },
  },
  'res-abstract-control': {
    type: 'result',
    id: 'res-abstract-control',
    recommendation: {
      id: 'abstract-control',
      name: 'AbstractControl & sous-classes',
      kind: 'form',
      selector: 'AbstractControl<T>',
      route: '/api/classes/core/AbstractControl',
      summary: 'Socle commun FormValueControl (AbstractText/Boolean/Selection/NumericControl).',
      whenToUse: 'Pour créer un nouveau composant de saisie compatible [formField] avec accessibilité et erreurs.',
      snippet: `export class MyInputComponent extends AbstractTextControl { ... }`,
      keywords: ['abstract', 'control', 'formulaire', 'custom', 'formField', 'signal forms'],
      alternatives: [
        { name: 'FormFieldComponent', selector: '<cdk-form-field>', route: '/formulaires/champ/form-field', reason: 'Enveloppe visuelle à réutiliser dans le template.' },
        { name: 'Architecture', selector: 'Documentation', route: '/architecture', reason: 'Schéma UML de la hiérarchie AbstractControl.' },
      ],
    },
  },
};

export const ALL_RECOMMENDATIONS: readonly DecisionRecommendation[] = Object.values(DECISION_TREE)
  .filter((node: DecisionNode): node is DecisionResultNode => node.type === 'result')
  .map((node: DecisionResultNode): DecisionRecommendation => node.recommendation);
