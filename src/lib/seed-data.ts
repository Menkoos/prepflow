import type { ExamSubject } from "@/types";

export const SEED_SUBJECTS: Omit<ExamSubject, "id" | "createdAt">[] = [
  // BAC Maths - 5 années
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2024,
    subject: "Analyse",
    topics: ["Suites numériques", "Limites de suites", "Raisonnement par récurrence"],
    difficulty: "moyen",
    source: "Sujet officiel BAC 2024",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2024,
    subject: "Probabilités",
    topics: ["Loi binomiale", "Variables aléatoires", "Espérance et variance"],
    difficulty: "moyen",
    source: "Sujet officiel BAC 2024",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2023,
    subject: "Calcul intégral",
    topics: ["Intégrales", "Primitives", "Aire sous courbe"],
    difficulty: "difficile",
    source: "Sujet officiel BAC 2023",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2023,
    subject: "Géométrie dans l'espace",
    topics: ["Vecteurs 3D", "Plans et droites", "Produit scalaire"],
    difficulty: "moyen",
    source: "Sujet officiel BAC 2023",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2022,
    subject: "Analyse",
    topics: ["Fonctions dérivées", "Étude de fonction", "Extremums"],
    difficulty: "moyen",
    source: "Sujet officiel BAC 2022",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2022,
    subject: "Probabilités",
    topics: ["Conditionnelle", "Indépendance", "Loi normale"],
    difficulty: "difficile",
    source: "Sujet officiel BAC 2022",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2021,
    subject: "Algèbre",
    topics: ["Nombres complexes", "Trigonométrie", "Équations du second degré"],
    difficulty: "difficile",
    source: "Sujet officiel BAC 2021",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2021,
    subject: "Analyse",
    topics: ["Suites géométriques", "Suites arithmétiques", "Convergence"],
    difficulty: "moyen",
    source: "Sujet officiel BAC 2021",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2020,
    subject: "Logarithme",
    topics: ["Logarithme népérien", "Fonctions exponentielles", "Équations logarithmiques"],
    difficulty: "moyen",
    source: "Sujet officiel BAC 2020",
    addedByAI: false,
  },
  // BAC Physique-Chimie
  {
    examType: "BAC Terminale - Physique-Chimie",
    year: 2024,
    subject: "Mécanique",
    topics: ["Lois de Newton", "Énergie cinétique", "Chute libre"],
    difficulty: "moyen",
    source: "Sujet officiel BAC 2024",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Physique-Chimie",
    year: 2024,
    subject: "Électricité",
    topics: ["Circuits RC", "Condensateur", "Charge/Décharge"],
    difficulty: "difficile",
    source: "Sujet officiel BAC 2024",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Physique-Chimie",
    year: 2023,
    subject: "Chimie organique",
    topics: ["Estérification", "Saponification", "Acides carboxyliques"],
    difficulty: "moyen",
    source: "Sujet officiel BAC 2023",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Physique-Chimie",
    year: 2023,
    subject: "Optique",
    topics: ["Diffraction", "Interférences", "Double fente"],
    difficulty: "difficile",
    source: "Sujet officiel BAC 2023",
    addedByAI: false,
  },
  {
    examType: "BAC Terminale - Physique-Chimie",
    year: 2022,
    subject: "Mécanique",
    topics: ["Oscillateur harmonique", "Pendule", "Équation différentielle"],
    difficulty: "difficile",
    source: "Sujet officiel BAC 2022",
    addedByAI: false,
  },
  // Sciences Po
  {
    examType: "Sciences Po - Culture Générale",
    year: 2024,
    subject: "Philosophie politique",
    topics: ["Démocratie", "Liberté et égalité", "État de droit"],
    difficulty: "difficile",
    source: "Concours Sciences Po 2024",
    addedByAI: false,
  },
  {
    examType: "Sciences Po - Culture Générale",
    year: 2023,
    subject: "Économie mondiale",
    topics: ["Mondialisation", "Inégalités", "Transition énergétique"],
    difficulty: "difficile",
    source: "Concours Sciences Po 2023",
    addedByAI: false,
  },
  {
    examType: "Sciences Po - Culture Générale",
    year: 2022,
    subject: "Relations internationales",
    topics: ["Géopolitique", "Conflits", "ONU et multilatéralisme"],
    difficulty: "difficile",
    source: "Concours Sciences Po 2022",
    addedByAI: false,
  },
  // Concours Fonction Publique
  {
    examType: "Concours Fonction Publique - Cat. A",
    year: 2024,
    subject: "Droit public",
    topics: ["Service public", "Actes administratifs", "Contentieux administratif"],
    difficulty: "difficile",
    source: "Concours FP Cat. A 2024",
    addedByAI: false,
  },
  {
    examType: "Concours Fonction Publique - Cat. A",
    year: 2023,
    subject: "Questions contemporaines",
    topics: ["Transition écologique", "Numérique", "Cohésion sociale"],
    difficulty: "moyen",
    source: "Concours FP Cat. A 2023",
    addedByAI: false,
  },
  // PASS Médecine
  {
    examType: "PASS - Médecine",
    year: 2024,
    subject: "Biologie cellulaire",
    topics: ["Cycle cellulaire", "Mitose", "Apoptose"],
    difficulty: "difficile",
    source: "PASS 2024",
    addedByAI: false,
  },
  {
    examType: "PASS - Médecine",
    year: 2024,
    subject: "Biochimie",
    topics: ["Enzymologie", "Métabolisme glucidique", "Cycle de Krebs"],
    difficulty: "difficile",
    source: "PASS 2024",
    addedByAI: false,
  },

  // ============================================================
  // SUJETS DÉTAILLÉS (avec énoncé + corrigé)
  // Affichés dans /sujets avec une page détail
  // ============================================================
  {
    examType: "BAC Terminale - Mathématiques",
    year: 2023,
    subject: "Analyse — Suites",
    topics: ["Suites numériques", "Récurrence", "Limites"],
    difficulty: "moyen",
    source: "BAC général · Spécialité Maths · Métropole · Juin 2023",
    addedByAI: false,
    statement: `On considère la suite (uₙ) définie par u₀ = 1 et, pour tout entier naturel n :
    uₙ₊₁ = (1/2)·uₙ + 3

1. Calculer u₁, u₂ et u₃.
2. Démontrer par récurrence que pour tout entier naturel n, on a : 0 ≤ uₙ ≤ 6.
3. Montrer que la suite (uₙ) est croissante.
4. En déduire que la suite (uₙ) converge.
5. On pose vₙ = uₙ − 6. Démontrer que (vₙ) est une suite géométrique dont on précisera la raison et le premier terme.
6. Donner l'expression de vₙ puis de uₙ en fonction de n.
7. Déterminer la limite de la suite (uₙ).`,
    correction: `**1.** u₀ = 1, donc :
   - u₁ = (1/2)(1) + 3 = 3,5
   - u₂ = (1/2)(3,5) + 3 = 4,75
   - u₃ = (1/2)(4,75) + 3 = 5,375

**2.** Récurrence sur P(n) : "0 ≤ uₙ ≤ 6".
   - **Initialisation** : u₀ = 1 ∈ [0;6] ✓
   - **Hérédité** : on suppose 0 ≤ uₙ ≤ 6. Alors 0 ≤ (1/2)uₙ ≤ 3, donc 3 ≤ uₙ₊₁ ≤ 6 ⊂ [0;6]. ✓

**3.** uₙ₊₁ − uₙ = (1/2)uₙ + 3 − uₙ = 3 − (1/2)uₙ. Or uₙ ≤ 6 (Q2), donc (1/2)uₙ ≤ 3, donc uₙ₊₁ − uₙ ≥ 0. La suite est croissante.

**4.** (uₙ) est croissante (Q3) et majorée par 6 (Q2) : par le théorème de convergence monotone, elle **converge**.

**5.** vₙ = uₙ − 6, donc :
   vₙ₊₁ = uₙ₊₁ − 6 = (1/2)uₙ + 3 − 6 = (1/2)uₙ − 3 = (1/2)(uₙ − 6) = (1/2)·vₙ
   (vₙ) est **géométrique**, de raison **q = 1/2** et de premier terme **v₀ = 1 − 6 = −5**.

**6.** vₙ = v₀·qⁿ = −5·(1/2)ⁿ
   uₙ = vₙ + 6 = **6 − 5·(1/2)ⁿ**

**7.** Comme |1/2| < 1, (1/2)ⁿ → 0, donc **uₙ → 6**.`,
  },

  {
    examType: "BAC Terminale - Mathématiques",
    year: 2024,
    subject: "Probabilités — Loi binomiale",
    topics: ["Loi binomiale", "Espérance", "Variables aléatoires"],
    difficulty: "moyen",
    source: "BAC général · Spécialité Maths · Métropole · Juin 2024",
    addedByAI: false,
    statement: `Une entreprise fabrique des composants électroniques. On admet que 4 % des composants présentent un défaut. Un client commande un lot de 50 composants. On note X la variable aléatoire qui compte le nombre de composants défectueux dans le lot.

1. Justifier que X suit une loi binomiale et préciser ses paramètres.
2. Calculer la probabilité qu'aucun composant ne soit défectueux. Arrondir à 10⁻³.
3. Calculer la probabilité qu'il y ait exactement 2 composants défectueux. Arrondir à 10⁻³.
4. Calculer P(X ≥ 1).
5. Donner l'espérance E(X) et interpréter le résultat.`,
    correction: `**1.** On répète n = 50 fois une épreuve de Bernoulli (composant défectueux ou non), de manière indépendante, avec probabilité de succès p = 0,04.
Donc **X ~ B(50 ; 0,04)**.

**2.** P(X = 0) = C(50,0)·(0,04)⁰·(0,96)⁵⁰ = (0,96)⁵⁰ ≈ **0,130**.

**3.** P(X = 2) = C(50,2)·(0,04)²·(0,96)⁴⁸ = 1225 × 0,0016 × (0,96)⁴⁸ ≈ **0,277**.

**4.** P(X ≥ 1) = 1 − P(X = 0) ≈ 1 − 0,130 ≈ **0,870**.

**5.** E(X) = n·p = 50 × 0,04 = **2**.
En moyenne, sur de nombreux lots de 50 composants, on observe 2 composants défectueux par lot.`,
  },

  {
    examType: "BAC Terminale - Physique-Chimie",
    year: 2024,
    subject: "Mécanique — Chute libre",
    topics: ["Lois de Newton", "Énergie cinétique", "Chute libre"],
    difficulty: "moyen",
    source: "BAC général · Spécialité Physique-Chimie · Métropole · Juin 2024",
    addedByAI: false,
    statement: `Une bille de masse m = 200 g est lâchée sans vitesse initiale d'une hauteur h = 5,0 m au-dessus du sol. On néglige les frottements. On prend g = 9,81 m·s⁻².

1. Faire le bilan des forces appliquées à la bille pendant la chute.
2. En appliquant la deuxième loi de Newton, déterminer la nature du mouvement.
3. Établir l'expression de la vitesse v(t).
4. Calculer la durée de la chute.
5. En déduire la vitesse de la bille à l'arrivée au sol.
6. Retrouver cette vitesse en utilisant le théorème de l'énergie cinétique.`,
    correction: `**1.** En l'absence de frottements, seule la pesanteur s'applique : **P = m·g** (verticale, vers le bas).

**2.** Deuxième loi de Newton : Σ F = m·a. Donc m·g = m·a, soit **a = g** (chute libre).
Le mouvement est rectiligne, vertical, **uniformément accéléré** vers le bas.

**3.** En intégrant a = g (constant) avec v(0) = 0 : **v(t) = g·t**.

**4.** Position : z(t) = (1/2)·g·t² (origine en haut, axe descendant).
À l'arrivée au sol : z(t) = h, donc t = √(2h/g) = √(10/9,81) ≈ **1,01 s**.

**5.** v = g·t ≈ 9,81 × 1,01 ≈ **9,9 m·s⁻¹**.

**6.** ΔEc = W(P) = m·g·h
(1/2)·m·v² − 0 = m·g·h
v = √(2·g·h) = √(2 × 9,81 × 5,0) ≈ **9,9 m·s⁻¹** ✓ (cohérent avec Q5)`,
  },

  {
    examType: "Sciences Po - Culture Générale",
    year: 2023,
    subject: "Question contemporaine",
    topics: ["Mondialisation", "Inégalités", "Économie"],
    difficulty: "difficile",
    source: "Concours Sciences Po Paris · Épreuve commune · 2023",
    addedByAI: false,
    statement: `**Sujet :** « La mondialisation creuse-t-elle les inégalités ? »

Vous traiterez ce sujet sous la forme d'une dissertation argumentée et structurée d'environ 4 pages. Vous mobiliserez des références économiques, sociologiques et historiques précises.`,
    correction: `**Proposition de plan en deux parties :**

**Introduction**
- Accroche : l'écart entre les 1 % les plus riches et les 50 % les plus pauvres a été multiplié par 2 depuis 1980 (Rapport Inégalités Mondiales 2022, Piketty et al.).
- Définition de la mondialisation : intégration croissante des économies (Stiglitz).
- Problématique : la mondialisation est-elle, par nature, génératrice d'inégalités ou en a-t-elle aussi réduit certaines ?

**I. Oui, la mondialisation a accru de nombreuses inégalités**
   1. Au sein des pays développés : désindustrialisation, polarisation du marché du travail (Autor, Dorn, Hanson, "China Shock", 2013).
   2. Concentration extrême des richesses : effet "winner-takes-all" du capitalisme numérique (Reich).
   3. Inégalités fiscales : optimisation et paradis fiscaux érodent les recettes (Zucman).

**II. Mais elle a aussi permis la réduction d'inégalités majeures**
   1. Convergence Nord-Sud : émergence de la Chine (~800 M de personnes sorties de la pauvreté), de l'Inde, du Vietnam.
   2. Diminution des inégalités mondiales mesurées par l'indice de Gini global (Milanovic, "Elephant curve").
   3. Diffusion des standards (santé, éducation, droits) — relativisé par les écarts persistants.

**Conclusion**
- La mondialisation n'a pas un effet univoque : elle a réduit les écarts entre nations tout en aggravant ceux à l'intérieur de chacune.
- Ouverture : quelles régulations pour une mondialisation plus inclusive ? (Rodrik, "trilemme")

**Remarques attendues du jury :**
- Distinction systématique entre inégalités intra-nationales / mondiales.
- Mobilisation d'au moins 4-5 références chiffrées ou auteurs.
- Définition claire des termes en introduction.`,
  },

  {
    examType: "PASS - Médecine",
    year: 2024,
    subject: "Biologie cellulaire — QCM",
    topics: ["Cycle cellulaire", "Mitose", "Apoptose"],
    difficulty: "difficile",
    source: "PASS · UE Biologie cellulaire · 2024",
    addedByAI: false,
    statement: `Pour chaque QCM, indiquer la (les) proposition(s) exacte(s).

**QCM 1 — Concernant le cycle cellulaire :**
A. La phase G1 précède la phase S.
B. La réplication de l'ADN a lieu en phase G2.
C. Les points de contrôle (checkpoints) régulent le passage entre les phases.
D. Une cellule en G0 ne peut jamais reprendre le cycle.
E. La cycline B est principalement active en phase M.

**QCM 2 — Concernant la mitose :**
A. La condensation maximale des chromosomes a lieu en métaphase.
B. La séparation des chromatides sœurs a lieu en télophase.
C. Le fuseau mitotique est constitué de microtubules.
D. La mitose conserve le nombre de chromosomes.
E. La cytokinèse précède la caryocinèse.

**QCM 3 — Concernant l'apoptose :**
A. Elle est dépendante de l'ATP.
B. Elle libère le contenu cellulaire dans le milieu extracellulaire.
C. Les caspases sont des protéases clé du processus.
D. Elle implique la fragmentation de l'ADN en multiples de 180 pb.
E. Elle est inhibée par la protéine Bcl-2.`,
    correction: `**QCM 1 → A, C, E**
- A ✓ : G1 → S → G2 → M.
- B ✗ : la réplication a lieu en **S** (Synthèse), pas G2.
- C ✓ : checkpoints G1/S, G2/M, et fuseau mitotique.
- D ✗ : G0 est réversible (ex : hépatocytes après hépatectomie).
- E ✓ : cycline B / CDK1 = MPF, déclenche la phase M.

**QCM 2 → A, C, D**
- A ✓ : condensation maximale en métaphase, alignement à l'équateur.
- B ✗ : séparation en **anaphase** (par l'APC/C qui dégrade la sécurine → activation de la séparase).
- C ✓ : fuseau = microtubules + centrosomes.
- D ✓ : 2n → 2n (conservatif).
- E ✗ : caryocinèse (division noyau) **précède** cytokinèse (division cytoplasme).

**QCM 3 → A, C, D, E**
- A ✓ : c'est ce qui distingue apoptose de nécrose (passive).
- B ✗ : pas de libération (≠ nécrose) — corps apoptotiques phagocytés.
- C ✓ : caspases initiatrices (8, 9) puis effectrices (3, 6, 7).
- D ✓ : "ladder pattern" caractéristique sur électrophorèse.
- E ✓ : Bcl-2 anti-apoptotique, Bax/Bak pro-apoptotiques.`,
  },
];
