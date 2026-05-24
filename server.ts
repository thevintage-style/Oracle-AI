import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

interface TelemetryLog {
  timestamp: string;
  endpoint: string;
  method: string;
  status: number;
  latencyMs: number;
}

let apiHitsCount = 342;
let successCount = 338;
let telemetryLog: TelemetryLog[] = [
  { timestamp: new Date(Date.now() - 3600000).toISOString(), endpoint: "/api/current-affairs", method: "GET", status: 200, latencyMs: 24 },
  { timestamp: new Date(Date.now() - 2500000).toISOString(), endpoint: "/api/chat-doubt", method: "POST", status: 200, latencyMs: 1205 },
  { timestamp: new Date(Date.now() - 1200000).toISOString(), endpoint: "/api/analyze-mock-video", method: "POST", status: 200, latencyMs: 820 },
];

app.use((req, res, next) => {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (req.originalUrl && req.originalUrl.startsWith("/api/")) {
      apiHitsCount++;
      if (res.statusCode >= 200 && res.statusCode < 400) {
        successCount++;
      }
      telemetryLog.unshift({
        timestamp: new Date().toISOString(),
        endpoint: req.originalUrl,
        method: req.method || "UNKNOWN",
        status: res.statusCode,
        latencyMs: duration
      });
      if (telemetryLog.length > 20) {
        telemetryLog.pop();
      }
    }
  });
  next();
});

const PORT = 3000;

// Lazy initialization of Gemini AI
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Prepopulated High-Quality Current Affairs Articles Database
const CURR_AFFAIRS_DATABASE = [
  {
    id: "ca-1",
    title: "India-EFTA Trade and Economic Partnership Agreement (TEPA) Signed",
    date: "2026-05-20",
    source: "The Hindu / PIB",
    period: "daily",
    gsPaper: "GS Paper II (International Relations & Bilateral Agreements)",
    relevance: "Syllabus Map: Bilateral, regional and global groupings and agreements involving India and/or affecting India's interests.",
    summary: "India signed a historic Trade and Economic Partnership Agreement (TEPA) with the European Free Trade Association (EFTA) comprising Switzerland, Iceland, Norway, and Liechtenstein. The agreement marks a critical shift in India’s trade paradigm with a binding commitment of $100 Billion foreign investment over 15 years, expected to generate 1 million direct jobs in modern sectors.",
    analysis: `### Context
The Trade and Economic Partnership Agreement (TEPA) signing comes after nearly 16 years of episodic negotiations, redefining trade engagement with a focus on investment commitments rather than mere tariff reductions.

### Core Provisions of TEPA
1. **Investment Guarantee**: A legal commitment of $100 billion in FDI into India by EFTA countries over the next 15 years.
2. **Tariff Reductions**: India is offering tariff concessions on 82.7% of its tariff lines, covering EFTA exports like Swiss watches, chocolates, and specialized machinery. In return, EFTA provides zero-duty access to 92.2% of its tariff lines for Indian industrial products.
3. **Services Sector**: Enhanced commitment for Mode 3 and Mode 4 access, easing mobility for Indian IT professionals, accountants, and engineers.
4. **Sustainable Development**: Features comprehensive chapters dedicated to human rights, environmental norms, and labor safety guidelines.

### Significance for India
- **Alternative to EU Trade**: Strengthens Europe-bound trade while securing investment guarantees unseen in traditional FTAs.
- **Skill Addition & Jobs**: High-value industries such as green tech, pharma machinery, and precision tools are set to establish local production hubs under 'Make in India'.`,
    mockAssessment: "Analyze the core features of the India-EFTA Trade and Economic Partnership Agreement. How does the inclusion of direct investment guarantees set a new precedent for India's future bilateral negotiations? (15 Marks, 250 words)"
  },
  {
    id: "ca-2",
    title: "Reserve Bank of India Issues Directives on Digital Currency Sovereignty",
    date: "2026-05-18",
    source: "Indian Express",
    period: "daily",
    gsPaper: "GS Paper III (Indian Economy, Monetary Policy & Growth)",
    relevance: "Syllabus Map: Indian Economy and issues relating to planning, mobilization of resources, growth, development and employment. Banking structures & regulations.",
    summary: "The Reserve Bank of India has expanded the operational architecture of the Digital Rupee (e-Rupee), introducing offline transaction capabilities and programmability. The move aims to boost financial inclusion in rural pockets with poor connectivity while establishing institutional models to challenge volatile private crypto assets.",
    analysis: `### Key Highlights
- **Offline Transactions**: Allows consumers to transact peer-to-peer using tokenized e-Rupees without active internet connections, utilizing secure hardware chips.
- **Programmable Disbursements**: Enables the government and corporates to earmark subsidy funds (e.g., fertilizer subsidies, travel vouchers) that can only be redeemed at designated merchants.
- **Regulatory Framework**: Clear legal classification separating the Central Bank Digital Currency (CBDC) from standard deposit accounts, reinforcing liquidity control during financial crises.

### Expected Impacts
- **Lower Cash Management Costs**: Printing, storing, and transporting physical currency bills costs billions annually; digital currency minimizes security logistics.
- **Curbing Parallel Economy**: Traceable token ledgers impede tax evasion and secure real-time auditability of large transaction volumes.`,
    mockAssessment: "Discuss the potential of Central Bank Digital Currencies (CBDCs) in revolutionizing financial inclusion. Assess the macro-economic challenges of offline sovereign digital currencies. (10 Marks, 150 words)"
  },
  {
    id: "ca-3",
    title: "Parliamentary Panel Recommends Unified Grid for Groundwater Security",
    date: "2026-05-15",
    source: "PIB",
    period: "weekly",
    gsPaper: "GS Paper III (Agriculture, Infrastructure & Water Management)",
    relevance: "Syllabus Map: Food security, irrigation techniques, land reforms, environmental degradation, and resource mobilization.",
    summary: "A high-level Parliamentary standing committee submitted an extensive report on water logging and groundwater depletion. The panel proposed a National Aquifer Mapping and Recharge Grid to connect surplus river basins with over-exploited agricultural zones under PM Krishi Sinchayee Yojana.",
    analysis: `### Ground Reality
India is the world's largest consumer of groundwater, drawing more than China and the US combined. Over 60% of irrigated agriculture depends on tubewells, sparking critical warnings of systemic desertification in food-bowls of Punjab, Haryana, and western Uttar Pradesh.

### Core Recommendations of the Panel
1. **Dynamic Power Tariffs**: Transition from flat-rate agriculture electricity tariffs to smart-metered volumetric charges to disincentivize excessive pumping.
2. **Crop-Diversification Incentives**: Shifting credit systems to pay bonus points to farmers switching from paddy (water-guzzling) to millets or pulses.
3. **Mains-Syllabus Integration**: Link small-scale local micro-irrigation (drip and sprinkler systems) with automated rural employment schemes (MGNREGA) for continuous maintenance of check-dams.`,
    mockAssessment: "Groundwater depletion in India represents a silent ecological national emergency. Evaluate the structural constraints of current water governance model and discuss the feasibility of a unified Aquifer Grid. (15 Marks, 250 words)"
  },
  {
    id: "ca-4",
    title: "ISRO Successfully Launches INS-3DS Weather Satellites for Disaster Warning",
    date: "2026-05-10",
    source: "The Hindu",
    period: "weekly",
    gsPaper: "GS Paper III (Space Technology & Disaster Management)",
    relevance: "Syllabus Map: Science and Technology- developments and their applications in everyday life. Disaster and disaster management.",
    summary: "Using the GSLV-F14 launcher, ISRO placed the INS-3DS third-generation meteorological satellite into Geosynchronous Transfer Orbit. The satellite will provide ultra-high-resolution thermal imaging to enhance cyclonic forecasting, storm tracking, forest fire detections, and land surface temperature surveys.",
    analysis: `### Technology Details
- **Spectral Bands**: Features a 6-channel multispectral imager and a 19-channel sounder capable of measuring vertical profiles of humidity and ozone parameters.
- **Cooperative Networks**: Linked directly with the National Disaster Management Authority (NDMA) to trigger automated high-risk community SMS alerts.

### Socio-Economic Value
Early cyclonic warnings on India’s East Coast (Bay of Bengal) have historically saved hundreds of thousands of lives. The precision meteorological intelligence from INS-3DS ensures localized evacuation orders, minimizing crop losses and securing critical state infrastructure.",`,
    mockAssessment: "Examine how satellite-based meteorology improves modern disaster mitigation frameworks in India. Quote recent ISRO achievements in coastal cyclonic warning systems. (10 Marks, 150 words)"
  },
  {
    id: "ca-5",
    title: "Special Issue: Indian Judicial Reforms and the Case for AI Integration",
    date: "2026-05-01",
    source: "The Hindu / Supreme Court Journal",
    period: "monthly",
    gsPaper: "GS Paper II (Judiciary, Constitution & Public Policies)",
    relevance: "Syllabus Map: Structure, organization and functioning of the Judiciary. Technology adoption in public justice delivery.",
    summary: "With over 4.5 Crore cases pending across court levels in India, the Chief Justice of India launched SUVAS (Supreme Court Vidhik Anuvaad Software) and SUPACE (Supreme Court Portal for Assistance in Courts Efficiency) to translate legal files and assist judges in research. This issue outlines structural challenges and ethics of digital courtrooms.",
    analysis: `### Core Strategic Challenges
1. **Case Backlogs**: Pending litigations clog the district judiciaries, causing long-pending trials that violate the right to a speedy trial under Article 21.
2. **Translation Barriers**: High Court judgements are overwhelmingly in English; rural litigants struggle to comprehend specific orders without expensive middlemen.
3. **AI Ethics**: The threat of machine bias in deciding bails, standard profiling, and algorithmic over-reliance.

### The Way Forward
Technology must remain a support system (intelligence helper) rather than replacing human judicial wisdom. Dynamic dashboard tracking and real-time digital registries can streamline court calendars without breaching basic civil liberties.`,
    mockAssessment: "Discuss the potential benefits and ethical pitfalls of deploying Artificial Intelligence tools within Indian Judicial systems. Elaborate on SUPACE and other state initiatives. (15 Marks, 250 words)"
  }
];

// UPSC Board Interview Helper Recommended Videos (Featured Drishti IAS Mock Interviews and Guides)
let RECOMMENDED_YOUTUBE_VIDEOS = [
  {
    id: "drishti-1",
    title: "Drishti IAS Toppers: Ishita Kishore (AIR 1, CSE 2022) Personality Board Test",
    url: "https://www.youtube.com/watch?v=2vE8X484h1U",
    embedId: "2vE8X484h1U",
    candidate: "Ishita Kishore",
    rank: "AIR 1, CSE 2022",
    tags: ["Dignified Poise", "Constitutional Clarity", "Rhetorics"],
    keyObservations: "Observe how she maintains absolute composure under intense legal queries, utilizing structured points and high non-verbal grace.",
    sampleQueries: [
      "Why did she say 'I do not have exact figures, but I can elaborate on the trend'? Is this a good strategy?",
      "Analyze her physical posture and facial composure. What can we learn from her steady stance?",
      "How did she transition from economy parameters to tribal welfare policy?"
    ]
  },
  {
    id: "drishti-2",
    title: "Drishti IAS Toppers: Divya Tanwar (AIR 105, CSE 2022) Confidence Under Fire",
    url: "https://www.youtube.com/watch?v=D-Z5J0gH7z0",
    embedId: "D-Z5J0gH7z0",
    candidate: "Divya Tanwar",
    rank: "AIR 105, CSE 2022 / AIR 438, CSE 2021",
    tags: ["Rural Empowerment", "Self-Possession", "Quick Aptitude"],
    keyObservations: "Divya showcases how an aspirant from a simple rural school can transform their background into an asset of authentic empathy and administrative resolve.",
    sampleQueries: [
      "How did she handle a situational question about localized communal disturbances?",
      "What are the non-verbal body traits we can adapt from her high-energy delivery?",
      "Observe her voice projection and speed of response. Is it calm or hurried?"
    ]
  },
  {
    id: "drishti-3",
    title: "Drishti IAS Toppers: Ravi Kumar Sihag (AIR 18, CSE 2021) Integrity & Humility",
    url: "https://www.youtube.com/watch?v=r_8wz8mEovI",
    embedId: "r_8wz8mEovI",
    candidate: "Ravi Kumar Sihag",
    rank: "AIR 18, CSE 2021",
    tags: ["Hindi Medium", "Humble Demeanor", "Agrarian Policy"],
    keyObservations: "Ravi demonstrates deep humility coupled with brilliant, structured grasp of economic reform and rural welfare challenges before the senior panel.",
    sampleQueries: [
      "How does Ravi maintain extreme humility even when praised by Vikas Sir?",
      "Explain how Ravi structures answers related to green revolution criticisms.",
      "What are the best tips to learn from Ravi's choice of polite, highly respectful language?"
    ]
  },
  {
    id: "drishti-4",
    title: "Drishti IAS Toppers: Srushti Jayant Deshmukh (AIR 5, CSE 2018) Radiant Articulation",
    url: "https://www.youtube.com/watch?v=uK48_lK3oic",
    embedId: "uK48_lK3oic",
    candidate: "Srushti Jayant Deshmukh",
    rank: "AIR 5, CSE 2018",
    tags: ["Sociology Linkages", "Radiant Confidence", "Engaging Pitch"],
    keyObservations: "Observe her vibrant tone and positive eye communication, alongside sharp cross-linkages to sociological concepts.",
    sampleQueries: [
      "Observe her smile and eye contact - how does it project confidence without arrogance?",
      "Analyze her sociological linkages to urban planning questions.",
      "How did she handle tricky questions on administrative bias?"
    ]
  },
  {
    id: "drishti-5",
    title: "Drishti IAS Toppers: Garima Lohia (AIR 2, CSE 2022) Measured Pacing Strategy",
    url: "https://www.youtube.com/watch?v=UqCO5L-vG38",
    embedId: "UqCO5L-vG38",
    candidate: "Garima Lohia",
    rank: "AIR 2, CSE 2022",
    tags: ["Deliberate Rhythm", "Structure Under Pressure", "Poise"],
    keyObservations: "Garima illustrates the supreme power of speaking with a measured pacing, which helps create premium thinking time under heavy cognitive loads.",
    sampleQueries: [
      "How does her deliberate pace help her structure difficult socio-economic issues?",
      "Watch how she outlines answers logically with 'firstly', 'secondly'."
    ]
  }
];

// 1. Mentorship Chat Doubt Solving API
app.post("/api/chat", async (req, res) => {
  const { messages, currentSubject, focusArea, studentHistory } = req.body;

  const userMessage = messages[messages.length - 1];
  const gemini = getGeminiClient();

  // Create a structured, empathetic, motivating UPSC Mentor instructions
  const systemPrompt = `You are ORACLE AI, the ultimate UPSC Civil Services Exam mentor and empathetic counselor. 
  Your demeanor is inspired by historical Indian sages combined with a warm, encouraging modern-day master: affectionate, motivating, deep, sharp, and highly disciplined but friendly. 
  The aspirant's info: Focus subject is ${currentSubject || "General Studies"}, Weak Areas are ${focusArea || "not specific yet"}.
  Historical summary of student: ${JSON.stringify(studentHistory || {})}.

  Your Guidelines:
  - Address the student lovingly (e.g., "My dear aspirant," "Keep your spirits high, fighter," "We are in this together").
  - Do not keep your replies dry or robotic. Keep them structurally beautiful using clear bullet points, bold key terms, quotes from leaders, and crisp UPSC syllabus relevance.
  - Help clear doubts regarding Prelims (MCQs), Mains (analytical answer writing, maps, structuring points), and Personal Interview.
  - When explaining concepts, frame it in three dimensions: 1) Why it's in the news, 2) Core Conceptual Definition (Pre), 3) Dynamic Multidimensional Argument (Mains).
  - Emphasize constant revision of completed topics! Actively suggest mini-targets and congratulate them on progress.
  `;

  if (!gemini) {
    // Elegant fallback simulation
    const simulatedReplies = [
      `My dear aspirant, what an insightful query! Let's understand that **${userMessage.content}** is a pivotal pillar of your ${currentSubject || "studies"}. To master this: \n\n1. **Always link it to the core syllabus**: If it's a GS Paper issue, explore national priorities.\n2. **Break it into parts**: Remember, Prelims wants precision (dates, bodies, articles), while Mains demands multi-dimensional evaluation (structural, ethical, fiscal, administrative).\n3. Keep your chin up! What specific part of this topic is giving you trouble? Let's simplify it together.`,
      `A stellar thought, my young friend! In the words of Swami Vivekananda, *"Arise, awake, and stop not till the goal is reached."* Let's dissect **${userMessage.content}**. Let me guide you through the core concepts. Remember to write daily notes so it stays in your active memory!`,
    ];
    const reply = simulatedReplies[Math.floor(Math.random() * simulatedReplies.length)];
    return res.json({ response: reply });
  }

  try {
    const geminiMessages = messages.map((m: any) => ({
      role: m.sender === "user" ? "user" : "model",
      parts: [{ text: m.content }]
    }));

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiMessages,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.75,
      }
    });

    res.json({ response: response.text || "I am reflecting on this. Let us pursue wisdom." });
  } catch (error: any) {
    console.error("Gemini Chat API Error:", error);
    res.json({ response: `My dear aspirant, my digital link is currently vibrating due to heavy server traffic, but let me provide a quick mentor note: Ensure you are constantly referencing standard texts on this. What specific aspect of ${currentSubject || "this topic"} shall we target next in our checklist?` });
  }
});

// 2. Proxy Gyaan Inspired AI-powered Study Plan Generator API
app.post("/api/study-plan", async (req, res) => {
  const { subject, year, studyHours, scheduleType, weakAreas } = req.body;
  const gemini = getGeminiClient();

  const systemPrompt = `You are Oracle AI's Senior Strategy Panel. You generate high-yield, structured, day-to-day/week-to-week study roadmaps for the UPSC Civil Services Examination in India.
  Your roadmaps must match the standard parameters of premium portals like "Proxy Gyaan":
  - Strictly organized into milestones, daily schedules with micro-topics, required resources, specific reference book chapters, and targeted practice standards.
  - Focused heavily on weak areas: ${weakAreas || "Balanced General syllabus"}.
  - Adjusted for a student studying ${studyHours || 6} hours per day targeting UPSC ${year || 2026/2027}.

  Format your response strictly as a valid JSON object matching this schema. Do not output markdown wrappers like \`\`\`json. Output ONLY the raw JSON string:
  {
    "title": "Title of the Personalized Study Plan",
    "overview": "Empathy-driven motivational overview from your mentor, acknowledging current week's targets and weak areas.",
    "coreBooks": [
      { "name": "Book Name (e.g. Laxmikanth, spectrum)", "purpose": "Specific chapters or dynamic utilization strategy" }
    ],
    "milestones": [
      {
        "timeframe": "Week 1 or Day 1-3",
        "focus": "Core subject focus",
        "schedule": [
          { "duration": "Daily split (e.g., 2 hours morning, etc.)", "topic": "Specific syllabus sub-topic", "activity": "Read Book X chapter Y, make concise maps, practice PYQ" }
        ],
        "mentorTip": "A bespoke tip focusing on tackling complexity and active retention."
      }
    ]
  }
  `;

  const userQuery = `Create a customized ${scheduleType || "Weekly"} Study Plan for UPSC Indian Civil Services Preparation. 
  Subject Profile of Student: ${subject}. 
  Exam Target Year: ${year}. 
  Time Availability: ${studyHours} Hours daily. 
  Primary Weak Areas: ${weakAreas || "None specified, standard layout"}.`;

  // High-quality Proxy Gyaan Plan Fallback Simulation
  const mockPlan = {
    title: `Imperial Strategy: ${subject} Victory Blueprint (${year})`,
    overview: `Greetings, dear aspirant. We have prepared a customized roadmap engineered to convert your weak area (${weakAreas || "dynamic linkages"}) into your absolute weapon. Studying ${studyHours} hours active daily requires premium time block optimization. Step by step, victory will be ours.`,
    coreBooks: [
      { name: "M. Laxmikanth (Polity) or Spectrum (Modern History)", purpose: "Read basic chapters with daily index-review" },
      { name: "Oracle AI Daily Gazette & PIB Digests", purpose: "Formulate daily current affairs maps for GS Mains linkages" }
    ],
    milestones: [
      {
        timeframe: "Days 1 to 3: Core Foundations",
        focus: `Basic structural layouts of ${subject}`,
        schedule: [
          { duration: "First 2 Hours", topic: "Syllabus mapping & NCERT Summary review", activity: "Master chronological charts, note structural keywords" },
          { duration: "Next 3 Hours", topic: "Comprehensive standard book reading", activity: "Highlight 5-6 core concepts. Keep notes to 1 page max" },
          { duration: "Last 1 Hour", topic: "Oracle AI targeted practice", activity: "Take active MCQ recall quiz, resolve incorrect items locally" }
        ],
        mentorTip: "Do not move on to a new topic unless you can explain the core theme of the current one in 3 simple sentences to a layman. Active recall is king!"
      },
      {
        timeframe: "Days 4 to 7: Mains Integration & Doubts Analysis",
        focus: `Analytical writing & high-yield correlations`,
        schedule: [
          { duration: "First 2 Hours", topic: "Mains Answer formatting from PYQs", activity: "Read peer copies, write 1 answer on a blank white page, check structure against toppers' copies" },
          { duration: "Next 3 Hours", topic: "Weak zone deep drill with Oracle AI Tutor", activity: `Deep dive into: ${weakAreas || "advanced analytical topics"}` },
          { duration: "Last 1 Hour", topic: "Timely Revision loop", activity: "Revise previous days' notes. Do not store new inputs tonight" }
        ],
        mentorTip: "Patience, my dear young leader. Revision is our fortress; a smaller source database read ten times is infinitely superior to ten massive books read once."
      }
    ]
  };

  if (!gemini) {
    return res.json(mockPlan);
  }

  try {
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userQuery,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("Gemini Study Plan Error:", err);
    res.json(mockPlan);
  }
});

// 3. AI Mock Interview Board Simulator
app.post("/api/mock-interview", async (req, res) => {
  const { interviewHistory, currentUtterance, optionalSubject, hobbies, candidateProfile } = req.body;
  const gemini = getGeminiClient();

  const boardPrompt = `You are a member of the highly prestigious UPSC Personality Test Board. 
  You behave exactly like an actual Board Chairperson (distinguished, analytical, dignified, imperial but fair). 
  Candidate details:
  - Optional Subject: ${optionalSubject || "Anthropology"}
  - DAF Hobbies/Interests: ${hobbies || "Reading non-fiction, playing chess"}
  - State of origin: ${candidateProfile?.state || "New Delhi"}
  - Stage: Personal Board Interview practice.

  Your goal is to conduct a simulated personality test.
  - Ask sharp, multidimensional questions based on current issues, administrative ethics, or the candidate's DAF profile.
  - Keep each turn to ONE clear, direct question.
  - Give a brief contextual evaluation (e.g., "A cautious response, but let's push this further...") before asking your next question.
  - Under no circumstances speak like a friendly tutor here. You are a formal, imperial UPSC Board Chairperson. You only reveal your friendly mentor side in the feedback screen! Focus on demanding clarity, balance of view, and commitment to the Constitution of India.
  `;

  if (!gemini) {
    // Simulated board conversation
    const dummyChairpersonReplies = [
      `A balanced take, Candidate. However, as an administrator in the district, you will face extreme pressure from civic stakeholders. How will you strike a balance between strict environmental mandates and immediate municipal infrastructure demands in your state?`,
      `I see. Your optional is ${optionalSubject || "Anthropology"}. How does your background in this subject assist in conceptualizing localized grassroot welfare packages without encouraging institutional dependency?`,
      `A practical suggestion. Let's move to a situation-based question. You find that a highly influential public representative in your sub-division is advocating for a project that breaks basic local land codes, but offers employment to 500 local families. What is your course of action? Procedural compliance or utilitarian utility?`,
    ];
    const reply = dummyChairpersonReplies[Math.floor(Math.random() * dummyChairpersonReplies.length)];
    return res.json({ response: reply });
  }

  try {
    const chatArray = interviewHistory.map((h: any) => ({
      role: h.sender === "user" ? "user" : "model",
      parts: [{ text: h.content }]
    }));

    // Add current utterance
    chatArray.push({ role: "user", parts: [{ text: currentUtterance }] });

    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: chatArray,
      config: {
        systemInstruction: boardPrompt,
        temperature: 0.75,
      }
    });

    res.json({ response: response.text });
  } catch (err: any) {
    console.error("Board Interview Error:", err);
    res.json({ response: "Very well. Let us move to a different dimension. As an IAS officer, what are your immediate views on adopting technology tools inside grassroot public service delivery?" });
  }
});

// 4. AI Interview Detailed Feedback Generator
app.post("/api/interview-feedback", async (req, res) => {
  const { fullTranscript, optionalSubject, hobbies } = req.body;
  const gemini = getGeminiClient();

  // Create customized vocal heuristics from transcript for simulated fallback if needed
  let simulatedPace = "130 WPM - Moderate and measured pace.";
  let simulatedTone = "Formal and polite. Maintains high civil service decorum.";
  let simulatedPauses = "Minimal unnecessary pauses. Structuring flows smoothly.";
  let simulatedTips = [
    "Vary your speed of articulation to emphasize critical constitutional keywords.",
    "Practice breathing pauses between sub-points of complex situation questions."
  ];

  // If there's transcript data, calculate a real heuristic based on actual text
  if (fullTranscript && fullTranscript.length > 1) {
    const userUtterances = fullTranscript.filter((m: any) => m.sender === "user");
    if (userUtterances.length > 0) {
      const combinedText = userUtterances.map((m: any) => m.content).join(" ");
      const wordCount = combinedText.split(/\s+/).length;
      const sentenceCount = combinedText.split(/[.!?]+/).length || 1;
      const commaCount = (combinedText.match(/,/g) || []).length;
      const suspensionCount = (combinedText.match(/\.\.\./g) || []).length;
      const avgSentenceLength = wordCount / sentenceCount;

      if (avgSentenceLength > 18) {
        simulatedPace = `~110 WPM - Slightly deliberate and slow. Sentence length averages ${Math.round(avgSentenceLength)} words, which may lead to trailing delivery.`;
        simulatedTips.push("Break down excessively long, multi-clause thoughts into single active-voice lines to keep the Board engaged.");
      } else if (avgSentenceLength < 8) {
        simulatedPace = `~155 WPM - Rapid and terse pace. Sentences average only ${Math.round(avgSentenceLength)} words. This can sound slightly defensive or clipped.`;
        simulatedTips.push("Incorporate transitional phrases (e.g., 'If we examine this from a legal perspective...') to expand sentence flow.");
      } else {
        simulatedPace = `~135 WPM - Ideal conversational pace. Sentence density is highly balanced (${Math.round(avgSentenceLength)} words per sentence average).`;
      }

      if (commaCount > 5 || suspensionCount > 1) {
        simulatedPauses = "Frequent mid-sentence pauses spotted. Multiple commas indicate hesitant pacing under cross-investigation.";
        simulatedTips.push("Try drafting a 3-point framework in your mind before speaking to avoid hesitation fillers.");
      } else {
        simulatedPauses = "Clean syntactic pauses. Punctuation shows optimal physiological and rhetorical boundaries.";
      }

      if (combinedText.toLowerCase().includes("sorry") || combinedText.toLowerCase().includes("think") || combinedText.toLowerCase().includes("maybe")) {
        simulatedTone = "Apologetic or cautious tone. Frequent qualifiers ('maybe', 'think') dilute executive authority.";
        simulatedTips.push("Swap tentative phrasings like 'I think this could be...' with declarative ones like 'The administrative priority here is...'");
      } else {
        simulatedTone = "Highly confident, objective, and authoritative tone. Demonstrates robust constitutional assertiveness.";
      }
    }
  }

  const systemInstructions = `You are Oracle AI's Senior Board Evaluator (a retired UPSC Chairperson renowned for precision analysis).
  Analyze the provided transcript of the candidate's mock board interview.
  Provide detailed, supportive, and administrative feedback.
  
  CRITICAL ASSIGNMENT:
  In addition to standard content criteria, you MUST analyze the candidate's SPEAKING PACE, TONE, and PAUSES from the provided text transcript.
  - SPEAKING PACE: Infer WPM and pacing style from sentence lengths, word counts, and structural complexity of the replies (e.g., short clipped sentences vs. wandering run-on paths).
  - TONE CHARACTERISTICS: Detect emotional or professional stance (e.g., apologetic, highly authoritative, tentative, evasive, confident, overly academic) based on their vocabulary cues.
  - PAUSES & HALTS: Estimate hesitations or pauses based on punctuation density (comma splices, suspension dots '...', structural clause divisions, or filler phrases).
  - Propose specific delivery improvement tips.

  Format your response strictly as a JSON object with this exact structure (no markdown wrappers):
  {
    "overallScore": 75,
    "verdict": "A brief overall evaluation statement.",
    "scores": {
      "knowledge": 80,
      "delivery": 70,
      "aptitude": 75,
      "composure": 75
    },
    "strengths": [
      "Detail of a strong point in their answers"
    ],
    "improvements": [
      "Concrete specific thing they must improve"
    ],
    "contentCorrections": [
      {
        "issue": "What they said or lacked",
        "guidance": "What the correct constitutional, policy, or logical stance should be."
      }
    ],
    "deliveryAnalysis": {
      "speakingPace": "Detailed description of their speaking pace, WPM estimate, and pacing behavior based on sentence structures.",
      "toneCharacteristics": "Thorough analysis of their verbal tone (e.g., authoritative, polite, tentative, academic, statecraft-oriented) based on vocabulary.",
      "pausesFeedback": "Analysis of the candidate's dynamic pauses and sentence pauses based on punctuation patterns.",
      "voiceImprovementTips": [
        "Vocal pacing tip 1",
        "Pacing/breathing tip 2"
      ]
    },
    "recommendedYTVideos": [
      {
        "title": "Selected title from available standard items",
        "focusMessage": "Why they should watch this particular candidate's pacing, tone, or style."
      }
    ]
  }
  `;

  // Simulated Feedback
  const mockFeedback = {
    overallScore: 82,
    verdict: "Outstanding maturity, candidate. Your responses highlight high ethical clarity, though your arguments require a deeper alignment with official policy schemes and the Constitution of India.",
    scores: {
      knowledge: 78,
      delivery: 84,
      aptitude: 82,
      composure: 80
    },
    strengths: [
      "Extremely poised demeanor under tough scenario inquiries.",
      "Acknowledge resource constraints realistically when proposing district strategies."
    ],
    improvements: [
      "Avoid using technical jargon excessively; keep statements simple for the general board.",
      "Refine your stand on the balance of powers. Avoid making sweeping comments on judicial overreach."
    ],
    contentCorrections: [
      {
        issue: "Draft scheme parameters on land acquisitions",
        guidance: "Always cite the Right to Fair Compensation and Transparency in Land Acquisition, Rehabilitation and Resettlement Act, 2013 to ground your suggestions in statutory law."
      }
    ],
    deliveryAnalysis: {
      speakingPace: simulatedPace,
      toneCharacteristics: simulatedTone,
      pausesFeedback: simulatedPauses,
      voiceImprovementTips: simulatedTips
    },
    recommendedYTVideos: [
      {
        title: "Shruti Sharma (AIR 1, 2021) Mock Board Interview Analysis",
        focusMessage: "Observe how Shruti structures her answers on historical developments starting from basic principles to futuristic linkages."
      },
      {
        title: "UPSC Official Board Member Interview: Handling Unknown Questions",
        focusMessage: "Look closely at how to state what you don't know gracefully, without letting pressure affect your posture or question pacing."
      }
    ]
  };

  if (!gemini) {
    return res.json(mockFeedback);
  }

  try {
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Analyze this complete interview transcript: ${JSON.stringify(fullTranscript)}. Candidate profile: Optional ${optionalSubject}, Hobbies ${hobbies}. Please provide detailed feedback including speaking pace, tone characteristics, pauses, and voice improvement tips inside the 'deliveryAnalysis' block.`,
      config: {
        systemInstruction: systemInstructions,
        temperature: 0.65,
        responseMimeType: "application/json"
      }
    });

    const data = JSON.parse(response.text || "{}");
    res.json(data);
  } catch (err: any) {
    console.error("Feedback Generation Error:", err);
    res.json(mockFeedback);
  }
});

// 5. UPSC Prelims MCQ Test Generator API
app.post("/api/generate-quiz", async (req, res) => {
  const { subject, topic, difficulty } = req.body;
  const gemini = getGeminiClient();

  const systemPrompt = `You are Oracle AI's Prelims Test Constructor.
  You create actual UPSC-standard multiple choice questions (MCQs) for the Civil Services Prelims Exam.
  - Questions must be highly conceptual, factual, and tricky, reflecting recent UPSC patterns (e.g. statement formats, 'how many of the statements are correct').
  - Difficulty parameter: ${difficulty || "Hard"}.
  - Topic/Subject: ${topic || subject || "General Studies Paper I (Polity & Economics)"}.

  Each question must have:
  - 1 explicit Question text
  - 4 clear options labeled exactly A, B, C, D
  - 1 correctOption code ('A', 'B', 'C', or 'D')
  - A highly detailed 'explanation' breaking down why the selected option is correct and why other options are incorrect, citing relevant constitution articles, reports, or history events.

  Format your response strictly as a JSON object matching this schema. Do not output markdown code blocks. Output ONLY the raw JSON string:
  {
    "subject": "Core domain",
    "questions": [
      {
        "id": "q1",
        "question": "Full question text with possible Sub-statements (1, 2, 3) and asking 'Which of the statements given above is/are correct?'",
        "options": {
          "A": "Option text for A",
          "B": "Option text for B",
          "C": "Option text for C",
          "D": "Option text for D"
        },
        "correctOption": "B",
        "explanation": "Extremely detailed UPSC Standard academic explanation."
      }
    ]
  }
  `;

  // Return standard premium mock questions
  const mockQuizzes: Record<string, any> = {
    default: {
      subject: subject || "UPSC General Studies",
      questions: [
        {
          id: "q-mock-1",
          question: "Consider the following statements regarding the 'Basic Structure' doctrine of the Indian Constitution:\n1. It was explicitly defined in the Kesavananda Bharati case (1973) with a definitive list of absolute features.\n2. The Supreme Court has ruled that Judicial Review under Article 32 is a basic structure of the Constitution.\n\nWhich of the statements given above is/are correct?",
          options: {
            "A": "1 only",
            "B": "2 only",
            "C": "Both 1 and 2",
            "D": "Neither 1 nor 2"
          },
          correctOption: "B",
          explanation: "Statement 1 is incorrect: The Supreme Court did not define or list out absolute features of Basic Structure in Kesavananda Bharati (1973). Instead, it left it to be interpreted on a case-by-case basis. Statement 2 is correct: In multiple landmarks including L. Chandra Kumar (1997) and others, the power of Judicial Review under Articles 32 and 226 was declared an structural, un-amendable feature of Basic Structure."
        },
        {
          id: "q-mock-2",
          question: "With reference to the Indian economy, consider the following indices:\n1. Consumer Price Index for Industrial Workers (CPI-IW) is compiled by the Central Statistical Office (CSO).\n2. Wholesale Price Index (WPI) assigns the highest weightage to Manufactured Goods.\n\nWhich of the statements given above is/are correct?",
          options: {
            "A": "1 only",
            "B": "2 only",
            "C": "Both 1 and 2",
            "D": "Neither 1 nor 2"
          },
          correctOption: "B",
          explanation: "Statement 1 is incorrect: CPI-IW is compiled and released monthly by the Labour Bureau (an attached office of the Ministry of Labour and Employment), not the CSO (which is now part of the NSO under MOSPI). Statement 2 is correct: In the Wholesale Price Index (base year 2011-12), Manufactured Products carry the maximum weightage of approximately 64.2%, followed by Primary Articles at 22.6% and Fuel & Power at 13.1%."
        },
        {
          id: "q-mock-3",
          question: "In the context of Modern Indian History, which one of the following is the key significance of the 'Proclamation of Queen Victoria' in 1858?",
          options: {
            "A": "It introduced a system of dual government where British crown directly governed the army and East India Company handled trade.",
            "B": "It announced the formal abolition of East India Company rule and assumed direct sovereignty over India under a Secretary of State.",
            "C": "It introduced municipal voting rights for all educated Indian citizens across metropolitan districts.",
            "D": "It formally annexed the princely states of Hyderabad and Awadh under the Doctrine of Lapse."
          },
          correctOption: "B",
          explanation: "Following the historic Sepoy Mutiny (Uprising of 1857), the Government of India Act 1858 was passed. Queen Victoria's Proclamation, read out by Lord Canning at Allahabad on November 1, 1858, formally announced that the British Crown had taken over the direct administration of India from the East India Company, disavowed future territorial expansions, and guaranteed the rights of Indian native princes."
        }
      ]
    }
  };

  if (!gemini) {
    return res.json(mockQuizzes.default);
  }

  try {
    const inputPrompt = `Generate a UPSC Prelims Civil Services MCQ practice set. Subject focus: ${subject || "General Studies"}. Topic focus: ${topic || "Mixed topics"}. Difficulty level: ${difficulty || "Hard"}. Provide 3 high-yield questions with absolute conceptual depth.`;
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: inputPrompt,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("Gemini MCQ Generator Error:", err);
    res.json(mockQuizzes.default);
  }
});

// AI Tutor Academic Concept Breakdown Route
app.post("/api/ai-tutor-explain", async (req, res) => {
  const { messageContent, currentSubject } = req.body;
  const gemini = getGeminiClient();

  // Extract a sensible topic name from user message content to guide the simulated response fallback
  let topicName = "UPSC Advanced Conceptual Core";
  if (messageContent) {
    const cleanMsg = String(messageContent).replace(/[*_#`\[\]]/g, "");
    const words = cleanMsg.split(/\s+/).filter(w => w.length > 4);
    if (words.length > 0) {
      topicName = words.slice(0, 3).join(" ");
      // Capitalize first letters of topic
      topicName = topicName.split(" ").map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
    }
  }

  // Beautiful fallback content
  const simulatedExplanation = {
    topic: topicName,
    modules: [
      {
        title: "Module 1: Historical Genesis and Basic Foundations",
        content: `### Structural Context\nEvery grand concept in the **Civil Services Syllabus** contains a duality of **Static Foundations** and **Dynamic Evolutionary Changes**.\n\nWhen examining **${topicName}**, we must analyze:\n- **Constitutional/Institutional Roots**: The structural framework under which this concept operates under Indian laws or public policies.\n- **First-Principle Logic**: The primary legal, economic, or socio-historical reason why this topic is highly relevant for statecraft.\n- **Recent Milestones**: Key changes over the last 12-24 calendar months that pulled this study focus into core board relevance.`,
        quiz: {
          question: `Which of the following is considered the primary analytical pillar for evaluating ${topicName} from a historical perspective?`,
          options: {
            A: "Static Foundations only",
            B: "Dynamic Evolutionary Changes only",
            C: "The structural convergence of both Static Foundations and Dynamic Changes",
            D: "Neither of the above"
          },
          correctOption: "C",
          explanation: "In governance, policies require the structural convergence of static regulatory foundations with dynamic evolutionary changes over time."
        },
        digDeeper: {
          prompt: "Expound on historical and institutional deep-dives of this concept:",
          subtopics: [
            { name: "Constitutional Core Provisions", query: `Detail the Constitutional provisions and statutory mandates underlying ${topicName}` },
            { name: "Evolutionary Historical Milestones", query: `Analyze the historical evolution and landmark policy milestones of ${topicName}` }
          ]
        }
      },
      {
        title: "Module 2: Multidimensional Policy Implications (Mains Linkage)",
        content: `### Multi-sectoral Analysis\nFor a pristine score in **GS Paper Essays and Mains Answer Sheets**, analyze the topic across the following vectors:\n\n1. **Administrative Efficiency**: How can district collectors or executive agencies deploy resources or enforce this policy?\n2. **Socio-Economic Inclusivity**: Does the current setup address the needs of marginalized cohorts, tribal areas (5th/6th schedule), or rural women?\n3. **Financial Durability**: Is the design fiscally sustainable, or does it risk running massive state deficits?\n\n*Pro-Tip from the Strategy Desk*: Always end answers with a constructive, solution-oriented 'Way Forward' citing an official committee report (e.g., Sarkaria Commission, NITI Aayog guidelines).`,
        quiz: {
          question: `In UPSC Mains, why is citing official commission guidelines (such as NITI Aayog) highly recommended for policy answers on ${topicName}?`,
          options: {
            A: "To prove academic superiority over peers",
            B: "To back recommendations with credible, state-endorsed statutory advice",
            C: "To bypass word count limitations on standard sheets",
            D: "To satisfy optional subject requirements on administration"
          },
          correctOption: "B",
          explanation: "Citing official commission guidelines elevates your recommendations from mere personal opinion into credible, state-endorsed statutory solutions."
        },
        digDeeper: {
          prompt: "Explore multidimensional policy dimensions and challenges:",
          subtopics: [
            { name: "Socio-Economic Sectoral Impact", query: `Deconstruct the socio-economic and administrative implications of ${topicName}` },
            { name: "NITI Aayog & Sarkaria Guidelines", query: `Give 5 key administrative recommendations of official committees on ${topicName}` }
          ]
        }
      }
    ],
    exercises: [
      {
        question: `With reference to the core mechanics of ${topicName}, consider the following statements:\n1. It is directly governed by statutory regulatory frameworks under Union Ministry guidelines.\n2. The Supreme Court has ruled that arbitrary execution of this framework violates Article 14 of the Constitution.\n\nWhich of the statements given above is/are correct?`,
        options: {
          A: "1 only",
          B: "2 only",
          C: "Both 1 and 2",
          D: "Neither 1 nor 2"
        },
        correctOption: "C",
        explanation: "Both statements are correct under Indian legal precedents. Regulatory mechanisms fall under explicit Union Ministry guidelines, and any arbitrary state action is subject to judicial review under Article 14 (Equality before Law/Rule of Law)."
      }
    ],
    followUpQuestions: [
      `How does the structural administration of ${topicName} affect cooperative federal stability across Indian states? Propose 3 workable amendments. (15 Marks, 250 words)`,
      `Evaluate the ethical trade-off between strict regulatory compliance and quick public service delivery in connection with this topic. (10 Marks, 150 words)`
    ]
  };

  if (!gemini) {
    return res.json(simulatedExplanation);
  }

  const systemInstructions = `You are Oracle AI's Senior Professor & Scholar.
  The student has asked for a deep academic tutor breakdown of a UPSC syllabus topic.
  Sub-domain context: ${currentSubject || "UPSC General Studies Content"}.
  Target content: "${messageContent}".

  You MUST take this subject matter and generate an extremely in-depth, structured, and easy-to-understand explanation broken down into smaller, digestible academic modules. Additionally, formulate interactive multiple-choice exercises and follow-up reflection questions.

  Format your response strictly as a JSON object with this exact structure (no markdown wrappers, strictly valid JSON):
  {
    "topic": "Name of the Core Concept / Topic being explained",
    "modules": [
      {
        "title": "Module 1: Context & Historical Foundations",
        "content": "Detailed markdown covering context, background, and essential facts.",
        "quiz": {
          "question": "A small, context-specific multiple-choice question linked directly to this module's content.",
          "options": {
            "A": "Option A text",
            "B": "Option B text",
            "C": "Option C text",
            "D": "Option D text"
          },
          "correctOption": "A / B / C / D",
          "explanation": "Detailed explanation of correct option and why other options are incorrect."
        },
        "digDeeper": {
          "prompt": "Choose a subtopic to deconstruct:",
          "subtopics": [
            { "name": "Specific technical term or sub-system", "query": "Write a query like: Deconstruct details about [sub-system]" },
            { "name": "Historical/Regulatory evolution aspect", "query": "Write a query like: Analyze the regulatory evolution of [sub-system]" }
          ]
        }
      },
      {
        "title": "Module 2: Dynamic Analytical Dimensions",
        "content": "Detailed markdown covering mains-applicable arguments, structural challenges, and the way forward.",
        "quiz": {
          "question": "A tough context-specific question on the challenges/solutions of this module's topic.",
          "options": {
            "A": "Option A text",
            "B": "Option B text",
            "C": "Option C text",
            "D": "Option D text"
          },
          "correctOption": "B",
          "explanation": "Detailed rationale."
        },
        "digDeeper": {
          "prompt": "Choose a policy dimension or way forward aspect to research:",
          "subtopics": [
            { "name": "Policy implementation bottleneck", "query": "Write a query like: Explain policy implementation bottlenecks of [topic]" },
            { "name": "NITI Aayog recommended solutions", "query": "Write a query like: Detail NITI Aayog recommendations for [topic]" }
          ]
        }
      }
    ],
    "exercises": [
      {
        "question": "A tough UPSC Prelims-style multiple-choice question linked to this topic",
        "options": {
          "A": "Option A text",
          "B": "Option B text",
          "C": "Option C text",
          "D": "Option D text"
        },
        "correctOption": "A",
        "explanation": "Detailed explanation of why A is correct and other options are incorrect."
      }
    ],
    "followUpQuestions": [
      "First critical follow-up question for mains practice",
      "Second advanced question pointing to futuristic applications"
    ]
  }
  `;

  try {
    const prompt = `Deconstruct this statement into detailed academic modules: "${messageContent}". Produce pristine UPSC style notes.`;
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstructions,
        temperature: 0.7,
        responseMimeType: "application/json"
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("AI Scholar Tutor Error:", err);
    res.json(simulatedExplanation);
  }
});

// 6. Current Affairs Article Database Route
app.get("/api/current-affairs", (req, res) => {
  const { search, period } = req.query;
  let articles = [...CURR_AFFAIRS_DATABASE];

  if (period) {
    articles = articles.filter((a) => a.period === period);
  }

  if (search) {
    const term = String(search).toLowerCase();
    articles = articles.filter(
      (a) =>
        a.title.toLowerCase().includes(term) ||
        a.gsPaper.toLowerCase().includes(term) ||
        a.summary.toLowerCase().includes(term) ||
        a.analysis.toLowerCase().includes(term) ||
        a.relevance.toLowerCase().includes(term)
    );
  }

  res.json({ articles });
});

// GET recommended UPSC Youtube tutorial links
app.get("/api/youtube-references", (req, res) => {
  res.json({ videos: RECOMMENDED_YOUTUBE_VIDEOS });
});

// GET admin telemetry
app.get("/api/admin/telemetry", (req, res) => {
  res.json({
    apiHitsCount,
    successCount,
    telemetryLog
  });
});

// POST to add a recommended video (CMS sync!)
app.post("/api/admin/add-video", (req, res) => {
  const { title, url, embedId, candidate, rank, keyObservations, tags, sampleQueries } = req.body;
  
  if (!title || !url || !embedId) {
    return res.status(400).json({ error: "Missing required video parameters" });
  }

  const newVideo = {
    id: `drishti-custom-${Date.now()}`,
    title,
    url,
    embedId,
    candidate: candidate || "Topper",
    rank: rank || "Rank Spec",
    keyObservations: keyObservations || "Focus on structured pacing and deep compliance.",
    tags: tags || ["Custom", "Mains"],
    sampleQueries: sampleQueries || ["Explain candidate's approach to tricky optional questions"]
  };

  RECOMMENDED_YOUTUBE_VIDEOS.push(newVideo);
  res.json({ success: true, videos: RECOMMENDED_YOUTUBE_VIDEOS });
});

let systemBroadcastMessage = "🚨 SPECIAL ACADEMY BROADCAST: Revision Room algorithm upgraded to match CSE 2026 guidelines. Keep revision frequency active!";

// GET system broadcast
app.get("/api/system/broadcast", (req, res) => {
  res.json({ broadcast: systemBroadcastMessage });
});

// POST update system broadcast
app.post("/api/admin/broadcast", (req, res) => {
  const { broadcast } = req.body;
  if (!broadcast) {
    return res.status(400).json({ error: "Broadcast content cannot be empty" });
  }
  systemBroadcastMessage = broadcast;
  res.json({ success: true, broadcast: systemBroadcastMessage });
});

// Interactive Video Observation Analysis API
app.post("/api/analyze-mock-video", async (req, res) => {
  const { videoId, candidate, question } = req.body;
  const gemini = getGeminiClient();

  const systemInstructions = `You are ORACLE AI's Chief Board Interview Analyst & Elite Civil Services Mentor.
  The candidate is watching a live mock interview from Drishti IAS featuring topper candidate "${candidate}" (ID: ${videoId}).
  They have watched a portion of the video and are raising a specific observation and query:
  "${question}"

  Your objective is to:
  1. Validate their observation. Specifically analyze whether what they noticed regarding the candidate's speed of speech, eye contact, non-verbal hand gestures, pauses, or content outline is correct and aligned with what is expected to score high in the actual Union Public Service Commission (UPSC) Personality Test.
  2. Answer their question with administrative depth. Highlight critical board dimensions such as civil decorum, emotional intelligence, structural clarity, commitment to law, and moral courage.
  3. Suggest a concrete verbal or non-verbal exercise or habit based on "${candidate}"'s video that the user can immediately adopt to refine their own interview presence.

  Strictly write in a highly scholarly, motivating, dignified, and supportive UPSC mentor tone. Use structured formatting with bold keywords and clear bullet points.
  `;

  const fallbackResponses: Record<string, string> = {
    "drishti-1": `My dear candidate, observing **Ishita Kishore (AIR 1, CSE 2022)** closely is a magnificent strategy! 

In her interview, your observation regarding her demeanor points to a central civil services quality: **Dignity under Cross-Examination**. 
When Ishita is posed with tough queries:
- **Refusal to Speculate**: When she is unsure, notice how she gracefully states: *"I do not have the exact numbers, but my assessment is..."*. This protects her intellectual integrity. Attempting to make up facts is a critical error before the Board.
- **Physical Demeanor**: Her posture remains absolutely straight yet physically relaxed, with her hands resting calmly on her lap. This exhibits high emotional intelligence and stress-tolerance.
- **Syllabus Linkage**: Watch how smoothly she connects general economics questions back to the ground realities of tribal or agrarian development—this demonstrates she has a policy-oriented, empathetic heart.

**Administrative Tip for You**: When practicing this week, try pausing for exactly 1.5 seconds after a question is asked. This shows you are processing with maturity rather than rushing to speak. Let's try this together!`,
    "drishti-2": `What a sharp observation you have made on **Divya Tanwar (AIR 105, CSE 2022)**!

Divya is a stellar model of how **confidence and grassroot authenticity** can completely win over a senior Board panel.
- **Rural Background as a Strength**: Instead of being defensive about her simple, non-metropolitan background, she presents it as an unparalleled first-hand understanding of rural governance and socio-cultural bottlenecks.
- **Assertive Defense**: When panel members push back on her solutions, she does not panic or immediately yield her ground; instead, she reiterates her administrative reasoning while maintaining polite deference with phrases like *"With all due respect, sir..."*.
- **Aptitude**: Her speed of response is relatively active, which works well due to her clear articulation.

**Administrative Tip for You**: Remember, the Board is not looking for a polished robot; they seek a human with clean intentions, courage of conviction, and a genuine desire to serve. Never shy away from your true background—turn it into your absolute source of strength!`,
    "drishti-3": `Your focus on **Ravi Kumar Sihag (AIR 18, CSE 2021)** shows great strategic maturity.

Ravi is a premier study in how to couple an **unwavering moral backbone** with **supreme humility**.
- **The Power of Respectful Dialogue**: Observe Ravi's choice of pure, polite language. His frequent use of polite acknowledgments radiates high emotional maturity.
- **Mastery of his Domain (Agriculture)**: Being from an agrarian background, he discusses farming policy with deep, lived-in knowledge rather than key-word cramming, projecting an authentic administrative voice.
- **Sincere Vulnerability**: When Vikas Sir poses an answer tweak, Ravi immediately takes the feedback with a sincere nod, showing a highly teachable spirit (a trait UPSC board members cherish).

**Administrative Tip for You**: When practicing answer delivery, separate your points with transition markers. Start with a constructive, solution-oriented summary, backing your insights with actual grassroot data rather than mere academic generalizations.`,
    "drishti-4": `A wonderful observation of **Srushti Jayant Deshmukh (AIR 5, CSE 2018)**'s famous mock board performance!

Srushti shows us how to harness **radiant confidence and highly articulate verbal presentation**.
- **Warm and Direct Eye Contact**: Srushti greets the board with a warm, genuine smile that does not diminish under pressure. This tells the board members that she is comfortable and sees the interview as an intellectual conversation.
- **Pitch and Voice Modulation**: Observe how she keeps her pitch clear and uses micro-modulations to signify structural points, avoiding a monotonous recitation of facts.
- **Dynamic Sociology Integration**: As a sociology optional student, she links core social realities back to policy applications with precision and brevity.

**Administrative Tip for You**: Video record yourself speaking for 2 minutes. Focus on keeping a subtle, welcoming smile and maintaining continuous eye-level tracking. This keeps the boardroom warm and interactive!`,
    "drishti-5": `You have recognized an imperative training asset in **Garima Lohia (AIR 2, CSE 2022)**'s delivery.

Garima is the ultimate tutorial on the importance of **deliberate pacing and composed speech delivery**.
- **Fending Off Cognitive Rush**: When the board asks a difficult, multi-faceted situational question, she does not rush to reply. Her deliberate, moderate pacing allows her to structure her ideas logically on the fly.
- **Enumerative Formatting**: Garima explicitly groups her ideas into structured sequences (*"First, from a fiscal policy aspect... Second, from a regulatory aspect..."*). This level of clarity helps board members follow her line of reasoning easily.

**Administrative Tip for You**: Never start speaking the very millisecond the board completes their question. Take a deliberate breath, mentally list 2-3 structured points, and then articulate them using transition words like 'firstly' and 'secondly' at a calm, controlled rate.`
  };

  const finalResponse = fallbackResponses[videoId] || fallbackResponses["default"] || fallbackResponses["drishti-1"];

  if (!gemini) {
    return res.json({ response: finalResponse });
  }

  try {
    const prompt = `State of Observation for Drishti IAS candidate: "${candidate}". The user's query/observation is: "${question}".`;
    const response = await gemini.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstructions,
        temperature: 0.75,
      }
    });

    res.json({ response: response.text || finalResponse });
  } catch (err: any) {
    console.error("Video analysis error in server API:", err);
    res.json({ response: finalResponse });
  }
});


// Serve static assets in production, hook Vite dev server in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Oracle AI premium server started at http://localhost:${PORT}`);
  });
}

startServer();
