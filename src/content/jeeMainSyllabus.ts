import type { Faq } from "@/lib/mbaPublic";
import { JEE_SESSION1 } from "@/data/homeExams";

/**
 * Copy for /jee-main-syllabus: the JEE Main 2027 Paper 1 (B.E./B.Tech) syllabus, unit by unit.
 *
 * Sources (checked 11 Dec 2026). jeemain.nta.nic.in refuses automated fetches, so every fact
 * below is one that at least two education sites agree on, each citing NTA's syllabus PDF:
 *  - Unit names and counts (Physics 20, Chemistry 20, Mathematics 14) and "unchanged from 2026":
 *    Careers360, "JEE Main 2027 syllabus out; no changes in Physics, Chemistry, Maths"
 *    https://news.careers360.com/jee-main-syllabus-2027-pdf-download-out-jeemain-nta-nic-in-physics-chemistry-maths-weightage-topics-subject-wise
 *    Vedantu, https://www.vedantu.com/jee-main/syllabus-jee-main-2027 (same unit names and topic areas)
 *    CareerIndia, https://www.careerindia.com/news/jee-main-2027-syllabus-released-no-changes-from-2026-067647.html
 *    CollegeDekho, https://www.collegedekho.com/articles/jee-main-2027-syllabus-released-no-changes-from-last-year/
 *  - Topics under each unit: NTA's reduced syllabus (in force since JEE Main 2024), written here in
 *    short form and checked against the Vedantu and Careers360 unit summaries above. Topics those
 *    sources list as removed in 2024 are left out.
 *  - Whole units removed in 2024: Careers360, "JEE Main 2024 syllabus reduced; list of removed topics"
 *    https://news.careers360.com/jee-main-2024-syllabus-reduced-list-of-removed-topics
 *    and Physics Wallah, https://www.pw.live/iit-jee/exams/jee-main-deleted-syllabus (both agree on the
 *    units listed in REMOVED_UNITS). Topic-level removals inside units are not listed: the sources disagree.
 *  - Pattern (75 compulsory questions, 20 MCQ + 5 numerical per subject, 300 marks, +4/−1 for both
 *    types, 3 hours): Careers360, https://engineering.careers360.com/articles/jee-main-2027-marking-scheme ;
 *    College Simplified, https://www.collegesimplified.in/blogs/jee-main-2027-exam-pattern-marking-scheme-nta-new-rules ;
 *    the same pattern as src/content/examGuides.ts and src/content/freeMocks.ts.
 *  - Session 1 dates: src/data/homeExams.ts (NTA notice of 24 Oct 2026; also Physics Wallah,
 *    https://www.pw.live/iit-jee/exams/jee-main-2027-information-bulletin).
 *
 * Chapter weightage is deliberately absent: no source gives question counts per chapter with a
 * stated basis. Do not add numbers here without one.
 */

export const JEE_MAIN_SYLLABUS_PATH = "/jee-main-syllabus";
export const JEE_SYLLABUS_YEAR = 2027;

/** When this page's copy was last checked against the sources above. */
export const JEE_SYLLABUS_UPDATED = { iso: "2026-12-11", label: "11 Dec 2026" };

export const JEE_SYLLABUS_OFFICIAL = { label: "jeemain.nta.nic.in", url: "https://jeemain.nta.nic.in/" };

export interface SyllabusUnit {
  name: string;
  topics: string[];
}

export interface SyllabusSubject {
  id: "physics" | "chemistry" | "mathematics";
  name: string;
  intro: string;
  units: SyllabusUnit[];
}

const Y = JEE_SYLLABUS_YEAR;

const PHYSICS: SyllabusUnit[] = [
  {
    name: "Units and Measurements",
    topics: [
      "SI units, fundamental and derived units",
      "Least count and significant figures",
      "Errors in measurement",
      "Dimensions of physical quantities, dimensional analysis and its applications",
    ],
  },
  {
    name: "Kinematics",
    topics: [
      "Frame of reference, motion in a straight line",
      "Speed and velocity, average and instantaneous velocity",
      "Uniformly accelerated motion; position-time and velocity-time graphs",
      "Scalars and vectors: addition, subtraction, scalar and vector products, unit vectors, resolution",
      "Relative velocity and motion in a plane",
      "Projectile motion and uniform circular motion",
    ],
  },
  {
    name: "Laws of Motion",
    topics: [
      "Force and inertia, Newton's three laws of motion",
      "Momentum, impulse and conservation of linear momentum",
      "Equilibrium of concurrent forces",
      "Static and kinetic friction, laws of friction, rolling friction",
      "Dynamics of uniform circular motion: centripetal force, vehicles on level and banked roads",
    ],
  },
  {
    name: "Work, Energy and Power",
    topics: [
      "Work done by constant and variable forces",
      "Kinetic and potential energy, work-energy theorem, power",
      "Potential energy of a spring, conservation of mechanical energy",
      "Conservative and non-conservative forces",
      "Motion in a vertical circle",
      "Elastic and inelastic collisions in one and two dimensions",
    ],
  },
  {
    name: "Rotational Motion",
    topics: [
      "Centre of mass of a two-particle system and of a rigid body",
      "Moment of a force, torque, angular momentum and its conservation",
      "Moment of inertia, radius of gyration and values for simple objects",
      "Parallel and perpendicular axes theorems",
      "Equilibrium of rigid bodies, equations of rotational motion",
      "Comparison of linear and rotational motion",
    ],
  },
  {
    name: "Gravitation",
    topics: [
      "Universal law of gravitation",
      "Acceleration due to gravity and its variation with altitude and depth",
      "Kepler's laws of planetary motion",
      "Gravitational potential energy and gravitational potential",
      "Escape velocity; motion of a satellite: orbital velocity, time period and energy",
    ],
  },
  {
    name: "Properties of Solids and Liquids",
    topics: [
      "Elastic behaviour, stress-strain relation, Hooke's law",
      "Young's modulus, bulk modulus and modulus of rigidity",
      "Fluid pressure, Pascal's law and its applications",
      "Viscosity, Stokes' law, terminal velocity, streamline and turbulent flow, critical velocity",
      "Bernoulli's principle and its applications",
      "Surface energy and surface tension, angle of contact, excess pressure, drops, bubbles and capillary rise",
      "Heat and temperature, thermal expansion, specific heat capacity, calorimetry",
      "Change of state and latent heat",
      "Heat transfer: conduction, convection and radiation",
    ],
  },
  {
    name: "Thermodynamics",
    topics: [
      "Thermal equilibrium, zeroth law and the concept of temperature",
      "Heat, work and internal energy; first law of thermodynamics",
      "Isothermal and adiabatic processes",
      "Second law of thermodynamics, reversible and irreversible processes",
    ],
  },
  {
    name: "Kinetic Theory of Gases",
    topics: [
      "Equation of state of a perfect gas, work done in compressing a gas",
      "Assumptions of kinetic theory, concept of pressure",
      "Kinetic interpretation of temperature, RMS speed of gas molecules",
      "Degrees of freedom, law of equipartition of energy and specific heats of gases",
      "Mean free path and Avogadro's number",
    ],
  },
  {
    name: "Oscillations and Waves",
    topics: [
      "Periodic motion: time period, frequency, displacement as a function of time",
      "Simple harmonic motion and its equation, phase",
      "Oscillations of a spring, energy in SHM",
      "Simple pendulum and the derivation of its time period",
      "Longitudinal and transverse waves, speed of a travelling wave, progressive wave equation",
      "Superposition and reflection of waves",
      "Standing waves in strings and organ pipes, fundamental mode and harmonics, beats",
    ],
  },
  {
    name: "Electrostatics",
    topics: [
      "Electric charges, conservation of charge, Coulomb's law, superposition principle",
      "Electric field of a point charge, field lines, electric dipole and the torque on it",
      "Electric flux and Gauss's law, with its applications to a line charge, a plane sheet and a spherical shell",
      "Electric potential of a point charge, a dipole and a system of charges; equipotential surfaces",
      "Electrostatic potential energy",
      "Conductors, insulators, dielectrics and electric polarisation",
      "Capacitors in series and parallel, parallel plate capacitor with and without a dielectric, energy stored",
    ],
  },
  {
    name: "Current Electricity",
    topics: [
      "Electric current, drift velocity and mobility",
      "Ohm's law, resistance, V-I characteristics of ohmic and non-ohmic conductors",
      "Electrical energy and power, resistivity and conductivity",
      "Series and parallel combinations of resistors, temperature dependence of resistance",
      "Internal resistance, potential difference and EMF of a cell; cells in series and parallel",
      "Kirchhoff's laws and their applications",
      "Wheatstone bridge and metre bridge",
    ],
  },
  {
    name: "Magnetic Effects of Current and Magnetism",
    topics: [
      "Biot-Savart law and the field of a circular loop",
      "Ampere's law: long straight wire and solenoid",
      "Force on a moving charge in magnetic and electric fields",
      "Force on a current-carrying conductor and between two parallel conductors",
      "Torque on a current loop; moving coil galvanometer and its conversion to an ammeter and voltmeter",
      "Current loop and bar magnet as magnetic dipoles, magnetic field lines",
      "Field of a bar magnet along and perpendicular to its axis, torque on a dipole",
      "Para-, dia- and ferromagnetic substances; effect of temperature on magnetic properties",
    ],
  },
  {
    name: "Electromagnetic Induction and Alternating Currents",
    topics: [
      "Faraday's law, induced EMF and current, Lenz's law",
      "Eddy currents, self and mutual inductance",
      "Peak and RMS values of alternating current and voltage",
      "Reactance and impedance, LCR series circuit and resonance",
      "Power in AC circuits and wattless current",
      "AC generator and transformer",
    ],
  },
  {
    name: "Electromagnetic Waves",
    topics: [
      "Displacement current",
      "Electromagnetic waves, their characteristics and transverse nature",
      "Electromagnetic spectrum, from radio waves to gamma rays, and their uses",
    ],
  },
  {
    name: "Optics",
    topics: [
      "Reflection, spherical mirrors and the mirror formula",
      "Refraction at plane and spherical surfaces, thin lens formula, lens maker's formula",
      "Total internal reflection and its applications",
      "Magnification, power of a lens, thin lenses in contact",
      "Refraction through a prism",
      "Microscope and astronomical telescope and their magnifying powers",
      "Wavefront and Huygens' principle",
      "Interference, Young's double-slit experiment and fringe width, coherent sources",
      "Diffraction at a single slit, width of the central maximum",
      "Polarisation, Brewster's law, uses of plane-polarised light and Polaroids",
    ],
  },
  {
    name: "Dual Nature of Matter and Radiation",
    topics: [
      "Photoelectric effect: Hertz and Lenard's observations",
      "Einstein's photoelectric equation and the particle nature of light",
      "Matter waves and the de Broglie relation",
    ],
  },
  {
    name: "Atoms and Nuclei",
    topics: [
      "Alpha-particle scattering and Rutherford's model of the atom",
      "Bohr model, energy levels and the hydrogen spectrum",
      "Composition and size of the nucleus, atomic masses",
      "Mass-energy relation, mass defect, binding energy per nucleon and its variation with mass number",
      "Nuclear fission and fusion",
    ],
  },
  {
    name: "Electronic Devices",
    topics: [
      "Semiconductors; semiconductor diode and its I-V characteristics in forward and reverse bias",
      "Diode as a rectifier",
      "I-V characteristics of LED, photodiode, solar cell and Zener diode",
      "Zener diode as a voltage regulator",
      "Logic gates: OR, AND, NOT, NAND and NOR",
    ],
  },
  {
    name: "Experimental Skills",
    topics: [
      "Vernier callipers and screw gauge",
      "Simple pendulum; metre scale and the principle of moments",
      "Young's modulus of a wire (Searle's method)",
      "Surface tension by capillary rise; viscosity by terminal velocity",
      "Speed of sound with a resonance tube",
      "Specific heat capacity by the method of mixtures",
      "Resistivity with a metre bridge; resistance using Ohm's law",
      "Resistance and figure of merit of a galvanometer by half deflection",
      "Focal length of a convex mirror, concave mirror and convex lens by parallax",
      "Angle of deviation against angle of incidence for a prism",
      "Refractive index of a glass slab with a travelling microscope",
      "Characteristic curves of a p-n junction diode and a Zener diode",
      "Identifying a diode, LED, resistor and capacitor from a mixed collection",
    ],
  },
];

const CHEMISTRY: SyllabusUnit[] = [
  {
    name: "Some Basic Concepts in Chemistry",
    topics: [
      "Matter and its nature, Dalton's atomic theory",
      "Atom, molecule, element and compound; laws of chemical combination",
      "Atomic and molecular masses, mole concept, molar mass",
      "Percentage composition, empirical and molecular formulae",
      "Chemical equations and stoichiometry",
    ],
  },
  {
    name: "Atomic Structure",
    topics: [
      "Electromagnetic radiation, photoelectric effect, hydrogen spectrum",
      "Bohr model of the hydrogen atom: postulates, energy and limitations",
      "Dual nature of matter, de Broglie relation, Heisenberg's uncertainty principle",
      "Quantum mechanical model, atomic orbitals, ψ and ψ² for 1s and 2s orbitals",
      "Quantum numbers, shapes of s, p and d orbitals, electron spin",
      "Aufbau principle, Pauli exclusion principle, Hund's rule",
      "Electronic configuration, stability of half-filled and filled orbitals",
    ],
  },
  {
    name: "Chemical Bonding and Molecular Structure",
    topics: [
      "Kossel-Lewis approach; ionic bond and lattice enthalpy",
      "Covalent bond, electronegativity, Fajans' rules, dipole moment",
      "VSEPR theory and shapes of simple molecules",
      "Valence bond theory, hybridisation involving s, p and d orbitals, resonance",
      "Molecular orbital theory: LCAO, bond order, bond length, bond energy, homonuclear diatomics",
      "Metallic bonding; hydrogen bonding and its applications",
    ],
  },
  {
    name: "Chemical Thermodynamics",
    topics: [
      "System and surroundings, extensive and intensive properties, state functions",
      "First law: work, heat, internal energy, enthalpy, heat capacity",
      "Hess's law; enthalpies of bond dissociation, combustion, formation, atomisation, sublimation, phase change, hydration, ionisation and solution",
      "Second law: spontaneity, ΔS and ΔG, criteria for equilibrium",
      "Standard Gibbs energy change and the equilibrium constant",
    ],
  },
  {
    name: "Solutions",
    topics: [
      "Ways of expressing concentration",
      "Vapour pressure of solutions and Raoult's law; ideal and non-ideal solutions",
      "Colligative properties: lowering of vapour pressure, freezing point depression, boiling point elevation, osmotic pressure",
      "Molar mass from colligative properties, abnormal molar mass and the van't Hoff factor",
    ],
  },
  {
    name: "Equilibrium",
    topics: [
      "Dynamic equilibrium in physical processes, Henry's law",
      "Law of chemical equilibrium, Kp and Kc, ΔG and ΔG° at equilibrium",
      "Factors affecting equilibrium and Le Chatelier's principle",
      "Strong and weak electrolytes; Arrhenius, Brønsted-Lowry and Lewis acids and bases",
      "Ionic product of water, pH scale, common ion effect",
      "Hydrolysis of salts, solubility product, buffer solutions",
    ],
  },
  {
    name: "Redox Reactions and Electrochemistry",
    topics: [
      "Oxidation and reduction, oxidation number, balancing redox reactions",
      "Electrolytic and metallic conduction, molar conductivity and its variation with concentration",
      "Kohlrausch's law and its applications",
      "Electrolytic and galvanic cells, electrode potentials, standard electrode potential",
      "EMF of a cell, Nernst equation, cell potential and Gibbs energy",
      "Dry cell, lead accumulator and fuel cells",
    ],
  },
  {
    name: "Chemical Kinetics",
    topics: [
      "Rate of reaction and the factors affecting it",
      "Elementary and complex reactions, order and molecularity",
      "Rate law, rate constant and its units",
      "Zero and first order reactions: integrated rate equations and half-lives",
      "Effect of temperature, Arrhenius equation, activation energy",
      "Collision theory of bimolecular gaseous reactions",
    ],
  },
  {
    name: "Classification of Elements and Periodicity in Properties",
    topics: [
      "Modern periodic law and the long form of the periodic table",
      "s, p, d and f block elements",
      "Periodic trends: atomic and ionic radii, ionisation enthalpy, electron gain enthalpy, valence, oxidation states, reactivity",
    ],
  },
  {
    name: "p-Block Elements",
    topics: [
      "Groups 13 to 18: electronic configuration",
      "Trends in physical and chemical properties across periods and down groups",
      "Unique behaviour of the first element of each group",
    ],
  },
  {
    name: "d- and f-Block Elements",
    topics: [
      "Transition elements: electronic configuration and general characteristics",
      "Trends in the first transition series: ionisation enthalpy, oxidation states, radii, colour, catalytic and magnetic behaviour, complex and alloy formation, interstitial compounds",
      "Preparation, properties and uses of K₂Cr₂O₇ and KMnO₄",
      "Lanthanoids: configuration, oxidation states, lanthanoid contraction",
      "Actinoids: configuration and oxidation states",
    ],
  },
  {
    name: "Coordination Compounds",
    topics: [
      "Werner's theory, ligands, coordination number, denticity, chelation",
      "IUPAC nomenclature of mononuclear coordination compounds",
      "Isomerism in coordination compounds",
      "Bonding: valence bond approach and basic crystal field theory, colour and magnetic properties",
      "Importance in qualitative analysis, extraction of metals and biological systems",
    ],
  },
  {
    name: "Purification and Characterisation of Organic Compounds",
    topics: [
      "Crystallisation, sublimation, distillation, differential extraction and chromatography",
      "Detection of nitrogen, sulphur, phosphorus and halogens",
      "Estimation of carbon, hydrogen, nitrogen, halogens, sulphur and phosphorus (principles)",
      "Empirical and molecular formula calculations",
    ],
  },
  {
    name: "Some Basic Principles of Organic Chemistry",
    topics: [
      "Tetravalency of carbon, hybridisation and shapes of simple molecules",
      "Functional groups, homologous series, IUPAC nomenclature",
      "Structural isomerism and stereoisomerism",
      "Homolytic and heterolytic fission; free radicals, carbocations and carbanions",
      "Electrophiles and nucleophiles; inductive and electromeric effects, resonance, hyperconjugation",
      "Substitution, addition, elimination and rearrangement reactions",
    ],
  },
  {
    name: "Hydrocarbons",
    topics: [
      "Classification, isomerism, nomenclature, preparation and properties",
      "Alkanes: conformations (Sawhorse and Newman projections of ethane), mechanism of halogenation",
      "Alkenes: geometrical isomerism, electrophilic addition, Markovnikov's rule and peroxide effect, ozonolysis, polymerisation",
      "Alkynes: acidic character, addition reactions, polymerisation",
      "Benzene: structure and aromaticity; electrophilic substitution and directive influence of substituents",
    ],
  },
  {
    name: "Organic Compounds Containing Halogens",
    topics: [
      "Preparation, properties and reactions",
      "Nature of the C–X bond and mechanisms of substitution reactions",
      "Uses, and environmental effects of chloroform, iodoform, freons and DDT",
    ],
  },
  {
    name: "Organic Compounds Containing Oxygen",
    topics: [
      "Alcohols: identifying primary, secondary and tertiary alcohols, mechanism of dehydration",
      "Phenols: acidic nature, halogenation, nitration, sulphonation, Reimer-Tiemann reaction",
      "Ethers: structure",
      "Aldehydes and ketones: nucleophilic addition, Grignard reagent, oxidation, Wolff-Kishner and Clemmensen reduction",
      "Acidity of α-hydrogen, aldol condensation, Cannizzaro and haloform reactions, tests to tell aldehydes from ketones",
      "Carboxylic acids: acidic strength and the factors affecting it",
    ],
  },
  {
    name: "Organic Compounds Containing Nitrogen",
    topics: [
      "Amines: nomenclature, classification, structure and basic character",
      "Identifying primary, secondary and tertiary amines",
      "Diazonium salts and their importance in synthesis",
    ],
  },
  {
    name: "Biomolecules",
    topics: [
      "Carbohydrates: aldoses and ketoses, glucose and fructose, sucrose, lactose and maltose",
      "Proteins: α-amino acids, peptide bond, levels of protein structure, denaturation, enzymes",
      "Vitamins: classification and functions",
      "Nucleic acids: constitution of DNA and RNA and their functions",
      "Hormones (introduction)",
    ],
  },
  {
    name: "Principles Related to Practical Chemistry",
    topics: [
      "Detecting extra elements (N, S, halogens) and functional groups (hydroxyl, carbonyl, carboxyl, amino)",
      "Preparation of Mohr's salt, potash alum, acetanilide, p-nitroacetanilide, aniline yellow and iodoform",
      "Titrations: acids, bases and indicators; oxalic acid and Mohr's salt against KMnO₄",
      "Qualitative salt analysis of common cations and anions",
      "Enthalpy of solution and of neutralisation, lyophilic and lyophobic sols, kinetics of iodide with H₂O₂",
    ],
  },
];

const MATHEMATICS: SyllabusUnit[] = [
  {
    name: "Sets, Relations and Functions",
    topics: [
      "Sets, their representation, union, intersection, complement and power set",
      "Relations, types of relations, equivalence relations",
      "Functions: one-one, into and onto; composition of functions",
    ],
  },
  {
    name: "Complex Numbers and Quadratic Equations",
    topics: [
      "Complex numbers in the form a + ib and on the Argand plane",
      "Algebra of complex numbers, modulus and argument",
      "Quadratic equations in real and complex numbers and their solutions",
      "Relations between roots and coefficients, nature of roots, forming equations from given roots",
    ],
  },
  {
    name: "Matrices and Determinants",
    topics: [
      "Types of matrices and matrix algebra",
      "Determinants of order two and three, area of a triangle using determinants",
      "Adjoint and inverse of a square matrix",
      "Consistency and solution of linear equations in two or three variables using matrices",
    ],
  },
  {
    name: "Permutations and Combinations",
    topics: [
      "Fundamental principle of counting",
      "Permutations as arrangements and combinations as selections, P(n, r) and C(n, r)",
      "Simple applications",
    ],
  },
  {
    name: "Binomial Theorem and its Simple Applications",
    topics: ["Binomial theorem for a positive integral index", "General term and middle term", "Simple applications"],
  },
  {
    name: "Sequence and Series",
    topics: [
      "Arithmetic and geometric progressions",
      "Inserting arithmetic and geometric means between two numbers",
      "Relation between AM and GM",
    ],
  },
  {
    name: "Limit, Continuity and Differentiability",
    topics: [
      "Real-valued functions and their algebra; polynomial, rational, trigonometric, logarithmic and exponential functions; inverse functions and simple graphs",
      "Limits, continuity and differentiability",
      "Derivatives of sums, products, quotients and of trigonometric, inverse trigonometric, logarithmic, exponential, composite and implicit functions; second-order derivatives",
      "Applications: rate of change, increasing and decreasing functions, maxima and minima of one variable",
    ],
  },
  {
    name: "Integral Calculus",
    topics: [
      "Integral as an antiderivative; standard integrals of algebraic, trigonometric, exponential and logarithmic functions",
      "Integration by substitution, by parts and by partial fractions; using trigonometric identities",
      "Fundamental theorem of calculus, properties and evaluation of definite integrals",
      "Areas of regions bounded by simple curves in standard form",
    ],
  },
  {
    name: "Differential Equations",
    topics: [
      "Order and degree of ordinary differential equations",
      "Solution by separation of variables",
      "Homogeneous equations and linear equations of the form dy/dx + p(x)y = q(x)",
    ],
  },
  {
    name: "Coordinate Geometry",
    topics: [
      "Distance and section formulae, locus, slope, parallel and perpendicular lines, intercepts",
      "Straight lines: forms of the equation, intersection, angle between lines, concurrency, distance of a point from a line",
      "Centroid, orthocentre and circumcentre of a triangle",
      "Circle: standard and general forms, centre and radius, circle on a given diameter, intersection with a line through the centre",
      "Conic sections: parabola, ellipse and hyperbola in standard form",
    ],
  },
  {
    name: "Three-Dimensional Geometry",
    topics: [
      "Coordinates of a point in space, distance between two points, section formula",
      "Direction ratios and direction cosines, angle between two intersecting lines",
      "Equation of a line; skew lines and the shortest distance between them",
    ],
  },
  {
    name: "Vector Algebra",
    topics: ["Vectors and scalars, addition of vectors", "Components of a vector in two and three dimensions", "Scalar and vector products"],
  },
  {
    name: "Statistics and Probability",
    topics: [
      "Mean, median and mode of grouped and ungrouped data",
      "Standard deviation, variance and mean deviation",
      "Probability of an event, addition and multiplication theorems",
      "Bayes' theorem and the probability distribution of a random variable",
    ],
  },
  {
    name: "Trigonometry",
    topics: ["Trigonometric identities and functions", "Inverse trigonometric functions and their properties"],
  },
];

export const JEE_SYLLABUS_SUBJECTS: SyllabusSubject[] = [
  {
    id: "physics",
    name: "Physics",
    intro: "20 units: 19 on theory, from units and measurements to electronic devices, and a last unit on experimental skills, which covers the standard Class 11 and 12 practicals.",
    units: PHYSICS,
  },
  {
    id: "chemistry",
    name: "Chemistry",
    intro: "20 units across physical, inorganic and organic chemistry, ending with the principles behind the standard practicals.",
    units: CHEMISTRY,
  },
  {
    id: "mathematics",
    name: "Mathematics",
    intro: "14 units: algebra, calculus, coordinate and three-dimensional geometry, vectors, statistics and probability, and trigonometry.",
    units: MATHEMATICS,
  },
];

/** Whole units NTA took out of the JEE Main syllabus from 2024 onward (see the sources above). */
export const REMOVED_UNITS: { subject: SyllabusSubject["name"]; units: string[] }[] = [
  { subject: "Physics", units: ["Communication Systems"] },
  {
    subject: "Chemistry",
    units: [
      "States of Matter",
      "Surface Chemistry",
      "General Principles and Processes of Isolation of Metals",
      "Hydrogen",
      "s-Block Elements",
      "Environmental Chemistry",
      "Polymers",
      "Chemistry in Everyday Life",
    ],
  },
  { subject: "Mathematics", units: ["Mathematical Induction", "Mathematical Reasoning"] },
];

export const JEE_PATTERN = {
  rows: [
    { subject: "Physics", mcq: 20, numerical: 5, marks: 100 },
    { subject: "Chemistry", mcq: 20, numerical: 5, marks: 100 },
    { subject: "Mathematics", mcq: 20, numerical: 5, marks: 100 },
  ],
  total: { mcq: 60, numerical: 15, questions: 75, marks: 300 },
  notes: [
    "3 hours, as a computer-based test.",
    "Every question is compulsory. There is no choice among the numerical questions.",
    "+4 for a correct answer, −1 for a wrong one and 0 for a question you leave, for numerical answers as well as multiple choice.",
  ],
};

const SESSION1 = JEE_SESSION1.long;

export const JEE_SYLLABUS_CONTENT = {
  title: `JEE Main ${Y} Syllabus: Chapter-wise PCM List`,
  description: `JEE Main ${Y} syllabus for Paper 1: all 20 Physics, 20 Chemistry and 14 Maths units with their topics, the units removed since 2024, and the 75-question exam pattern.`,
  h1: `JEE Main ${Y} Syllabus: Physics, Chemistry and Maths Chapters`,
  answer: `The JEE Main ${Y} syllabus for Paper 1 (B.E./B.Tech) has 20 Physics units, 20 Chemistry units and 14 Mathematics units, the same as in 2026. Session 1 is on ${SESSION1}, and the paper has 75 compulsory questions for 300 marks in 3 hours.`,
};

export const JEE_SYLLABUS_FAQS: Faq[] = [
  {
    q: `What is the JEE Main ${Y} syllabus?`,
    a: `For Paper 1 (B.E./B.Tech) it has 54 units: 20 in Physics, 20 in Chemistry and 14 in Mathematics, drawn from the Class 11 and 12 courses. NTA publishes the official syllabus on jeemain.nta.nic.in; this page lists every unit with its topics.`,
  },
  {
    q: `Has the JEE Main syllabus changed for ${Y}?`,
    a: `No. The ${Y} syllabus is the same as 2026. The last big change was in 2024, when NTA removed several whole units and a number of topics, and the syllabus has stayed the same since.`,
  },
  {
    q: "Which chapters were removed from the JEE Main syllabus?",
    a: `From 2024 onward, Communication Systems was dropped from Physics; States of Matter, Surface Chemistry, General Principles and Processes of Isolation of Metals, Hydrogen, s-Block Elements, Environmental Chemistry, Polymers and Chemistry in Everyday Life from Chemistry; and Mathematical Induction and Mathematical Reasoning from Mathematics. These are still out for ${Y}.`,
  },
  {
    q: `What is the JEE Main ${Y} exam pattern?`,
    a: "Paper 1 has 75 compulsory questions for 300 marks in 3 hours: 25 each in Physics, Chemistry and Mathematics, of which 20 are multiple choice and 5 need a numerical answer. A correct answer earns 4 marks and a wrong one costs 1 mark, for both types.",
  },
  {
    q: "Is Experimental Skills part of the JEE Main Physics syllabus?",
    a: "Yes. Experimental Skills is the 20th Physics unit. It covers the standard practicals, such as the Vernier callipers, screw gauge, metre bridge, resonance tube and the characteristic curves of a p-n junction diode.",
  },
];
