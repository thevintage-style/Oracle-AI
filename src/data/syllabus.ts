export interface SyllabusTopic {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  notes?: string;
  lastRevised?: string;
  revisionCount: number;
  revisionReminderDate?: string; // e.g. "2026-05-24"
  revisionReminderInterval?: "3_days" | "1_week" | "2_weeks" | "none";
}

export interface SyllabusSubject {
  id: string;
  title: string;
  topics: SyllabusTopic[];
}

export interface SyllabusPaper {
  id: string;
  title: string;
  subjects: SyllabusSubject[];
}

export const upscSyllabus: SyllabusPaper[] = [
  {
    id: "prelims-gs",
    title: "Prelims Paper I: General Studies",
    subjects: [
      {
        id: "pre-history",
        title: "History of India & National Movement",
        topics: [
          { id: "pre-hist-1", title: "Ancient India (Indus Valley, Vedic, Maurya, Gupta)", description: "Social, economic and cultural progress during ancient regimes.", completed: false, revisionCount: 0 },
          { id: "pre-hist-2", title: "Medieval India (Delhi Sultanate, Mughals, Vijaynagar)", description: "Artistic, architectural achievements and administrative setups.", completed: false, revisionCount: 0 },
          { id: "pre-hist-3", title: "Modern Indian History (18th Century to 1947)", description: "Significant events, personalities, and crucial freedom struggle milestones.", completed: false, revisionCount: 0 },
          { id: "pre-hist-4", title: "Indian National Movement & Struggle for Independence", description: "Various stages, popular uprisings, role of Congress, Extremists & Moderates, and Gandhi's mass movements.", completed: false, revisionCount: 0 }
        ]
      },
      {
        id: "pre-polity",
        title: "Indian Polity & Governance",
        topics: [
          { id: "pre-pol-1", title: "Constitution & Historical Underpinnings", description: "Preamble, Fundamental Rights, DPSP, amending procedure, and basic structure doctrine.", completed: false, revisionCount: 0 },
          { id: "pre-pol-2", title: "Union & State Executive and Legislature", description: "President, Prime Minister, Parliament, Governor, Chief Minister, State Assemblies.", completed: false, revisionCount: 0 },
          { id: "pre-pol-3", title: "Judiciary (Supreme Court, High Courts, Subordinate)", description: "Judicial review, activism, PIL, and judicial independence.", completed: false, revisionCount: 0 },
          { id: "pre-pol-4", title: "Local Government (73rd & 74th Amendments)", description: "Panchayati Raj and Municipal Corporations governance structures.", completed: false, revisionCount: 0 }
        ]
      },
      {
        id: "pre-economy",
        title: "Economic & Social Development",
        topics: [
          { id: "pre-eco-1", title: "Macroeconomic Concepts & National Income", description: "GDP, GNP, inflation, fiscal policy, monetary policy (RBI roles).", completed: false, revisionCount: 0 },
          { id: "pre-eco-2", title: "Financial Sectors & Banking Reforms", description: "Capital markets, NPAs, insolvency codes, and digital currency trends.", completed: false, revisionCount: 0 },
          { id: "pre-eco-3", title: "Poverty, Inclusion & Demographics", description: "Social sector initiatives, employment metrics, and sustainable dev parameters.", completed: false, revisionCount: 0 }
        ]
      },
      {
        id: "pre-geography",
        title: "Indian & World Geography",
        topics: [
          { id: "pre-geo-1", title: "Physical Geography of India", description: "Himalayas, peninsular plateaus, drainage systems, monsoons, and soil classifications.", completed: false, revisionCount: 0 },
          { id: "pre-geo-2", title: "Human & Economic Geography", description: "Mineral distributions, industrial zones, agricultural divisions, and demographics.", completed: false, revisionCount: 0 },
          { id: "pre-geo-3", title: "Climatology & Oceanography", description: "Global wind patterns, ocean currents, atmospheric zones, and climate change indices.", completed: false, revisionCount: 0 }
        ]
      },
      {
        id: "pre-science",
        title: "General Science & Technology",
        topics: [
          { id: "pre-sci-1", title: "Space Science & Technology", description: "ISRO missions, satellite classes, cryogenic engines, and planetary science.", completed: false, revisionCount: 0 },
          { id: "pre-sci-2", title: "Defense, Biotech & Nanotech", description: "DRDO missles, gene editing (CRISPR), stem cell research, and vaccine developments.", completed: false, revisionCount: 0 },
          { id: "pre-sci-3", title: "Information & Quantum Tech", description: "Artificial Intelligence, 5G/6G, blockchain, and basic quantum principles.", completed: false, revisionCount: 0 }
        ]
      }
    ]
  },
  {
    id: "prelims-csat",
    title: "Prelims Paper II: CSAT",
    subjects: [
      {
        id: "csat-quant",
        title: "Basic Numeracy & Mental Ability",
        topics: [
          { id: "csat-q1", title: "Number Relations & Orders of Magnitude", description: "Integers, prime numbers, HCF/LCM, divisibility rules, and unit digits.", completed: false, revisionCount: 0 },
          { id: "csat-q2", title: "Arithmetical Word Problems", description: "Percentages, ratios, averages, profit & loss, work & time, and speed & distance.", completed: false, revisionCount: 0 },
          { id: "csat-q3", title: "Data Interpretation", description: "Charts, graphs, tables, and statistics evaluation guidelines.", completed: false, revisionCount: 0 }
        ]
      },
      {
        id: "csat-reasoning",
        title: "Logical Reasoning & Analytical Ability",
        topics: [
          { id: "csat-r1", title: "Deductive & Syllogistic Reasoning", description: "Statements and conclusions, Venn diagrams, logical consistency tests.", completed: false, revisionCount: 0 },
          { id: "csat-r2", title: "Puzzles & Seating Arrangements", description: "Linear arrangements, circular grouping, matrix matches, and blood relations.", completed: false, revisionCount: 0 }
        ]
      }
    ]
  },
  {
    id: "mains-gs1",
    title: "Mains General Studies I (GS 1)",
    subjects: [
      {
        id: "gs1-culture",
        title: "Indian Heritage & Culture",
        topics: [
          { id: "gs1-cul-1", title: "Art Forms, Literature & Architecture", description: "Ancient to modern art styles, temples of North vs South, rock-cut architecture, and classical dances.", completed: false, revisionCount: 0 }
        ]
      },
      {
        id: "gs1-society",
        title: "Indian Society & Diversity",
        topics: [
          { id: "gs1-soc-1", title: "Salient Features of Indian Society", description: "Caste systems, patriarchal shifts, regionalism, communalism, and secular patterns.", completed: false, revisionCount: 0 },
          { id: "gs1-soc-2", title: "Urbanization, Poverty & Women Empowerment", description: "Problems of metropolitan spaces, women-led groups, and government strategies.", completed: false, revisionCount: 0 }
        ]
      }
    ]
  },
  {
    id: "mains-gs2",
    title: "Mains General Studies II (GS 2)",
    subjects: [
      {
        id: "gs2-polity",
        title: "Governance & Constitution",
        topics: [
          { id: "gs2-pol-1", title: "Comparison of Constitution Schemes", description: "Indian model vs US, UK, France, and other liberal federal structures.", completed: false, revisionCount: 0 },
          { id: "gs2-pol-2", title: "Separation of Powers & Dispute Redressal", description: "Executive vs Judicial powers, tribunes, and arbitration frameworks.", completed: false, revisionCount: 0 }
        ]
      },
      {
        id: "gs2-ir",
        title: "International Relations",
        topics: [
          { id: "gs2-ir-1", title: "India & its Neighborhood Relations", description: "Borders, geopolitical alliances, maritime policies, and historical treaties.", completed: false, revisionCount: 0 },
          { id: "gs2-ir-2", title: "Bilateral, Regional & Global Groupings", description: "QUAD, G20, BRICS, SCO, UN reforms, and Indian diaspora impact.", completed: false, revisionCount: 0 }
        ]
      }
    ]
  },
  {
    id: "mains-gs3",
    title: "Mains General Studies III (GS 3)",
    subjects: [
      {
        id: "gs3-economy",
        title: "Technology, Economic Development & Environment",
        topics: [
          { id: "gs3-eco-1", title: "Indian Economy and Mobilization of Resources", description: "Inclusive growth, government budgeting, infrastructure financing, and tax reforms (GST).", completed: false, revisionCount: 0 },
          { id: "gs3-eco-2", title: "Agriculture & Land Reforms", description: "Cropping patterns, irrigation schemes, e-technology for farmers, food security, buffer stocks, and land tenure history.", completed: false, revisionCount: 0 },
          { id: "gs3-eco-3", title: "Environmental Conservation & Biodiversity", description: "EIA (Environmental Impact Assessment), international summits (COP), wildlife reserves, and pollution management.", completed: false, revisionCount: 0 },
          { id: "gs3-eco-4", title: "Internal Security & Disaster Management", description: "Cybersecurity, money laundering, extremism, border management, and Sendai framework disaster mitigation protocols.", completed: false, revisionCount: 0 }
        ]
      }
    ]
  },
  {
    id: "mains-gs4",
    title: "Mains General Studies IV (GS 4)",
    subjects: [
      {
        id: "gs4-ethics",
        title: "Ethics, Integrity, and Aptitude",
        topics: [
          { id: "gs4-eth-1", title: "Ethics & Human Interface", description: "Consequences of ethics in human action, lessons from leaders/philosophers.", completed: false, revisionCount: 0 },
          { id: "gs4-eth-2", title: "Attitude & Emotional Intelligence", description: "Structure, moral influence, and application of EI in administration.", completed: false, revisionCount: 0 },
          { id: "gs4-eth-3", title: "Probity in Governance", description: "Right to Information, citizen charters, work culture, code of conduct, and case studies.", completed: false, revisionCount: 0 }
        ]
      }
    ]
  }
];
