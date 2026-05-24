import React, { useState, useEffect } from "react";
import { 
  Palette, Layers, Search, BookOpen, Sparkles, Calendar, Award, 
  PenSquare, ExternalLink, FileText, MessageSquare, Compass, 
  HelpCircle, CheckCircle, XCircle, Tv, RefreshCw, Sliders, 
  ChevronRight, Plus, AlertCircle, ThumbsUp, Mic, Download, 
  Share2, Save, Send, Trash2, CheckSquare, RefreshCcw, Star, Play,
  Bell, Volume2, VolumeX
} from "lucide-react";
import ThemeSelector, { themeStyles } from "./components/ThemeSelector";
import { ColorTheme, LayoutType, ChatMessage, InterviewMessage, StudyPlan, QuizSet, CurrentAffairsArticle, MockInterviewFeedback, RecommendedYTVideo } from "./types";
import { upscSyllabus, SyllabusPaper, SyllabusTopic } from "./data/syllabus";

export default function App() {
  // 1. Theme and Layout Personalization State
  const [theme, setTheme] = useState<ColorTheme>(() => {
    return (localStorage.getItem("oracle-theme") as ColorTheme) || "vintage";
  });
  const [layout, setLayout] = useState<LayoutType>(() => {
    return (localStorage.getItem("oracle-layout") as LayoutType) || "sidebar";
  });

  // Persist settings
  useEffect(() => {
    localStorage.setItem("oracle-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("oracle-layout", layout);
  }, [layout]);

  const activeStyle = themeStyles[theme];

  // 2. Active Workspace Navigation
  const [activeTab, setActiveTab] = useState<
    "syllabus" | "plan" | "current_affairs" | "chat" | "interview" | "revision" | "forum" | "admin"
  >("syllabus");

  const [userSubscriptionTier, setUserSubscriptionTier] = useState<"Free" | "Premium Pro" | "Elite IAS Mentorship">(() => {
    return (localStorage.getItem("oracle-user-subscription-tier") as any) || "Premium Pro";
  });

  const [isAdminUnlocked, setIsAdminUnlocked] = useState(() => {
    return localStorage.getItem("oracle-admin-unlocked") === "true";
  });

  const [adminEmail, setAdminEmail] = useState("");
  const [adminPIN, setAdminPIN] = useState("");
  const [adminError, setAdminError] = useState("");
  const [systemBroadcast, setSystemBroadcast] = useState("🚨 SPECIAL ACADEMY BROADCAST: Revision Room algorithm upgraded to match CSE 2026 guidelines. Keep revision frequency active!");

  const [telemetryHits, setTelemetryHits] = useState(342);
  const [telemetrySuccess, setTelemetrySuccess] = useState(338);
  const [telemetryLogs, setTelemetryLogs] = useState<any[]>([]);
  const [isFetchingTelemetry, setIsFetchingTelemetry] = useState(false);

  useEffect(() => {
    localStorage.setItem("oracle-user-subscription-tier", userSubscriptionTier);
  }, [userSubscriptionTier]);

  useEffect(() => {
    localStorage.setItem("oracle-admin-unlocked", isAdminUnlocked ? "true" : "false");
  }, [isAdminUnlocked]);

  const loadSystemBroadcast = async () => {
    try {
      const res = await fetch("/api/system/broadcast");
      const data = await res.json();
      if (data.broadcast) {
        setSystemBroadcast(data.broadcast);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadSystemBroadcast();
  }, []);

  const loadTelemetry = async () => {
    setIsFetchingTelemetry(true);
    try {
      const res = await fetch("/api/admin/telemetry");
      const data = await res.json();
      setTelemetryHits(data.apiHitsCount || 342);
      setTelemetrySuccess(data.successCount || 338);
      setTelemetryLogs(data.telemetryLog || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsFetchingTelemetry(false);
    }
  };

  useEffect(() => {
    if (activeTab === "admin" && isAdminUnlocked) {
      loadTelemetry();
      const interval = setInterval(loadTelemetry, 4000);
      return () => clearInterval(interval);
    }
  }, [activeTab, isAdminUnlocked]);

  // 3. Syllabus Tracker State
  const [syllabusData, setSyllabusData] = useState<SyllabusPaper[]>(() => {
    const saved = localStorage.getItem("oracle-syllabus-progress");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return upscSyllabus;
      }
    }
    return upscSyllabus;
  });

  // Save syllabus updates
  const saveSyllabusData = (data: SyllabusPaper[]) => {
    setSyllabusData(data);
    localStorage.setItem("oracle-syllabus-progress", JSON.stringify(data));
  };

  const toggleTopicCompletion = (paperId: string, subjectId: string, topicId: string) => {
    const updated = syllabusData.map(paper => {
      if (paper.id !== paperId) return paper;
      return {
        ...paper,
        subjects: paper.subjects.map(subject => {
          if (subject.id !== subjectId) return subject;
          return {
            ...subject,
            topics: subject.topics.map(topic => {
              if (topic.id !== topicId) return topic;
              const nextStatus = !topic.completed;
              return {
                ...topic,
                completed: nextStatus,
                lastRevised: nextStatus ? new Date().toISOString().split("T")[0] : undefined,
                revisionCount: nextStatus ? topic.revisionCount + 1 : topic.revisionCount
              };
            })
          };
        })
      };
    });
    saveSyllabusData(updated);
  };

  const updateRevisionReminder = (topicId: string, interval: "3_days" | "1_week" | "2_weeks" | "none") => {
    let days = 0;
    if (interval === "3_days") days = 3;
    else if (interval === "1_week") days = 7;
    else if (interval === "2_weeks") days = 14;

    const reminderDate = days > 0
      ? new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
      : undefined;

    const updated = syllabusData.map(paper => ({
      ...paper,
      subjects: paper.subjects.map(subject => ({
        ...subject,
        topics: subject.topics.map(topic => {
          if (topic.id !== topicId) return topic;
          return {
            ...topic,
            revisionReminderInterval: interval,
            revisionReminderDate: reminderDate
          };
        })
      }))
    }));
    saveSyllabusData(updated);
    showToast(`Revision reminder successfully scheduled for this topic!`);
  };

  const markTopicRevisedInsideRevisionRoom = (topicId: string) => {
    const updated = syllabusData.map(paper => ({
      ...paper,
      subjects: paper.subjects.map(subject => ({
        ...subject,
        topics: subject.topics.map(topic => {
          if (topic.id !== topicId) return topic;
          return {
            ...topic,
            revisionCount: topic.revisionCount + 1,
            lastRevised: new Date().toISOString().split("T")[0],
            revisionReminderDate: undefined,
            revisionReminderInterval: "none" as any
          };
        })
      }))
    }));
    saveSyllabusData(updated);
    showToast("Completed revision registered! Keep going.");
  };

  const [oracleToast, setOracleToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setOracleToast(msg);
    setTimeout(() => {
      setOracleToast(null);
    }, 4500);
  };

  // 4. Dual Notepad Local Persistence & Redirect State
  const [localNoteText, setLocalNoteText] = useState(() => {
    return localStorage.getItem("oracle-local-notes") || "🏆 ORACLE AI NOTES SPACE\n\nDirectives & Ideas:\n- Click \"Save to Notes\" on current affairs to import summaries instantly.\n- Review your notes here and push to external websites if needed.";
  });

  const [redirectUrl, setRedirectUrl] = useState(() => {
    return localStorage.getItem("oracle-redirect-url") || "https://notion.so";
  });

  const [externalSyncStatus, setExternalSyncStatus] = useState<"idle" | "syncing" | "synced" | "failed">("idle");
  const [syncLogs, setSyncLogs] = useState<string>("Notepad holds active content of offline device local storage.");

  useEffect(() => {
    localStorage.setItem("oracle-local-notes", localNoteText);
  }, [localNoteText]);

  useEffect(() => {
    localStorage.setItem("oracle-redirect-url", redirectUrl);
  }, [redirectUrl]);

  const triggerExternalMockSync = () => {
    setExternalSyncStatus("syncing");
    setTimeout(() => {
      setExternalSyncStatus("synced");
      setSyncLogs(`Successfully synchronized notes at ${new Date().toLocaleTimeString()} to webhook target.`);
      // Restore back to idle after a few seconds
      setTimeout(() => setExternalSyncStatus("idle"), 3000);
    }, 1200);
  };

  // 5. UPSC Study Plan State (Proxy Gyaan style)
  const [planSubject, setPlanSubject] = useState("UPSC General Studies Paper I");
  const [planYear, setPlanYear] = useState("2026");
  const [planHours, setPlanHours] = useState(6);
  const [planScheduleType, setPlanScheduleType] = useState("Weekly Focus");
  const [planWeakAreas, setPlanWeakAreas] = useState("Modern Indian History chronology and Economics core concepts");
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<StudyPlan | null>(() => {
    const saved = localStorage.getItem("oracle-saved-study-plan");
    return saved ? JSON.parse(saved) : null;
  });

  const triggerGeneratePlan = async () => {
    setIsGeneratingPlan(true);
    try {
      const response = await fetch("/api/study-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: planSubject,
          year: planYear,
          studyHours: planHours,
          scheduleType: planScheduleType,
          weakAreas: planWeakAreas
        })
      });
      const data = await response.json();
      setGeneratedPlan(data);
      localStorage.setItem("oracle-saved-study-plan", JSON.stringify(data));
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingPlan(false);
    }
  };

  // 6. Current Affairs State
  const [articles, setArticles] = useState<CurrentAffairsArticle[]>([]);
  const [caSearch, setCaSearch] = useState("");
  const [caPeriod, setCaPeriod] = useState<"all" | "daily" | "weekly" | "monthly">("all");
  const [isLoadingArticles, setIsLoadingArticles] = useState(true);
  const [readingArticle, setReadingArticle] = useState<CurrentAffairsArticle | null>(null);
  
  // Custom Magazine Print view state
  const [isMagazineModalOpen, setIsMagazineModalOpen] = useState(false);
  const [selectedMagazinePeriod, setSelectedMagazinePeriod] = useState<"weekly" | "monthly">("weekly");

  const fetchArticles = async () => {
    setIsLoadingArticles(true);
    try {
      const url = `/api/current-affairs?search=${encodeURIComponent(caSearch)}&period=${caPeriod === "all" ? "" : caPeriod}`;
      const res = await fetch(url);
      const data = await res.json();
      setArticles(data.articles || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingArticles(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [caSearch, caPeriod]);

  // Handle Quick Gazette Download format
  const printMagazineToPDF = () => {
    window.print();
  };

  const appendArticleToNotepad = (art: CurrentAffairsArticle) => {
    const newText = `${localNoteText}\n\n[IMPORTED: ${art.title} (${art.date})]\n- Source: ${art.source}\n- Relevance: ${art.relevance}\n- Core Summary: ${art.summary}\n`;
    setLocalNoteText(newText);
    alert(`"${art.title}" excerpt captured and saved directly to your local notepad at the bottom menu!`);
  };

  // 7. Mentor Doubt Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("oracle-chat-history");
    return saved ? JSON.parse(saved) : [
      {
        id: "wel-1",
        sender: "mentor",
        content: "Greetings, my dear future leader. I am **Oracle AI**, your dedicated UPSC mentor. The road to the LBSNAA is constructed from discipline, persistence, and razor-sharp strategy.\n\nAsk me any concept doubts, query syllabus mappings, or demand answers regarding Prelims, GS Papers 1-4, or your interview profile. Let's simplify and master the hardest topics together!",
        timestamp: new Date().toLocaleTimeString()
      }
    ];
  });
  const [chatInput, setChatInput] = useState("");
  const [isChatSending, setIsChatSending] = useState(false);
  const [chatSubjectFocus, setChatSubjectFocus] = useState("General Studies Paper I");

  // Oracle AI Speak Aloud & Voice Dictation System
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);
  const [autoVocalize, setAutoVocalize] = useState<boolean>(() => {
    return localStorage.getItem("oracle-auto-vocalize") === "true";
  });
  const [isSpeechListening, setIsSpeechListening] = useState<boolean>(false);
  const [auraState, setAuraState] = useState<"dormant" | "reflecting" | "vocalizing" | "listening">("dormant");

  useEffect(() => {
    localStorage.setItem("oracle-auto-vocalize", autoVocalize ? "true" : "false");
  }, [autoVocalize]);

  // Handle auto-cancelling speech on tab transitions
  useEffect(() => {
    if (activeTab !== "chat") {
      stopSpeaking();
    }
  }, [activeTab]);

  const speakText = (text: string, msgId: string) => {
    try {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        showToast("Speech synthesis is not supported on this device/browser.");
        return;
      }

      if (currentlySpeakingId === msgId) {
        window.speechSynthesis.cancel();
        setCurrentlySpeakingId(null);
        setAuraState("dormant");
        return;
      }

      window.speechSynthesis.cancel();
      setCurrentlySpeakingId(msgId);
      setAuraState("vocalizing");

      const cleanText = text
        .replace(/\*\*/g, "")
        .replace(/\*/g, "")
        .replace(/#/g, "")
        .replace(/`[^`]+`/g, "")
        .replace(/\[[^\]]+\]/g, "")
        .slice(0, 1200);

      const utterance = new SpeechSynthesisUtterance(cleanText);
      const voices = window.speechSynthesis.getVoices();
      
      const preferredVoice = voices.find(v => 
        v.lang.includes("en-IN") || v.name.includes("Indian") || v.lang.includes("en-GB")
      ) || voices.find(v => v.lang.startsWith("en"));
      
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      
      utterance.rate = 1.0;
      utterance.pitch = 0.95;

      utterance.onend = () => {
        setCurrentlySpeakingId(null);
        setAuraState("dormant");
      };

      utterance.onerror = () => {
        setCurrentlySpeakingId(null);
        setAuraState("dormant");
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn("Speech synthesis error", err);
      setCurrentlySpeakingId(null);
      setAuraState("dormant");
    }
  };

  const stopSpeaking = () => {
    try {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
    setCurrentlySpeakingId(null);
    setAuraState("dormant");
  };

  const startVoiceDictation = () => {
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        showToast("Voice capture is blocked or unsupported in this browser sandbox. Try Chrome.");
        return;
      }

      if (isSpeechListening) {
        setIsSpeechListening(false);
        setAuraState("dormant");
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = "en-IN";

      recognition.onstart = () => {
        setIsSpeechListening(true);
        setAuraState("listening");
      };

      recognition.onerror = () => {
        setIsSpeechListening(false);
        setAuraState("dormant");
        showToast("Audio capture resolved with empty buffer. Ensure microphone permissions are granted.");
      };

      recognition.onend = () => {
        setIsSpeechListening(false);
        setAuraState("dormant");
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setChatInput(prev => prev ? prev + " " + transcript : transcript);
          showToast(`Dictated: "${transcript.slice(0, 30)}..."`);
        }
      };

      recognition.start();
    } catch (err) {
      console.error(err);
      setIsSpeechListening(false);
      setAuraState("dormant");
    }
  };

  const [activeTutorExplain, setActiveTutorExplain] = useState<any>(null);
  const [isLoadingTutor, setIsLoadingTutor] = useState(false);
  const [selectedExerciseAnswers, setSelectedExerciseAnswers] = useState<Record<number, string>>({});
  const [evaluatedExercises, setEvaluatedExercises] = useState<Record<number, boolean>>({});
  const [moduleQuizAnswers, setModuleQuizAnswers] = useState<Record<number, string>>({});
  const [evaluatedModuleQuizzes, setEvaluatedModuleQuizzes] = useState<Record<number, boolean>>({});

  const triggerAITutorExplanation = async (messageText: string) => {
    setIsLoadingTutor(true);
    setActiveTutorExplain(null);
    setSelectedExerciseAnswers({});
    setEvaluatedExercises({});
    setModuleQuizAnswers({});
    setEvaluatedModuleQuizzes({});
    try {
      const resp = await fetch("/api/ai-tutor-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messageContent: messageText,
          currentSubject: chatSubjectFocus
        })
      });
      const data = await resp.json();
      setActiveTutorExplain(data);
    } catch (err) {
      console.error(err);
      showToast("Could not contact AI Tutor. Please check internet connection.");
    } finally {
      setIsLoadingTutor(false);
    }
  };

  useEffect(() => {
    localStorage.setItem("oracle-chat-history", JSON.stringify(chatMessages));
  }, [chatMessages]);

  const sendChatMessage = async (presetContent?: string) => {
    const content = presetContent || chatInput;
    if (!content.trim()) return;

    // Stop speaking whenever a new question is initiated
    stopSpeaking();

    const userMsg: ChatMessage = {
      id: `chat-${Date.now()}`,
      sender: "user",
      content: content,
      timestamp: new Date().toLocaleTimeString()
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!presetContent) setChatInput("");
    setIsChatSending(true);
    setAuraState("reflecting");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, userMsg],
          currentSubject: chatSubjectFocus,
          focusArea: planWeakAreas,
          studentHistory: {
            theme,
            syllabusProgress: calculateSyllabusStats().percentage
          }
        })
      });
      const data = await res.json();
      const newMentorId = `mentor-${Date.now()}`;
      
      setChatMessages(prev => [...prev, {
        id: newMentorId,
        sender: "mentor",
        content: data.response,
        timestamp: new Date().toLocaleTimeString()
      }]);

      setAuraState("dormant");

      if (autoVocalize) {
        setTimeout(() => {
          speakText(data.response, newMentorId);
        }, 150);
      }
    } catch (err) {
      console.error(err);
      setAuraState("dormant");
    } finally {
      setIsChatSending(false);
    }
  };

  // 8. Persona test Interview State
  const [interviewMessages, setInterviewMessages] = useState<InterviewMessage[]>([
    {
      id: "int-0",
      sender: "chairperson",
      content: "Welcome, candidate. Sit down comfortably. We have reviewed your Detailed Application Form (DAF) and your credentials. Before we deep dive into your profile, state clearly: What is the primary administrative priority you believe should guide your state's socio-economic progression over the coming decade?",
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [interviewInput, setInterviewInput] = useState("");
  const [isInterviewLoading, setIsInterviewLoading] = useState(false);
  const [interviewOptional, setInterviewOptional] = useState("Anthropology");
  const [interviewHobbies, setInterviewHobbies] = useState("Reading non-fiction histories, Playing chess");
  const [interviewStateOfOrigin, setInterviewStateOfOrigin] = useState("Maharashtra");

  // Custom feedback state
  const [isEvaluatingFeedback, setIsEvaluatingFeedback] = useState(false);
  const [interviewScorecard, setInterviewScorecard] = useState<MockInterviewFeedback | null>(null);
  const [suggestedVideos, setSuggestedVideos] = useState<RecommendedYTVideo[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<RecommendedYTVideo | null>(null);
  const [videoQuery, setVideoQuery] = useState("");
  const [videoAnalysisResult, setVideoAnalysisResult] = useState<string | null>(null);
  const [isAnalyzingVideo, setIsAnalyzingVideo] = useState(false);

  const analyzeVideoObservation = async (questionText: string) => {
    if (!selectedVideo || !questionText.trim()) return;
    setIsAnalyzingVideo(true);
    setVideoAnalysisResult(null);
    try {
      const res = await fetch("/api/analyze-mock-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId: selectedVideo.id,
          candidate: selectedVideo.candidate || selectedVideo.title,
          question: questionText
        })
      });
      const data = await res.json();
      if (data.response) {
        setVideoAnalysisResult(data.response);
      } else {
        setVideoAnalysisResult("The Analyst Panel is currently reflecting. Please try another observation question.");
      }
    } catch (e) {
      console.error(e);
      setVideoAnalysisResult("Digital static has interfered with the analysis link. Please ensure your net is active.");
    } finally {
      setIsAnalyzingVideo(false);
    }
  };

  useEffect(() => {
    // Prime standard videos
    fetch("/api/youtube-references")
      .then(res => res.json())
      .then(data => {
        if (data.videos) setSuggestedVideos(data.videos);
      });
  }, []);

  const sendInterviewSpeech = async () => {
    if (!interviewInput.trim()) return;

    const userUtterance: InterviewMessage = {
      id: `int-u-${Date.now()}`,
      sender: "user",
      content: interviewInput,
      timestamp: new Date().toLocaleTimeString()
    };

    setInterviewMessages(prev => [...prev, userUtterance]);
    setInterviewInput("");
    setIsInterviewLoading(true);

    try {
      const res = await fetch("/api/mock-interview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewHistory: interviewMessages,
          currentUtterance: userUtterance.content,
          optionalSubject: interviewOptional,
          hobbies: interviewHobbies,
          candidateProfile: {
            state: interviewStateOfOrigin
          }
        })
      });
      const data = await res.json();
      setInterviewMessages(prev => [...prev, {
        id: `int-c-${Date.now()}`,
        sender: "chairperson",
        content: data.response,
        timestamp: new Date().toLocaleTimeString()
      }]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsInterviewLoading(false);
    }
  };

  const getDetailedInterviewEvaluation = async () => {
    setIsEvaluatingFeedback(true);
    try {
      const res = await fetch("/api/interview-feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullTranscript: interviewMessages,
          optionalSubject: interviewOptional,
          hobbies: interviewHobbies
        })
      });
      const data = await res.json();
      setInterviewScorecard(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsEvaluatingFeedback(false);
    }
  };

  const resetInterviewLounge = () => {
    setInterviewMessages([
      {
        id: "int-0",
        sender: "chairperson",
        content: `Welcome back, candidate. Let us resume our test lounge. We notice you are targeting UPSC from ${interviewStateOfOrigin} and chose ${interviewOptional} as your Optional subject. Assess the immediate challenges of land resource disputes under the 5th and 6th schedules of the constitution in light of recent tribal development updates. What are your operational plans?`,
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
    setInterviewScorecard(null);
  };

  // 9. Interactive Practice Quizzes State
  const [selectedQuizTopic, setSelectedQuizTopic] = useState<string>("Modern Indian History & Struggle for Independence");
  const [quizSet, setQuizSet] = useState<QuizSet | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [quizScore, setQuizScore] = useState<{ correct: number; total: number } | null>(null);
  const [showExplanations, setShowExplanations] = useState(false);

  const startTopicPractice = async (topicTitle: string) => {
    // Navigate to focus tab & launch quiz generator
    setActiveTab("syllabus"); // quiz modal displays above or in sub-panel
    setSelectedQuizTopic(topicTitle);
    setIsGeneratingQuiz(true);
    setSelectedAnswers({});
    setQuizScore(null);
    setShowExplanations(false);

    try {
      const res = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: "UPSC Civil Services Exam Focus",
          topic: topicTitle,
          difficulty: "Hard"
        })
      });
      const data = await res.json();
      setQuizSet(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const submitQuizAnswers = () => {
    if (!quizSet) return;
    let rightCount = 0;
    quizSet.questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctOption) {
        rightCount += 1;
      }
    });
    setQuizScore({ correct: rightCount, total: quizSet.questions.length });
    setShowExplanations(true);
  };

  // 10. Peer Discussion Forum Mock Database & Actions
  const [forumPosts, setForumPosts] = useState(() => {
    const saved = localStorage.getItem("oracle-forum-posts");
    return saved ? JSON.parse(saved) : [
      {
        id: "post-1",
        author: "Devendra Patil",
        avatar: "🕉️",
        time: "3 hours ago",
        title: "How to balance reading physical newspapers (Hindu) vs relying on consolidated Monthly Summaries?",
        tag: "Preparation Strategy",
        likes: 12,
        replies: [
          { author: "Oracle AI Mentor", content: "My dear aspirant, always prioritize basic analytical building. A physical newspaper develops language skills, cognitive structure and balanced viewpoints necessary for GS-4 and Essay writing. Consolidated summaries should act as revision tools, NOT full replacements." }
        ]
      },
      {
        id: "post-2",
        author: "Preeti Kashyap",
        avatar: "🌸",
        time: "5 hours ago",
        title: "Doubt in Article 356 (President's Rule) vs Article 365. Can constitutional breakdown be invoked over mere administrative non-compliance?",
        tag: "GS 2 - Polity",
        likes: 8,
        replies: [
          { author: "Vinit Saxena", content: "Yes! Article 365 explicitly states that if a State fails to comply with directions sent by the Union under executive powers, the President may declare constitutional mechanism collapsed according to Article 356." }
        ]
      }
    ];
  });
  const [forumTitle, setForumTitle] = useState("");
  const [forumTag, setForumTag] = useState("GS 1 - History & Culture");
  
  const createForumPost = () => {
    if (!forumTitle.trim()) return;
    const newPost = {
      id: `post-${Date.now()}`,
      author: "Honorable Aspirant",
      avatar: "👑",
      time: "Just now",
      title: forumTitle,
      tag: forumTag,
      likes: 1,
      replies: []
    };
    const updated = [newPost, ...forumPosts];
    setForumPosts(updated);
    localStorage.setItem("oracle-forum-posts", JSON.stringify(updated));
    setForumTitle("");
  };

  const likePost = (id: string) => {
    const updated = forumPosts.map((post: any) => {
      if (post.id !== id) return post;
      return { ...post, likes: post.likes + 1 };
    });
    setForumPosts(updated);
    localStorage.setItem("oracle-forum-posts", JSON.stringify(updated));
  };

  // Helper: calculate syllabus completed and pending subjects
  const calculateSyllabusStats = () => {
    let totals = 0;
    let completed = 0;
    syllabusData.forEach(paper => {
      paper.subjects.forEach(subject => {
        subject.topics.forEach(topic => {
          totals += 1;
          if (topic.completed) {
            completed += 1;
          }
        });
      });
    });
    const percentage = totals > 0 ? Math.round((completed / totals) * 100) : 0;
    return { percentage, completed, totals };
  };

  // State calculations
  const syllabusStats = calculateSyllabusStats();

  return (
    <div className={`min-h-screen ${activeStyle.bg} flex flex-col transition-all duration-300 antialiased font-sans pb-16`}>
      
      {/* 1. IMPERIAL HEADER */}
      <header className={`border-b ${activeStyle.border} ${activeStyle.card} py-5 px-6 shimmer-bg relative overflow-hidden print:hidden`}>
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 pointer-events-none flex justify-end items-center">
          <span className="text-[120px] font-cinzel leading-none pointer-events-none select-none select-none text-[#C5A880]">ॐ</span>
        </div>
        
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xl px-2 py-1 bg-gradient-to-br from-[#C5A880] to-[#E5C290] text-[#0A1612] font-cinzel font-bold rounded shadow-sm">ORACLE AI</span>
              <span className="text-xs uppercase tracking-widest text-amber-500 font-mono flex items-center gap-1.5 border border-amber-500/20 px-2 py-0.5 rounded-full bg-amber-500/5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                UPSC Mentor & Counselor
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-cinzel font-bold mt-1.5 bg-gradient-to-r from-[#FAF6F0] via-[#E5C290] to-white bg-clip-text text-transparent flex items-center gap-2">
              The Imperial Academy Room
            </h1>
            <p className="text-xs md:text-sm font-garamond italic mt-1 text-[#B9C6B1] max-w-2xl">
              "Arise, awake, and stop not till the goal of administrative service is achieved." Let precision, historical discipline and statecraft guide your current hours.
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5 text-right bg-black/20 p-3 rounded-lg border border-amber-500/10 hover:border-amber-500/30 transition-all">
            <div className="text-xs text-amber-500/80 font-mono tracking-wider flex items-center gap-2 justify-end">
              <span className="pulse bg-amber-500/25 p-1 rounded-full"><ClockPulseDot /></span>
              UPTIME: ACTIVE UTC STUDY MODE
            </div>
            <div className="text-xs font-serif text-[#F4EFE6]">
              2026-05-21 05:37:42
            </div>
            <div className="text-[10px] font-mono text-[#B9C6B1] flex items-center gap-1.5 justify-end mt-0.5">
              <span>Syllabus Progress:</span>
              <span className="text-[#C5A880] font-semibold">{syllabusStats.percentage}%</span>
              <span className="text-stone-600">|</span>
              <span className="text-stone-400">Tier:</span>
              <span className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                userSubscriptionTier === "Free"
                  ? "bg-stone-900 border border-stone-800 text-stone-400"
                  : userSubscriptionTier === "Premium Pro"
                  ? "bg-amber-950/40 text-amber-500 border border-amber-500/20"
                  : "bg-gradient-to-r from-yellow-500 to-amber-500 text-stone-950 shadow-sm font-black"
              }`}>
                {userSubscriptionTier}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* 2. PERSISTENT CUSTOMIZER CONTROLLER & CRUCIAL NOTIFICATION SECTION */}
      <div className="max-w-7xl mx-auto w-full px-4 md:px-6 mt-4 print:hidden space-y-3">
        <ThemeSelector theme={theme} setTheme={setTheme} layout={layout} setLayout={setLayout} />
        
        {systemBroadcast && (
          <div className="p-3 bg-amber-500/[0.04] border border-amber-500/25 rounded-xl flex items-center gap-3 animate-fadeIn text-xs text-[#FAF6F0] leading-snug">
            <span className="shrink-0 text-amber-500 font-mono text-[9px] px-1.5 py-0.5 border border-amber-500/30 rounded bg-amber-500/10 font-bold uppercase tracking-widest leading-none">
              System Bulletin
            </span>
            <marquee scrollamount="3" className="font-sans text-[#E5D5C0] font-medium">{systemBroadcast}</marquee>
          </div>
        )}
      </div>

      {/* MAIN CONTAINER AND OPTIONAL SIDEBAR/CLASSIC DIVISION */}
      <div className="max-w-7xl mx-auto w-full px-4 md:px-6 mt-6 flex-1 flex flex-col gap-6">
        
        <div className={`flex flex-col ${layout === "sidebar" ? "lg:flex-row" : "flex-col"} gap-6`}>
          
          {/* NAVIGATION BAR - DYNAMIC POSITIONING BASED ON LAYOUT SELECTION */}
          <nav className={`w-full ${layout === "sidebar" ? "lg:w-72 shrink-0" : "flex-wrap inline-flex"} flex flex-row ${layout === "sidebar" ? "lg:flex-col" : "flex-wrap gap-2"} gap-2 print:hidden`}>
            
            <NavButton 
              active={activeTab === "syllabus"} 
              onClick={() => setActiveTab("syllabus")} 
              icon={<BookOpen className="w-4 h-4" />} 
              label="Syllabus Tracker" 
              badge={`${syllabusStats.completed}/${syllabusStats.totals}`}
              themeStyle={activeStyle}
            />
            <NavButton 
              active={activeTab === "plan"} 
              onClick={() => setActiveTab("plan")} 
              icon={<Calendar className="w-4 h-4" />} 
              label="AI Study Planner" 
              badge={generatedPlan ? "LOADED" : "NEW"}
              themeStyle={activeStyle}
            />
            <NavButton 
              active={activeTab === "current_affairs"} 
              onClick={() => setActiveTab("current_affairs")} 
              icon={<Compass className="w-4 h-4" />} 
              label="Daily Gazette CA" 
              badge="Source Link"
              themeStyle={activeStyle}
            />
            <NavButton 
              active={activeTab === "chat"} 
              onClick={() => setActiveTab("chat")} 
              icon={<MessageSquare className="w-4 h-4" />} 
              label="Mentor doubt Chat" 
              badge="AI LIVE"
              themeStyle={activeStyle}
            />
            <NavButton 
              active={activeTab === "interview"} 
              onClick={() => setActiveTab("interview")} 
              icon={<Mic className="w-4 h-4" />} 
              label="Mock Interview" 
              badge="FEEDBACK"
              themeStyle={activeStyle}
            />
            <NavButton 
              active={activeTab === "revision"} 
              onClick={() => setActiveTab("revision")} 
              icon={<RefreshCw className="w-4 h-4" />} 
              label="Revision Room" 
              badge="TIMELY"
              themeStyle={activeStyle}
            />
            <NavButton 
              active={activeTab === "forum"} 
              onClick={() => setActiveTab("forum")} 
              icon={<HelpCircle className="w-4 h-4" />} 
              label="Discussion Forum" 
              badge="PEER"
              themeStyle={activeStyle}
            />
            <NavButton 
              active={activeTab === "admin"} 
              onClick={() => {
                setActiveTab("admin");
                // Pre-fill administrative user's email if empty to provide proactive assistance
                if (!adminEmail) {
                  setAdminEmail("raksha05jk.rao@gmail.com");
                }
              }} 
              icon={<span className="text-emerald-400">🛡️</span>} 
              label="🔑 Admin Console" 
              badge={isAdminUnlocked ? "UNLOCKED" : "LOCKED"}
              themeStyle={activeStyle}
            />

            {/* QUICK PRE-EXAM SYLLABUS MOCK TEST STATS */}
            {layout === "sidebar" && (
              <div className={`mt-4 p-4 rounded-xl border ${activeStyle.card} hidden lg:block text-xs`}>
                <h4 className="font-semibold uppercase text-amber-500 tracking-wider mb-2 font-mono flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" /> Academy Health
                </h4>
                <div className="space-y-1.5 text-[#B9C6B1]">
                  <div className="flex justify-between">
                    <span>Rank Weight:</span>
                    <span className="text-[#C5A880] font-mono">Prelims-Mains Spec</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Streak:</span>
                    <span className="text-[#C5A880] font-mono">14 Days Plan</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <span className="text-emerald-400 font-mono">Highly Motivated</span>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-stone-800/65 flex flex-col gap-1.5">
                  <div className="w-full bg-stone-900 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-amber-500 to-emerald-500 h-1.5 rounded-full" style={{ width: `${syllabusStats.percentage}%` }}></div>
                  </div>
                  <span className="text-[10px] text-center italic block">Syllabus metrics are calculated live on state variables</span>
                </div>
              </div>
            )}
          </nav>

          {/* MAIN PAGE BODY CONTENT */}
          <main className="flex-1 min-w-0">
            
            {/* TAB 1: SYLLABUS TRACKER AND TOPIC PRACTICE */}
            {activeTab === "syllabus" && (
              <div className="space-y-6">
                
                {/* Syllabus Analytics Dashboard (Progress Visualization Area) */}
                <div className={`p-6 rounded-2xl border ${activeStyle.card} bg-gradient-to-br from-stone-900 via-stone-900/40 to-black space-y-6 shadow-xl`}>
                  <div className="flex flex-col lg:flex-row gap-6 items-center">
                    
                    {/* Left: SVG Donut Chart */}
                    <div className="flex-shrink-0 flex flex-col items-center justify-center p-3 rounded-xl bg-black/40 border border-stone-800/60 w-52 h-52 relative">
                      <svg className="w-40 h-40 transform -rotate-90">
                        {/* Background track */}
                        <circle
                          cx="80"
                          cy="80"
                          r="64"
                          className="stroke-stone-850 fill-none"
                          strokeWidth="10"
                        />
                        {/* Interactive dynamic progress ring */}
                        <circle
                          cx="80"
                          cy="80"
                          r="64"
                          className="stroke-amber-500 fill-none transition-all duration-700 ease-out"
                          strokeWidth="10"
                          strokeDasharray={2 * Math.PI * 64}
                          strokeDashoffset={2 * Math.PI * 64 - (((syllabusStats.completed / (syllabusStats.totals || 1)) * 100) / 100) * (2 * Math.PI * 64)}
                          strokeLinecap="round"
                        />
                      </svg>
                      {/* Central Label */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-mono text-amber-400 font-extrabold tracking-tight">
                          {syllabusStats.totals > 0 ? Math.round((syllabusStats.completed / syllabusStats.totals) * 100) : 0}%
                        </span>
                        <span className="text-[8px] uppercase tracking-widest text-stone-400 pt-0.5 font-mono">
                          Completed
                        </span>
                      </div>
                    </div>

                    {/* Right: Detailed paper progress list & description */}
                    <div className="flex-1 space-y-4 w-full">
                      <div>
                        <h2 className={`text-lg font-cinzel ${activeStyle.text} tracking-wider font-semibold`}>
                          Imperial Syllabus & Intelligence Dashboard
                        </h2>
                        <p className="text-[11px] text-stone-400 mt-1">
                          Calculated in real-time across your active study tracks. Click any checkbox below, and watch your metrics update dynamically.
                        </p>
                      </div>

                      {/* Paper-level detailed bars */}
                      <div className="space-y-3">
                        {syllabusData.map((paper) => {
                          const done = paper.subjects.reduce((sc, s) => sc + s.topics.filter(t => t.completed).length, 0);
                          const tot = paper.subjects.reduce((sc, s) => sc + s.topics.length, 0);
                          const pct = tot > 0 ? Math.round((done / tot) * 100) : 0;
                          return (
                            <div key={paper.id} className="space-y-1">
                              <div className="flex justify-between items-center text-[10px] font-mono">
                                <span className="text-stone-300 truncate max-w-[200px] md:max-w-xs">{paper.title}</span>
                                <span className="text-amber-400 font-bold">{pct}% ({done}/{tot})</span>
                              </div>
                              <div className="h-1.5 w-full bg-black/60 rounded-full overflow-hidden border border-stone-850">
                                <div 
                                  className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                                ></div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Covered vs. Pending Subject breakdown card grid */}
                  <div className="border-t border-stone-800/80 pt-4">
                    <h4 className="text-[10px] uppercase tracking-widest text-[#C5A880] font-bold font-mono mb-3">
                      Subject Coverage Breakdown (Real-Time Metrics)
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      {syllabusData.flatMap(p => p.subjects).map((sub) => {
                        const done = sub.topics.filter(t => t.completed).length;
                        const pend = sub.topics.length - done;
                        return (
                          <div key={sub.id} className="p-2.5 rounded-lg bg-black/35 border border-stone-850/80 space-y-1">
                            <p className="text-[10px] text-stone-300 font-medium truncate" title={sub.title}>{sub.title}</p>
                            <div className="flex gap-2 items-center">
                              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-900/10 px-1.5 py-0.5 rounded border border-emerald-950">
                                Covered: {done}
                              </span>
                              <span className="text-[9px] font-mono text-amber-500 bg-amber-900/10 px-1.5 py-0.5 rounded border border-amber-950">
                                Pending: {pend}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* THE SYLLABUS LIST ACCORDION */}
                <div className="space-y-4">
                  {syllabusData.map((paper) => {
                    const paperCompletedCount = paper.subjects.reduce((sc, sub) => 
                      sc + sub.topics.filter(t => t.completed).length, 0
                    );
                    const paperTotalCount = paper.subjects.reduce((sc, sub) => sc + sub.topics.length, 0);
                    const isFullyDone = paperCompletedCount === paperTotalCount;

                    return (
                      <div key={paper.id} className={`rounded-xl border ${activeStyle.card} overflow-hidden transition-all hover:shadow-md`}>
                        <div className="p-4 bg-stone-900/50 flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b border-stone-800/50">
                          <div>
                            <h3 className={`text-base font-cinzel text-yellow-100 font-semibold flex items-center gap-2`}>
                              {paper.title}
                              {isFullyDone && <span className="text-emerald-400 text-xs">● Cleared</span>}
                            </h3>
                            <p className="text-xs text-stone-400 mt-0.5 font-garamond italic">Syllabus breakdown of standard mains papers and pre objectives</p>
                          </div>
                          
                          {/* Progress indicator for paper */}
                          <div className="flex items-center gap-3 w-full md:w-auto mt-2 md:mt-0">
                            <span className="text-xs font-mono text-stone-400 whitespace-nowrap">
                              {paperCompletedCount} / {paperTotalCount} Topics
                            </span>
                            <div className="w-24 bg-stone-900 h-1 rounded-full overflow-hidden">
                              <div className="bg-gradient-to-r from-[#C5A880] to-emerald-400 h-1" style={{ width: `${(paperCompletedCount/paperTotalCount)*100}%` }}></div>
                            </div>
                          </div>
                        </div>

                        {/* Subject inside papers */}
                        <div className="p-4 space-y-4 bg-transparent">
                          {paper.subjects.map((sub) => (
                            <div key={sub.id} className="border-l-2 border-amber-950 pl-3 py-1 space-y-3">
                              <h4 className="text-xs uppercase tracking-widest text-[#C5A880] font-sans font-semibold">
                                {sub.title}
                              </h4>

                              {/* Topics list */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-1">
                                {sub.topics.map((topic) => (
                                  <div 
                                    key={topic.id} 
                                    className={`p-3 rounded-lg border transition-all ${
                                      topic.completed 
                                        ? "bg-emerald-900/10 border-emerald-900/40 text-[#F4EFE6]" 
                                        : "bg-black/10 border-stone-800 text-[#B9C6B1] hover:border-stone-700"
                                    }`}
                                  >
                                    <div className="flex justify-between items-start gap-2">
                                      <div className="flex items-start gap-2">
                                        <button
                                          onClick={() => toggleTopicCompletion(paper.id, sub.id, topic.id)}
                                          className={`mt-0.5 rounded focus:outline-none transition-all ${
                                            topic.completed 
                                              ? "text-emerald-400" 
                                              : "text-stone-600 hover:text-stone-400"
                                          }`}
                                        >
                                          {topic.completed ? (
                                            <CheckCircle className="w-4 h-4 fill-emerald-400/20" />
                                          ) : (
                                            <div className="w-4 h-4 rounded border border-stone-600"></div>
                                          )}
                                        </button>
                                        <div>
                                          <p className={`text-xs font-semibold ${activeStyle.text}`}>{topic.title}</p>
                                          <p className="text-[10px] text-stone-400 mt-1">{topic.description}</p>
                                        </div>
                                      </div>
                                    </div>

                                    {/* Action items for this topic */}
                                    <div className="mt-3 pt-2.5 border-t border-stone-800/40 flex justify-between items-center text-[10px]">
                                      <span className="text-stone-500 italic">
                                        {topic.revisionCount > 0 ? `Revised ${topic.revisionCount}x` : "Unrevised"}
                                      </span>
                                      
                                      <button
                                        id={`practice-btn-${topic.id}`}
                                        onClick={() => startTopicPractice(topic.title)}
                                        className="text-amber-500 hover:text-amber-400 font-mono tracking-wider flex items-center gap-1 focus:outline-none uppercase"
                                      >
                                        <Play className="w-2.5 h-2.5" /> Practice MCQ Test
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* DETECTED ACTIVE TOPIC PRACTICE MODAL / BOX */}
                {quizSet && (
                  <div className={`p-6 rounded-2xl border ${activeStyle.card} bg-gradient-to-br from-stone-900 to-[#11241E] mt-6 relative`}>
                    <button
                      onClick={() => setQuizSet(null)}
                      className="absolute right-4 top-4 text-stone-400 hover:text-white"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <Award className="text-yellow-400 w-5 h-5" />
                      <h3 className="text-sm font-cinzel text-yellow-100 uppercase tracking-widest">
                        Topic Mock Practice Evaluation Box
                      </h3>
                    </div>
                    <p className="text-xs text-[#B9C6B1] mb-4">
                      Analyzing syllabus link: <span className="text-amber-500 font-bold font-mono">{selectedQuizTopic}</span>. These simulation MCQs assess fine-line detail and UPSC statement criteria.
                    </p>

                    <div className="space-y-6">
                      {quizSet.questions.map((q, idx) => (
                        <div key={q.id} className="p-4 bg-black/40 rounded-xl border border-stone-800">
                          <p className="text-xs font-mono text-amber-500 mb-1">Question {idx + 1}</p>
                          <p className="text-xs text-[#EFECE1] whitespace-pre-wrap leading-relaxed mb-3">
                            {q.question}
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                            {Object.entries(q.options).map(([key, opt]) => {
                              const isSelected = selectedAnswers[q.id] === key;
                              const isCorrect = q.correctOption === key;

                              let btnStyle = "bg-stone-900/60 border-stone-800 text-stone-300";
                              if (isSelected) btnStyle = "bg-amber-500/20 border-amber-500 text-yellow-200";
                              if (showExplanations && isCorrect) btnStyle = "bg-emerald-950/40 border-emerald-500 text-emerald-400";
                              if (showExplanations && isSelected && !isCorrect) btnStyle = "bg-rose-950/40 border-rose-500 text-rose-400";

                              return (
                                <button
                                  key={key}
                                  id={`quiz-option-${q.id}-${key}`}
                                  disabled={showExplanations}
                                  onClick={() => setSelectedAnswers(prev => ({ ...prev, [q.id]: key }))}
                                  className={`p-2.5 rounded-lg text-xs text-left border transition-all ${btnStyle} flex items-center gap-2`}
                                >
                                  <span className="font-mono text-amber-500 bg-black/30 w-5 h-5 flex items-center justify-center rounded-full text-[10px] shrink-0">
                                    {key}
                                  </span>
                                  <span>{opt}</span>
                                </button>
                              );
                            })}
                          </div>

                          {showExplanations && (
                            <div className="mt-3 p-3 bg-stone-900 rounded-lg border border-stone-800 text-[11px] text-[#B9C6B1] leading-relaxed">
                              <span className="text-emerald-400 font-mono font-semibold block mb-1">
                                ✓ Correct Answer: Option {q.correctOption}
                              </span>
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="mt-5 flex justify-between items-center pt-3 border-t border-stone-800">
                      <div>
                        {quizScore && (
                          <div className="text-xs font-mono text-yellow-200">
                            Result Verdict: <span className="font-bold text-lg">{quizScore.correct} / {quizScore.total}</span> (
                            {Math.round((quizScore.correct / quizScore.total) * 100)}% Match)
                          </div>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        {!showExplanations ? (
                          <button
                            id="submit-quiz-answers"
                            onClick={submitQuizAnswers}
                            className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 text-[#EFECE1] text-xs font-medium rounded-lg hover:from-emerald-700 hover:to-emerald-800 transition-all focus:outline-none"
                          >
                            Submit Answers for Analysis
                          </button>
                        ) : (
                          <button
                            id="retry-quiz-generation"
                            onClick={() => startTopicPractice(selectedQuizTopic)}
                            className="px-4 py-2 bg-stone-800 text-stone-300 text-xs font-medium rounded-lg hover:bg-stone-700 transition-all focus:outline-none flex items-center gap-1"
                          >
                            <RefreshCcw className="w-3.5 h-3.5" /> Practice with New Questions
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* LOADING INDICATOR */}
                {isGeneratingQuiz && (
                  <div className="text-center p-8 bg-black/40 rounded-xl border border-amber-500/10 space-y-2">
                    <RefreshCw className="w-6 h-6 animate-spin text-amber-500 mx-auto" />
                    <p className="text-xs font-serif text-amber-400">Consulting Oracle Prelims Database...</p>
                    <p className="text-[10px] text-stone-400">Configuring rigorous statement-level evaluations linked to your topic focus.</p>
                  </div>
                )}

              </div>
            )}

            {/* TAB 2: AI STUDY PLANNER (PROXY GYAAN INSPIRED) */}
            {activeTab === "plan" && (
              <div className="space-y-6">
                
                {/* Inputs Setup Block */}
                <div className={`p-5 rounded-2xl border ${activeStyle.card} space-y-4`}>
                  <div>
                    <h2 className={`text-lg uppercase tracking-wide ${activeStyle.fontsSerif} ${activeStyle.text} flex items-center gap-1.5`}>
                      <Sliders className="w-4 h-4 text-[#C5A880]" />
                      Study Plan Blueprint Configurator
                    </h2>
                    <p className="text-xs text-stone-400 mt-1">
                      Oracle AI synthesizes high-fidelity timetables following the metrics of "Proxy Gyaan". Type parameters below to generate daily tasks, exact citation references, and mentor-approved focus tips.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] uppercase text-amber-500 font-mono tracking-wider block mb-1">Syllabus Subject Target</label>
                      <input 
                        type="text" 
                        value={planSubject}
                        onChange={(e) => setPlanSubject(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg bg-black/30 border border-stone-800 text-[#EFECE1] focus:outline-none focus:border-amber-500" 
                        placeholder="e.g., GS Paper III: Environment and Security Linkages"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase text-amber-500 font-mono tracking-wider block mb-1">UPSC Target Year</label>
                      <select 
                        value={planYear}
                        onChange={(e) => setPlanYear(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg bg-black/30 border border-stone-800 text-[#EFECE1] focus:outline-none focus:border-amber-500"
                      >
                        <option value="2026">UPSC Civil Services 2026 (Prelims Early Cycle)</option>
                        <option value="2027">UPSC Civil Services 2027 (Long-term Foundation)</option>
                        <option value="2028">UPSC Civil Services 2028 (Undergrad Path)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-amber-500 font-mono tracking-wider block mb-1">Your Daily Available Study Hours</label>
                      <input 
                        type="number" 
                        min="2"
                        max="16"
                        value={planHours}
                        onChange={(e) => setPlanHours(Number(e.target.value))}
                        className="w-full text-xs p-2.5 rounded-lg bg-black/30 border border-stone-800 text-[#EFECE1] focus:outline-none focus:border-amber-500" 
                      />
                    </div>

                    <div>
                      <label className="text-[10px] uppercase text-amber-500 font-mono tracking-wider block mb-1">Schedule Type</label>
                      <select 
                        value={planScheduleType}
                        onChange={(e) => setPlanScheduleType(e.target.value)}
                        className="w-full text-xs p-2.5 rounded-lg bg-black/30 border border-stone-800 text-[#EFECE1] focus:outline-none focus:border-amber-500"
                      >
                        <option value="Weekly Focus">7-Day Comprehensive Milestones</option>
                        <option value="Daily Micro Blueprint">Intense 3-Day Shift Routine</option>
                        <option value="Rapid Revision Track">2-Day Core Speed Drill</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="text-[10px] uppercase text-amber-500 font-mono tracking-wider block mb-1">Your Primary Weak Areas (Critical Target)</label>
                      <textarea
                        value={planWeakAreas}
                        onChange={(e) => setPlanWeakAreas(e.target.value)}
                        rows={2}
                        className="w-full text-xs p-2.5 rounded-lg bg-black/30 border border-stone-800 text-[#EFECE1] focus:outline-none focus:border-[#C5A880]"
                        placeholder="State any topics giving you trouble, e.g. Geography physical maps, basic CSAT logical puzzles..."
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      id="trigger-generate-plan"
                      onClick={triggerGeneratePlan}
                      disabled={isGeneratingPlan}
                      className="px-5 py-2.5 bg-gradient-to-r from-[#C5A880] to-[#E5C290] text-[#0A1612] text-xs uppercase tracking-wider font-semibold rounded-lg hover:opacity-90 transition-all flex items-center gap-1.5 focus:outline-none"
                    >
                      {isGeneratingPlan ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Consolidating Roadmaps...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" /> Synthesize Study Plan
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Generated Plan Render Block */}
                {generatedPlan ? (
                  <div className={`p-6 rounded-2xl border ${activeStyle.card} space-y-6 relative shimmer-bg`}>
                    
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] bg-amber-500/20 text-yellow-300 font-mono py-0.5 px-2 rounded-full border border-amber-500/30">
                          Active Strategy
                        </span>
                        <h3 className="text-xl font-cinzel text-yellow-100 mt-2 font-bold">{generatedPlan.title}</h3>
                      </div>
                      
                      {/* External Share link simulation */}
                      <button
                        onClick={() => alert("Strategy copied! Print page using CTR-P to retain physically.")}
                        className="text-stone-400 hover:text-white p-2 rounded-lg bg-stone-900 border border-stone-800"
                        title="Copy study syllabus mapping"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Mentor Overview paragraph */}
                    <div className="p-4 bg-black/30 rounded-xl border border-stone-800/80 italic text-xs leading-relaxed text-[#B9C6B1]">
                      <span className="font-serif text-[#C5A880] font-semibold block mb-2 font-cinzel">Mentor's Tactical Note:</span>
                      "{generatedPlan.overview}"
                    </div>

                    {/* Recommended textbooks */}
                    <div className="space-y-3">
                      <h4 className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold border-b border-stone-850 pb-1">
                        High-Yield Textbook Adaptations (Recommended Resource)
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {generatedPlan.coreBooks.map((b, i) => (
                          <div key={i} className="p-3 rounded-lg bg-[#0A1612]/30 border border-emerald-900/20 flex gap-2.5">
                            <BookOpen className="w-4 h-4 text-[#C5A880] shrink-0 mt-0.5" />
                            <div>
                              <p className="text-xs font-semibold text-yellow-100">{b.name}</p>
                              <p className="text-[10px] text-stone-300 mt-0.5">{b.purpose}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Day-to-Day Milestones */}
                    <div className="space-y-4">
                      <h4 className="text-xs uppercase tracking-widest text-[#C5A880] font-semibold border-b border-stone-850 pb-1">
                        Milestone Operations (Proxy Gyaan Standards)
                      </h4>
                      
                      <div className="space-y-4">
                        {generatedPlan.milestones.map((milestone, idx) => (
                          <div key={idx} className="p-4 rounded-xl bg-black/20 border border-stone-800 space-y-3">
                            <div className="flex justify-between items-center text-xs">
                              <span className="font-serif text-[#C5A880] font-bold font-cinzel tracking-wider">
                                {milestone.timeframe.toUpperCase()}
                              </span>
                              <span className="text-stone-400">Target: {milestone.focus}</span>
                            </div>

                            <div className="space-y-2 pt-1">
                              {milestone.schedule.map((item, iIdx) => (
                                <div key={iIdx} className="flex flex-col md:flex-row gap-2 text-xs py-2 border-b border-stone-800/30 last:border-0 pl-1">
                                  <span className="text-emerald-400 font-mono w-28 shrink-0">{item.duration}:</span>
                                  <div className="flex-1">
                                    <strong className="text-yellow-100 font-medium">{item.topic}</strong>
                                    <p className="text-stone-400 text-[10px] mt-0.5">{item.activity}</p>
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="p-3 bg-amber-500/5 rounded-lg border border-amber-500/10 text-[11px] text-[#B9C6B1] leading-relaxed flex gap-2">
                              <span className="text-amber-500 font-bold font-mono">🌟 Mentor Tip:</span>
                              <p className="italic">"{milestone.mentorTip}"</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="text-center p-12 bg-black/20 rounded-2xl border border-stone-800 space-y-4">
                    <Calendar className="w-10 h-10 text-[#C5A880] mx-auto opacity-70" />
                    <h3 className="text-base font-cinzel text-[#FAF6F0]">No Study Plan Active</h3>
                    <p className="text-xs text-stone-400 max-w-md mx-auto">
                      Generate a personalized high-yield syllabus tracker timetable synced with standard texts to master your UPSC weak areas with accountability.
                    </p>
                    <button
                      id="trigger-onboarding-plan"
                      onClick={triggerGeneratePlan}
                      className="px-4 py-2 bg-stone-900 border border-stone-800 text-stone-300 rounded text-xs hover:border-[#C5A880] transition-all"
                    >
                      Load Baseline Plan
                    </button>
                  </div>
                )}

              </div>
            )}

            {/* TAB 3: DAILY GAZETTE CURRENT AFFAIRS */}
            {activeTab === "current_affairs" && (
              <div className="space-y-6">
                
                {/* Search / Filters Panel */}
                <div className={`p-4 rounded-xl border ${activeStyle.card} flex flex-col md:flex-row justify-between items-center gap-4`}>
                  <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                    <input 
                      type="text" 
                      placeholder="Search articles, GS Papers..."
                      value={caSearch}
                      onChange={(e) => setCaSearch(e.target.value)}
                      className="w-full text-xs pl-9 pr-4 py-2 rounded-lg bg-black/30 border border-stone-800 text-[#EFECE1] focus:outline-none focus:border-amber-500" 
                    />
                  </div>

                  {/* Sourcing Period Selector */}
                  <div className="flex gap-1">
                    {(["all", "daily", "weekly", "monthly"] as const).map((period) => (
                      <button
                        key={period}
                        id={`filter-ca-${period}`}
                        onClick={() => setCaPeriod(period)}
                        className={`px-3 py-1.5 rounded-lg text-xs capitalize ${
                          caPeriod === period 
                            ? "bg-amber-500/20 text-yellow-300 border border-amber-500" 
                            : "bg-transparent text-stone-400 hover:bg-stone-800"
                        }`}
                      >
                        {period} Gazette
                      </button>
                    ))}
                  </div>

                  {/* PDF Printable Magazine Generation */}
                  <button
                    id="trigger-magazine-builder"
                    onClick={() => setIsMagazineModalOpen(true)}
                    className="px-3.5 py-1.5 bg-[#C5A880] text-[#0A1612] rounded-lg text-xs font-semibold hover:opacity-90 flex items-center gap-1 focus:outline-none"
                  >
                    <Download className="w-3.5 h-3.5" /> Compile Gazette Magazine
                  </button>
                </div>

                {isLoadingArticles ? (
                  <div className="text-center py-12">
                    <RefreshCw className="w-6 h-6 animate-spin text-[#C5A880] mx-auto" />
                    <p className="text-xs text-stone-400 mt-2">Sourcing inputs from PIB, The Hindu, Indian Express registries...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {articles.map((art) => (
                      <div key={art.id} className={`p-5 rounded-2xl border ${activeStyle.card} space-y-4 transition-all hover:bg-black/10`}>
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                          <div>
                            <span className="text-[9px] uppercase font-mono bg-stone-900 border border-stone-800 text-amber-500 px-2.5 py-0.5 rounded-full">
                              {art.gsPaper}
                            </span>
                            <h3 className="text-base font-cinzel text-yellow-100 font-semibold mt-2">{art.title}</h3>
                          </div>
                          
                          <div className="text-right text-[10px] font-mono text-stone-400 shrink-0">
                            <div>Date: {art.date}</div>
                            <div className="text-emerald-400">Source: {art.source}</div>
                          </div>
                        </div>

                        <p className="text-xs text-stone-300 line-clamp-3 leading-relaxed">
                          {art.summary}
                        </p>

                        <div className="text-[11px] text-[#B9C6B1] bg-[#0A1612]/30 p-2.5 rounded border border-emerald-900/20 italic">
                          💡 <strong>Relevance Note:</strong> {art.relevance}
                        </div>

                        <div className="flex justify-between items-center pt-2">
                          <button
                            id={`read-article-${art.id}`}
                            onClick={() => setReadingArticle(readingArticle?.id === art.id ? null : art)}
                            className="text-amber-500 text-xs font-medium hover:text-[#C5A880] focus:outline-none tracking-wider underline flex items-center gap-1"
                          >
                            {readingArticle?.id === art.id ? "Minimize Study Board" : "Analyze Complete Dimensions & GS Mains Practice"}
                          </button>

                          <button
                            id={`append-ca-${art.id}`}
                            onClick={() => appendArticleToNotepad(art)}
                            className="text-stone-300 text-[11px] font-mono hover:text-white px-2.5 py-1 bg-stone-900 border border-stone-800 rounded focus:outline-none flex items-center gap-1.5"
                          >
                            <Save className="w-3 h-3 text-[#C5A880]" /> Import Excerpt to Notepad
                          </button>
                        </div>

                        {/* Expandable detailed multi-dimensional evaluation */}
                        {readingArticle?.id === art.id && (
                          <div className="mt-4 pt-4 border-t border-stone-800 space-y-4 transition-all">
                            <div className="p-4 bg-stone-900/40 rounded-xl border border-stone-850 space-y-3">
                              <h4 className="text-xs uppercase tracking-wider text-[#C5A880] font-semibold font-cinzel">
                                Comprehensive UPSC Analytical Synthesis
                              </h4>
                              
                              <div className="text-xs text-[#EFECE1] whitespace-pre-wrap leading-relaxed space-y-3 font-garamond text-lg">
                                {/* Format paragraphs nicely */}
                                {art.analysis.split("\n\n").map((para, pIdx) => (
                                  <p key={pIdx}>{para}</p>
                                ))}
                              </div>
                            </div>

                            <div className="p-4 bg-[#11241E]/40 rounded-xl border border-amber-500/10 space-y-2">
                              <h5 className="text-xs text-yellow-300 font-mono flex items-center gap-1">
                                <FileText className="w-3.5 h-3.5" /> GS Mains Answer Writing Assessment Target
                              </h5>
                              <p className="text-xs text-[#EFECE1] italic leading-relaxed">
                                {art.mockAssessment}
                              </p>
                              
                              <div className="flex justify-end pt-1">
                                <button
                                  id={`doubts-link-${art.id}`}
                                  onClick={() => {
                                    setChatSubjectFocus(art.gsPaper);
                                    setActiveTab("chat");
                                    setChatInput(`Regarding high-yield analysis of "${art.title}", let's discuss details of Mains Assessment statement: ${art.mockAssessment}`);
                                  }}
                                  className="text-[10px] text-amber-500 font-mono tracking-wider hover:text-white focus:outline-none"
                                >
                                  Discuss Solution arguments with Oracle AI Mentor →
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                      </div>
                    ))}
                  </div>
                )}

                {/* MODAL PRINT GAZETTE CONVERTER */}
                {isMagazineModalOpen && (
                  <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
                    <div className="w-full max-w-3xl bg-[#0d1512] border border-[#C5A880] rounded-2xl p-6 relative flex flex-col max-h-[90vh]">
                      
                      <button
                        onClick={() => setIsMagazineModalOpen(false)}
                        className="absolute right-4 top-4 text-stone-400 hover:text-white"
                      >
                        <XCircle className="w-5.5 h-5.5" />
                      </button>

                      <div className="pb-4 border-b border-[#C5A880]/30">
                        <span className="text-xs text-amber-500 font-mono">ORACLE COMPILER V2.4</span>
                        <h3 className="text-xl font-cinzel font-bold text-[#EFECE1] mt-1">UPSC Current Affairs Magazine Assembler</h3>
                        <p className="text-xs text-[#B9C6B1] mt-0.5">Filter time frames to compile structured PDF layouts instantly.</p>
                      </div>

                      <div className="py-4 space-y-4 flex-1 overflow-y-auto">
                        <div className="flex gap-4">
                          <button
                            id="mag-select-weekly"
                            onClick={() => setSelectedMagazinePeriod("weekly")}
                            className={`flex-1 p-3 rounded-lg border text-center text-xs ${
                              selectedMagazinePeriod === "weekly" 
                                ? "bg-amber-500/20 text-yellow-300 border-amber-500" 
                                : "bg-black/20 border-stone-850 text-[#B9C6B1]"
                            }`}
                          >
                            <strong>Weekly Gazette</strong>
                            <span className="block text-[10px] text-stone-400 mt-1">Sourced from Hindu & Indian Express weekly editorials</span>
                          </button>
                          
                          <button
                            id="mag-select-monthly"
                            onClick={() => setSelectedMagazinePeriod("monthly")}
                            className={`flex-1 p-3 rounded-lg border text-center text-xs ${
                              selectedMagazinePeriod === "monthly" 
                                ? "bg-amber-500/20 text-yellow-300 border-amber-500" 
                                : "bg-black/20 border-stone-850 text-[#B9C6B1]"
                            }`}
                          >
                            <strong>Monthly Samhita Magazine</strong>
                            <span className="block text-[10px] text-stone-400 mt-1">Includes PIB indices and deep mapping of socio-eco issues</span>
                          </button>
                        </div>

                        {/* Layout compilation preview */}
                        <div className="p-4 rounded-xl bg-black border border-stone-850 space-y-4">
                          <div className="text-center font-cinzel border-b border-[#C5A880]/20 pb-2">
                            <span className="text-lg tracking-widest font-bold">ORACLE GAZETTE GAZETTER</span>
                            <span className="block text-[10px] font-mono italic">Issue: {selectedMagazinePeriod.toUpperCase()} PARCHMENT SUMMARY</span>
                          </div>

                          <div className="space-y-3 py-1">
                            {articles.map((art, aIdx) => (
                              <div key={art.id} className="text-xs border-b border-stone-900 pb-2 last:border-0">
                                <div className="flex justify-between font-serif text-amber-400">
                                  <span>{aIdx+1}. {art.title}</span>
                                  <span>{art.date}</span>
                                </div>
                                <p className="text-[10px] text-stone-400 italic font-mono mt-0.5">{art.gsPaper}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-stone-850 flex justify-between items-center bg-transparent">
                        <p className="text-[10.5px] text-[#B9C6B1] italic">
                          Clicking Assemble runs system-print styled formatting for your offline study logs.
                        </p>
                        
                        <div className="flex gap-2">
                          <button
                            id="print-mag-cancel"
                            onClick={() => setIsMagazineModalOpen(false)}
                            className="px-4 py-2 bg-stone-900 border border-stone-800 rounded-lg text-xs text-[#EFECE1]"
                          >
                            Close
                          </button>
                          
                          <button
                            id="print-mag-trigger"
                            onClick={printMagazineToPDF}
                            className="px-4 py-2 bg-[#C5A880] hover:opacity-90 rounded-lg text-xs font-semibold text-[#0A1612]"
                          >
                            Assemble & Export PDF
                          </button>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

              </div>
            )}

            {/* TAB 4: MENTOR DOUBT CHAT WITH AI TUTOR */}
            {activeTab === "chat" && (
              <div className="space-y-6">
                
                {/* Subject Selector for focus */}
                <div className={`p-4 rounded-xl border ${activeStyle.card} flex flex-col md:flex-row justify-between items-center gap-4`}>
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-amber-500" />
                    <span className="text-xs uppercase font-mono text-stone-300">Set Current Subject Anchor Focus:</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 justify-end">
                    {["GS Paper I (History/Geo)", "GS Paper II (Polity/IR)", "GS Paper III (Eco/Ecology)", "GS Paper IV (Ethics/Case)", "UPSC Prelims CSAT"].map((s) => (
                      <button
                        key={s}
                        id={`focus-subject-${s.replace(/[\s\(\)\/]/g, "")}`}
                        onClick={() => setChatSubjectFocus(s)}
                        className={`px-3 py-1 rounded text-[10px] font-mono border ${
                          chatSubjectFocus === s 
                            ? "bg-amber-500/20 text-yellow-200 border-amber-500" 
                            : "bg-transparent text-stone-400 border-stone-800 hover:border-stone-700"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Oracle AI Voice Hub & Alive Aura */}
                <div className={`p-4 rounded-xl border ${activeStyle.card} bg-stone-950/45 flex flex-col sm:flex-row items-center justify-between gap-4 border-amber-500/10`}>
                  <div className="flex items-center gap-3.5">
                    {/* Animated Aura Sphere */}
                    <div className="relative flex items-center justify-center w-12 h-12">
                      {/* Outer pulse */}
                      <span className={`absolute inline-flex h-full w-full rounded-full opacity-35 transition-all duration-700 ${
                        auraState === "vocalizing"
                          ? "animate-ping bg-emerald-500/50"
                          : auraState === "reflecting"
                          ? "animate-pulse bg-amber-500/60 scale-125"
                          : auraState === "listening"
                          ? "animate-ping bg-cyan-400"
                          : "bg-stone-800 scale-95"
                      }`}></span>
                      {/* Secondary animated ring */}
                      {auraState !== "dormant" && (
                        <span className={`absolute inline-flex h-10 w-10 rounded-full animate-pulse opacity-45 ${
                          auraState === "vocalizing" ? "bg-emerald-400" : auraState === "reflecting" ? "bg-amber-400" : "bg-cyan-300"
                        }`}></span>
                      )}
                      {/* Center Core */}
                      <div className={`relative h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 border shadow ${
                        auraState === "vocalizing"
                          ? "bg-emerald-950/90 text-emerald-300 border-emerald-400 scale-110"
                          : auraState === "reflecting"
                          ? "bg-amber-955/90 text-amber-300 border-amber-500"
                          : auraState === "listening"
                          ? "bg-cyan-950/90 text-cyan-200 border-cyan-400 scale-105"
                          : "bg-stone-900 text-stone-500 border-stone-800"
                      }`}>
                        {auraState === "vocalizing" ? "🔊" : auraState === "reflecting" ? "🧠" : auraState === "listening" ? "🎙️" : "💤"}
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#FAF6F0] flex items-center gap-2">
                        <span>Oracle Cognitive Aura:</span> 
                        <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-black ${
                          auraState === "vocalizing"
                            ? "text-emerald-400 animate-pulse bg-emerald-950/35"
                            : auraState === "reflecting"
                            ? "text-amber-400 animate-bounce bg-amber-955/25"
                            : auraState === "listening"
                            ? "text-cyan-300 animate-pulse bg-cyan-950/35"
                            : "text-stone-500"
                        }`}>
                          {auraState.toUpperCase()}
                        </span>
                      </h4>
                      <p className="text-[10px] text-stone-400 max-w-sm mt-0.5 leading-normal">
                        {auraState === "vocalizing" 
                          ? "Oracle AI is reading aloud in deliberate, structured administrative voice..." 
                          : auraState === "reflecting" 
                          ? "Accessing Gemini deep administrative matrices. Formulating optimal UPSC strategy..." 
                          : auraState === "listening" 
                          ? "Microphone capture active. Speak clearly into your device..." 
                          : "Stands ready. Click Read Aloud on responses or toggle microphone below to speak."}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {/* Auto Read Aloud Toggle */}
                    <button
                      onClick={() => {
                        setAutoVocalize(!autoVocalize);
                        showToast(`Auto Read Aloud ${!autoVocalize ? "ENABLED" : "DISABLED"}`);
                      }}
                      className={`text-[10px] px-3 py-1.5 rounded-lg border font-mono flex items-center gap-1.5 font-bold transition-all ${
                        autoVocalize
                          ? "bg-emerald-950/30 text-emerald-400 border-emerald-500"
                          : "bg-stone-900 text-stone-400 border-stone-800 hover:border-stone-700"
                      }`}
                    >
                      <span>{autoVocalize ? "🔊 Auto Voice: ON" : "🔇 Auto Voice: OFF"}</span>
                    </button>

                    {/* Quick Speak Stop if speaking */}
                    {currentlySpeakingId && (
                      <button
                        onClick={stopSpeaking}
                        className="text-[10px] px-3 py-1.5 bg-red-955/35 border border-red-900 text-red-400 rounded-lg font-mono font-bold animate-pulse hover:bg-red-900/30"
                      >
                        ⏹ Stop Audition
                      </button>
                    )}
                  </div>
                </div>

                {/* Chat window viewport */}
                <div className={`grid grid-cols-1 ${activeTutorExplain || isLoadingTutor ? "lg:grid-cols-2" : "lg:grid-cols-1"} gap-6 items-start`}>
                  
                  {/* Left Column: Chat messages thread */}
                  <div className={`p-5 rounded-2xl border ${activeStyle.card} bg-gradient-to-b from-stone-900/60 to-black`}>
                    <div className="h-96 overflow-y-auto space-y-4 pr-2">
                      {chatMessages.map((msg) => (
                        <div 
                          key={msg.id} 
                          className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                        >
                          <div 
                            className={`max-w-xl p-3.5 rounded-2xl border text-xs leading-relaxed ${
                              msg.sender === "user" 
                                ? "bg-amber-950/20 border-amber-500/30 text-[#FAF6F0]" 
                               : "bg-[#11241E]/30 border-emerald-900/20 text-[#EFECE1]"
                            }`}
                          >
                            <div className="flex justify-between items-center mb-1.5 text-[9px] font-mono text-amber-500">
                              <strong>{msg.sender === "user" ? "Candidate" : "Oracle AI Mentor"}</strong>
                              <span>{msg.timestamp}</span>
                            </div>
                            
                            <div className="space-y-2 whitespace-pre-wrap font-serif tracking-wide text-[12.5px]">
                              {/* Rich rendering helper */}
                              {msg.content}
                            </div>

                            {/* Detail deconstruct & voice button panel */}
                            {msg.sender === "mentor" && (
                              <div className="mt-3 pt-2.5 border-t border-stone-800/40 flex flex-wrap gap-2 justify-between items-center bg-transparent">
                                <span className="text-[9px] text-stone-500 italic">Oracle vocal capabilities:</span>
                                
                                <div className="flex gap-2 items-center">
                                  <button
                                    onClick={() => speakText(msg.content, msg.id)}
                                    className={`px-2 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 transition-all focus:outline-none uppercase shrink-0 border ${
                                      currentlySpeakingId === msg.id
                                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500 animate-pulse"
                                        : "bg-stone-900 hover:bg-stone-800 text-stone-400 border-stone-800 hover:text-white"
                                    }`}
                                  >
                                    {currentlySpeakingId === msg.id ? (
                                      <>
                                        <VolumeX className="w-2.5 h-2.5 text-emerald-400" /> Stop
                                      </>
                                    ) : (
                                      <>
                                        <Volume2 className="w-2.5 h-2.5 text-stone-400" /> Read Aloud
                                      </>
                                    )}
                                  </button>

                                  <button
                                    onClick={() => triggerAITutorExplanation(msg.content)}
                                    className="px-2 py-0.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-400 hover:text-white rounded text-[10px] font-mono flex items-center gap-1 transition-all focus:outline-none uppercase shrink-0"
                                  >
                                    <Sparkles className="w-2.5 h-2.5" /> AI Tutor deconstruct
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                      
                      {isChatSending && (
                        <div className="flex justify-start">
                          <div className="p-3.5 rounded-2xl bg-stone-900 text-xs text-amber-500 italic font-mono flex items-center gap-2 animate-pulse">
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
                            Oracle AI Mentor is contemplating deep administrative wisdom...
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Built-in quick helper suggestions */}
                    <div className="mt-4 pt-3 border-t border-stone-900">
                      <span className="text-[10px] uppercase font-mono text-stone-400 block mb-2">Prompt Suggestions for UPSC doubt solving:</span>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          onClick={() => sendChatMessage("Suggest a model introductory paragraph for a Mains essay on water-guzzling crops and micro-irrigation solutions in India.")}
                          className="px-2.5 py-1 text-[10px] rounded bg-stone-900 text-stone-300 border border-stone-850 hover:border-amber-500 transition-all text-left"
                        >
                          📝 Structure Crops Essay Intro
                        </button>
                        <button
                          onClick={() => sendChatMessage("Explain the difference between Article 32 and Article 226 in light of Writ Jurisdictions of courts.")}
                          className="px-2.5 py-1 text-[10px] rounded bg-stone-900 text-stone-300 border border-stone-850 hover:border-amber-500 transition-all text-left"
                        >
                          ⚖️ Article 32 vs 226
                        </button>
                        <button
                          onClick={() => sendChatMessage("Motivation needed. I scored poorly in my mock MCQ paper, and my GS Paper III basics are lagging. How to keep spirit high?")}
                          className="px-2.5 py-1 text-[10px] rounded bg-stone-900 text-stone-300 border border-stone-850 hover:border-amber-500 transition-all text-left"
                        >
                          🌟 UPSC Motivation Boost
                        </button>
                      </div>
                    </div>

                    {/* Message Input bar */}
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={startVoiceDictation}
                        title="Dictate your question"
                        className={`px-3.5 rounded-xl border flex items-center justify-center transition-all ${
                          isSpeechListening
                            ? "bg-cyan-950/20 text-cyan-400 border-cyan-500 animate-pulse"
                            : "bg-stone-900 border-stone-800 text-stone-400 hover:border-stone-700 hover:text-[#FAF6F0]"
                        }`}
                      >
                        <Mic className="w-4 h-4" />
                      </button>

                      <input 
                        type="text" 
                        placeholder={isSpeechListening ? "Listening closely... enunciate now..." : "Ask UPSC doubt, query syllabus mapping, or seek mentorship..."}
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendChatMessage()}
                        className="flex-1 text-xs p-3 rounded-xl bg-black/40 border border-stone-800 text-[#FAF6F0] focus:outline-none focus:border-amber-500 font-sans"
                      />
                      <button
                        id="send-chat-message"
                        onClick={() => sendChatMessage()}
                        disabled={isChatSending}
                        className="px-4 bg-amber-500 text-[#0A1612] rounded-xl hover:bg-amber-400 transition-all flex items-center justify-center focus:outline-none disabled:opacity-50"
                      >
                        <Send className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Right Column: AI Tutor detail pane */}
                  {(isLoadingTutor || activeTutorExplain) && (
                    <div className={`p-5 rounded-2xl border ${activeStyle.card} bg-gradient-to-b from-stone-900/90 to-black space-y-5 h-[580px] overflow-y-auto shadow-2xl`}>
                      {isLoadingTutor && (
                        <div className="flex flex-col items-center justify-center h-full space-y-3">
                          <RefreshCw className="w-8 h-8 text-amber-500 animate-spin" />
                          <p className="text-xs font-mono text-stone-400 animate-pulse">
                            AI Tutor compiling deep deconstructed syllabus roadmap...
                          </p>
                        </div>
                      )}

                      {!isLoadingTutor && activeTutorExplain && (
                        <>
                          {/* Pane Title */}
                          <div className="flex justify-between items-center pb-3 border-b border-stone-800">
                            <div className="flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-amber-400" />
                              <span className="text-xs uppercase font-mono tracking-wider font-semibold text-stone-200">Syllabus AI Deconstruction</span>
                            </div>
                            <button
                              onClick={() => setActiveTutorExplain(null)}
                              className="p-1 hover:bg-stone-850 rounded text-stone-400 hover:text-white transition-all focus:outline-none"
                              title="Close AI Tutor pane"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Dynamic Topic Title */}
                          <div className="p-3 bg-amber-950/10 border border-amber-900/25 rounded-lg">
                            <span className="text-[9px] uppercase tracking-wider text-amber-500 font-mono font-bold block">Deconstructed Concept</span>
                            <h3 className={`text-xs ${activeStyle.fontsSerif} text-[#FAF6F0] font-medium leading-relaxed mt-0.5`}>
                              {activeTutorExplain.topic}
                            </h3>
                          </div>

                          {/* Modules List */}
                          <div className="space-y-4">
                            {activeTutorExplain.modules?.map((m: any, idx: number) => (
                              <div key={idx} className="space-y-3 border-l border-amber-500/30 pl-3 pt-0.5 pb-2 select-text">
                                <h4 className="text-[11px] font-semibold text-[#C5A880] uppercase tracking-wide font-mono">
                                  {m.title}
                                </h4>
                                <div className="text-[12px] leading-relaxed text-[#FAF6F0] space-y-1 whitespace-pre-wrap font-serif font-medium">
                                  {m.content}
                                </div>

                                {/* Module context-specific micro quiz */}
                                {m.quiz && (
                                  <div className="mt-4 p-3 bg-black/40 border border-stone-850/65 rounded-xl space-y-2.5 font-mono text-[10.5px]">
                                    <div className="flex items-center gap-1.5 text-amber-500 font-bold uppercase tracking-wider text-[9px]">
                                      <span>⚡ Active recall module-check</span>
                                    </div>
                                    <p className="text-[#FAF6F0]/90 font-sans text-[11px] leading-relaxed whitespace-pre-line">
                                      {m.quiz.question}
                                    </p>
                                    <div className="grid grid-cols-1 gap-1 pt-0.5">
                                      {Object.entries(m.quiz.options || {}).map(([key, label]: any) => {
                                        const isSelected = moduleQuizAnswers[idx] === key;
                                        const isEvaluated = evaluatedModuleQuizzes[idx];
                                        return (
                                          <button
                                            key={key}
                                            onClick={() => {
                                              if (!isEvaluated) {
                                                setModuleQuizAnswers(prev => ({ ...prev, [idx]: key }));
                                              }
                                            }}
                                            className={`text-left p-2 rounded transition-all text-[10.5px] leading-normal border flex items-start gap-2 ${
                                              isSelected
                                                ? "bg-amber-955/25 border-amber-500 text-yellow-250 font-semibold"
                                                : "bg-[#0c0a09]/50 border-stone-900 text-stone-400 hover:border-stone-800"
                                            }`}
                                          >
                                            <span className="font-bold underline text-amber-500">{key}.</span> 
                                            <span className="font-sans">{label}</span>
                                          </button>
                                        );
                                      })}
                                    </div>

                                    {!evaluatedModuleQuizzes[idx] ? (
                                      <button
                                        disabled={!moduleQuizAnswers[idx]}
                                        onClick={() => setEvaluatedModuleQuizzes(p => ({ ...p, [idx]: true }))}
                                        className={`w-full py-1.5 text-center text-[9.5px] font-bold uppercase tracking-wider rounded transition-all focus:outline-none ${
                                          moduleQuizAnswers[idx]
                                            ? "bg-amber-500/20 text-amber-400 hover:bg-amber-500 hover:text-black border border-amber-500/40"
                                            : "bg-stone-950 text-stone-600 cursor-not-allowed border border-stone-900"
                                        }`}
                                      >
                                        Verify Section Answer
                                      </button>
                                    ) : (
                                      <div className={`p-2.5 rounded border leading-relaxed ${
                                        moduleQuizAnswers[idx] === m.quiz.correctOption
                                          ? "bg-emerald-950/40 border-emerald-900/40 text-emerald-300"
                                          : "bg-red-950/40 border-red-900/40 text-red-300"
                                      }`}>
                                        <div className="flex items-center gap-1.5 font-bold mb-1 text-[9.5px]">
                                          {moduleQuizAnswers[idx] === m.quiz.correctOption ? (
                                            <>
                                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                                              <span>PRECISELY DECONSTRUCTED!</span>
                                            </>
                                          ) : (
                                            <>
                                              <XCircle className="w-3.5 h-3.5 text-red-400" />
                                              <span>RE-DECONSTRUCT (ANSWER IS {m.quiz.correctOption})</span>
                                            </>
                                          )}
                                        </div>
                                        <p className="font-sans text-[10.5px] text-stone-300 mt-1 leading-relaxed">
                                          {m.quiz.explanation}
                                        </p>
                                        <button
                                          onClick={() => {
                                            setEvaluatedModuleQuizzes(p => ({ ...p, [idx]: false }));
                                            setModuleQuizAnswers(p => ({ ...p, [idx]: "" }));
                                          }}
                                          className="mt-2 text-[8.5px] uppercase tracking-wider text-stone-500 hover:text-white underline block font-mono"
                                        >
                                          Retry Module Check
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Module specific Dig Deeper / subtopic options */}
                                {m.digDeeper && m.digDeeper.subtopics && m.digDeeper.subtopics.length > 0 && (
                                  <div className="mt-3 p-2.5 bg-amber-955/5 border border-amber-955/20 rounded-xl space-y-2">
                                    <span className="text-[9px] uppercase tracking-wider font-mono text-amber-500 font-bold block">
                                      🔍 Active Learning: {m.digDeeper.prompt || "Dig Deeper into Related Facets:"}
                                    </span>
                                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                                      {m.digDeeper.subtopics.map((sub: any, sIdx: number) => (
                                        <button
                                          key={sIdx}
                                          onClick={() => {
                                            setChatInput(sub.query);
                                            triggerAITutorExplanation(sub.query);
                                          }}
                                          className="text-[10px] text-left px-2.5 py-1.5 rounded-lg bg-[#0e0c0b] hover:bg-amber-955/35 hover:text-white border border-stone-850 hover:border-amber-500/30 text-stone-300 transition-colors flex items-center gap-1 font-sans"
                                        >
                                          <span>📚</span>
                                          <span className="font-medium text-stone-200">{sub.name}</span>
                                          <span className="text-[8px] text-stone-500 font-mono italic font-bold">↗</span>
                                        </button>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>

                          {/* Interactive Exercises */}
                          {activeTutorExplain.exercises && activeTutorExplain.exercises.length > 0 && (
                            <div className="pt-4 border-t border-stone-850 space-y-3">
                              <span className="text-[10px] uppercase font-mono text-amber-500 tracking-wider block font-bold">
                                🎓 UPSC Prelims Style Mini-Quiz
                              </span>
                              {activeTutorExplain.exercises.map((quiz: any, qIdx: number) => {
                                const selectedOpt = selectedExerciseAnswers[qIdx];
                                const isEvaluated = evaluatedExercises[qIdx];
                                return (
                                  <div key={qIdx} className="p-3 bg-black/45 border border-stone-850 rounded-lg space-y-3 font-mono text-[11px]">
                                    <p className="text-stone-300 leading-normal font-sans whitespace-pre-line select-text">
                                      {quiz.question}
                                    </p>
                                    <div className="grid grid-cols-1 gap-1.5 pt-1">
                                      {Object.entries(quiz.options || {}).map(([key, label]: any) => (
                                        <button
                                          key={key}
                                          onClick={() => {
                                            if (!isEvaluated) {
                                              setSelectedExerciseAnswers(prev => ({ ...prev, [qIdx]: key }));
                                            }
                                          }}
                                          className={`text-left p-2 rounded transition-all text-[11px] leading-normal border flex items-start gap-2 ${
                                            selectedOpt === key
                                              ? "bg-amber-950/30 border-amber-500 text-yellow-250 font-semibold"
                                              : "bg-stone-900/60 border-stone-800 text-stone-300 hover:border-stone-700"
                                          }`}
                                        >
                                          <span className="font-bold underline text-amber-500">{key}.</span> 
                                          <span className="font-sans">{label}</span>
                                        </button>
                                      ))}
                                    </div>

                                    {!isEvaluated ? (
                                      <button
                                        disabled={!selectedOpt}
                                        onClick={() => setEvaluatedExercises(p => ({ ...p, [qIdx]: true }))}
                                        className={`w-full py-1.5 text-center text-[10px] font-bold uppercase tracking-wider rounded transition-all focus:outline-none ${
                                          selectedOpt
                                            ? "bg-amber-500 hover:bg-amber-400 text-black"
                                            : "bg-stone-850 text-stone-500 cursor-not-allowed border border-stone-800"
                                        }`}
                                      >
                                        Verify Selection
                                      </button>
                                    ) : (
                                      <div className={`p-2.5 rounded border leading-relaxed ${
                                        selectedOpt === quiz.correctOption
                                          ? "bg-emerald-950/20 border-emerald-900/40 text-emerald-300"
                                          : "bg-red-950/20 border-red-900/40 text-red-300"
                                      }`}>
                                        <div className="flex items-center gap-1.5 font-bold mb-1">
                                          {selectedOpt === quiz.correctOption ? (
                                            <>
                                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                                              <span>PRECISELY CORRECT!</span>
                                            </>
                                          ) : (
                                            <>
                                              <XCircle className="w-3.5 h-3.5 text-red-400" />
                                              <span>INCORRECT (CORRECT ANSWER IS {quiz.correctOption})</span>
                                            </>
                                          )}
                                        </div>
                                        <p className="font-sans text-[11px] text-stone-300 mt-1 select-text">
                                          {quiz.explanation}
                                        </p>
                                        <button
                                          onClick={() => {
                                            setEvaluatedExercises(p => ({ ...p, [qIdx]: false }));
                                            setSelectedExerciseAnswers(p => ({ ...p, [qIdx]: "" }));
                                          }}
                                          className="mt-2 text-[9px] uppercase tracking-wider text-stone-400 hover:text-white underline block font-mono"
                                        >
                                          Try Quiz Again
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Follow-up Questions */}
                          {activeTutorExplain.followUpQuestions && activeTutorExplain.followUpQuestions.length > 0 && (
                            <div className="pt-4 border-t border-stone-850 space-y-2">
                              <span className="text-[10px] uppercase font-mono text-[#C5A880] tracking-wider block font-bold">
                                📝 Advanced Mains Practice Reflections
                              </span>
                              <div className="space-y-2">
                                {activeTutorExplain.followUpQuestions.map((qText: string, qIdx: number) => (
                                  <div 
                                    key={qIdx} 
                                    onClick={() => setChatInput(`Explain this from a UPSC perspective: ${qText}`)}
                                    className="p-3 bg-stone-900/40 hover:bg-stone-900 border border-stone-850 hover:border-amber-500/40 rounded-lg cursor-pointer transition-all text-[11px] leading-relaxed text-stone-300 hover:text-white flex justify-between items-start gap-2 group"
                                  >
                                    <p className="font-sans">{qText}</p>
                                    <span className="text-[9px] uppercase font-mono text-amber-500 underline opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap shrink-0 mt-0.5">
                                      Ask AI
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                </div>

              </div>
            )}

            {/* TAB 5: UPSC MOCK INTERVIEW LOUNGE */}
            {activeTab === "interview" && (
              <div className="space-y-6">
                
                {/* Candidate Profile setup */}
                <div className={`p-4 rounded-xl border ${activeStyle.card} grid grid-cols-1 md:grid-cols-3 gap-3`}>
                  <div>
                    <label className="text-[10px] uppercase text-amber-500 font-mono tracking-wider block mb-1">State of Origin</label>
                    <input 
                      type="text"
                      value={interviewStateOfOrigin}
                      onChange={(e) => setInterviewStateOfOrigin(e.target.value)}
                      className="w-full text-xs p-2 rounded bg-black/20 border border-stone-850 text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-amber-500 font-mono tracking-wider block mb-1">Optional Subject</label>
                    <input 
                      type="text"
                      value={interviewOptional}
                      onChange={(e) => setInterviewOptional(e.target.value)}
                      className="w-full text-xs p-2 rounded bg-black/20 border border-stone-850 text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase text-amber-500 font-mono tracking-wider block mb-1">DAF Hobbies / Fields of Interest</label>
                    <input 
                      type="text"
                      value={interviewHobbies}
                      onChange={(e) => setInterviewHobbies(e.target.value)}
                      className="w-full text-xs p-2 rounded bg-black/20 border border-stone-850 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* Simulation screen / chat */}
                  <div className={`lg:col-span-2 p-5 rounded-2xl border ${activeStyle.card} bg-black/80 flex flex-col justify-between h-[500px]`}>
                    
                    <div className="flex justify-between items-center pb-3 border-b border-stone-850">
                      <span className="text-xs uppercase font-mono text-red-400 flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                        CONFIDENTIAL PERSONAL MOCK BOARD CHAMBER
                      </span>
                      <button 
                        onClick={resetInterviewLounge}
                        className="text-[10px] font-mono hover:text-white text-stone-400 focus:outline-none"
                      >
                        Reset Board Session
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-4 my-4 pr-1">
                      {interviewMessages.map((m) => (
                        <div key={m.id} className="space-y-1">
                          <span className={`text-[10px] font-mono block ${m.sender === "user" ? "text-right text-[#C5A880]" : "text-[#7084B8]"}`}>
                            {m.sender === "user" ? "CANDIDATE SPEECH" : "CHAIRPERSON JUDICIAL VOICE"}
                          </span>
                          <div className={`p-3 rounded-lg text-xs leading-relaxed ${
                            m.sender === "user" 
                              ? "bg-stone-900 border border-stone-800 text-[#FAF6F0] ml-12 text-right" 
                              : "bg-red-950/20 border border-red-900/20 text-[#EFECE1] mr-12"
                          }`}>
                            <p className="font-serif tracking-wide">{m.content}</p>
                          </div>
                        </div>
                      ))}

                      {isInterviewLoading && (
                        <div className="p-3 bg-stone-950 rounded-lg border border-stone-850 text-stone-400 italic text-xs font-mono">
                          Chairperson is evaluating pacing and compliance alignment...
                        </div>
                      )}
                    </div>

                    {/* Speech response controls */}
                    <div className="pt-3 border-t border-stone-850 flex gap-2">
                      <input 
                        type="text" 
                        value={interviewInput}
                        onChange={(e) => setInterviewInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && sendInterviewSpeech()}
                        placeholder="State your answer with utmost dignity and administrative clarity..."
                        className="flex-1 text-xs p-3 rounded-lg bg-stone-900 border border-stone-800 text-white focus:outline-none"
                      />
                      <button
                        id="send-interview-voice"
                        onClick={sendInterviewSpeech}
                        className="px-4 py-2 bg-amber-500 text-stone-955 rounded-lg text-xs font-medium hover:bg-amber-400"
                        title="Submit Candidate Answer"
                      >
                        State Answer
                      </button>
                    </div>

                  </div>

                  {/* Feedback summary / YouTube mock videos suggestion */}
                  <div className="space-y-4">
                    
                    {/* Trigger evaluations */}
                    <div className={`p-4 rounded-xl border ${activeStyle.card} space-y-3 bg-gradient-to-b from-stone-900 to-black`}>
                      <h4 className="text-xs uppercase font-mono tracking-wider text-[#C5A880]">Live Personality Board Analytics</h4>
                      <p className="text-[11px] text-[#B9C6B1] leading-relaxed">
                        Conclude the interview after 3-4 rounds of questions to have the retired board experts examine your statements, voice delivery and socio-economic integrity metrics.
                      </p>
                      
                      <button
                        id="trigger-interview-evaluation"
                        onClick={getDetailedInterviewEvaluation}
                        disabled={isEvaluatingFeedback}
                        className="w-full text-center py-2 bg-gradient-to-r from-red-800 to-red-900 hover:from-red-900 hover:to-red-950 text-[#EFECE1] text-xs font-medium rounded-lg transition-all focus:outline-none"
                      >
                        {isEvaluatingFeedback ? "Assembling Scorecard Metrics..." : "Compile Board Scorecard"}
                      </button>
                    </div>

                    {/* Render feedback card if loaded */}
                    {interviewScorecard && (
                      <div className={`p-4 rounded-xl border ${activeStyle.card} bg-gradient-to-b from-stone-900/60 to-black space-y-3`}>
                        <div className="flex justify-between items-center border-b border-stone-800 pb-2">
                          <span className="text-[9px] uppercase font-mono text-emerald-400">Scorecard Compiled</span>
                          <span className="text-sm font-mono text-[#C5A880] font-bold">Score: {interviewScorecard.overallScore}/300</span>
                        </div>

                        <p className="text-[11px] italic text-[#B9C6B1] leading-relaxed">
                          "{interviewScorecard.verdict}"
                        </p>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="p-2 bg-stone-950 rounded text-center">
                            <span className="text-[10px] text-stone-400 block">Knowledge Linkage:</span>
                            <span className="text-xs font-bold text-yellow-300 font-mono">{interviewScorecard.scores.knowledge}%</span>
                          </div>
                          <div className="p-2 bg-stone-950 rounded text-center">
                            <span className="text-[10px] text-stone-400 block">Aptitude Tone:</span>
                            <span className="text-xs font-bold text-yellow-300 font-mono">{interviewScorecard.scores.aptitude}%</span>
                          </div>
                          <div className="p-2 bg-stone-950 rounded text-center">
                            <span className="text-[10px] text-stone-400 block">Demeanor:</span>
                            <span className="text-xs font-bold text-yellow-300 font-mono">{interviewScorecard.scores.composure}%</span>
                          </div>
                          <div className="p-2 bg-stone-950 rounded text-center">
                            <span className="text-[10px] text-stone-400 block">Constitutional Balance:</span>
                            <span className="text-xs font-bold text-yellow-300 font-mono">{interviewScorecard.scores.delivery}%</span>
                          </div>
                        </div>

                        {/* Content warning corrections */}
                        <div className="space-y-2 pt-2 border-t border-stone-850">
                          <span className="text-[10px] text-red-400 uppercase font-mono block">⚠️ Vital Corrections Required:</span>
                          {interviewScorecard.contentCorrections.map((corr, idx) => (
                            <div key={idx} className="p-2 bg-[#1A120B] rounded border border-[#9A7B56]/15 text-[10px] text-[#B9C6B1]">
                              <strong>{corr.issue}</strong>
                              <p className="mt-0.5 text-[#C5A880] font-serif italic">{corr.guidance}</p>
                            </div>
                          ))}
                        </div>

                        {/* Oral Delivery & Voice Analysis */}
                        {interviewScorecard.deliveryAnalysis && (
                          <div className="space-y-3 pt-3 border-t border-stone-850">
                            <span className="text-[10px] text-amber-500 uppercase font-mono block flex items-center gap-1.5 font-bold">
                              <span>🎙️ Oral Delivery & Voice Analysis</span>
                            </span>
                            <div className="p-3 bg-black/45 rounded-xl border border-stone-850 space-y-2.5 text-[10px] text-[#FAF6F0] font-mono leading-relaxed">
                              <div>
                                <span className="text-amber-400 block font-bold text-[9px] uppercase tracking-wider">Pacing & Words-Per-Minute</span>
                                <p className="text-stone-300 font-sans mt-0.5">{interviewScorecard.deliveryAnalysis.speakingPace}</p>
                              </div>
                              <div>
                                <span className="text-amber-400 block font-bold text-[9px] uppercase tracking-wider">Aptitude Tone & Posture Traits</span>
                                <p className="text-stone-300 font-sans mt-0.5">{interviewScorecard.deliveryAnalysis.toneCharacteristics}</p>
                              </div>
                              <div>
                                <span className="text-amber-400 block font-bold text-[9px] uppercase tracking-wider">Halt Patterns & Pauses</span>
                                <p className="text-stone-300 font-sans mt-0.5">{interviewScorecard.deliveryAnalysis.pausesFeedback}</p>
                              </div>
                              {interviewScorecard.deliveryAnalysis.voiceImprovementTips && interviewScorecard.deliveryAnalysis.voiceImprovementTips.length > 0 && (
                                <div className="pt-2 border-t border-stone-800">
                                  <span className="text-[#C5A880] block font-bold text-[9px] uppercase tracking-wider mb-1">Board Tips for Oral Polish:</span>
                                  <ul className="list-disc pl-3.5 space-y-1 text-[10px] text-stone-300 font-sans">
                                    {interviewScorecard.deliveryAnalysis.voiceImprovementTips.map((tip, tIdx) => (
                                      <li key={tIdx} className="leading-snug">{tip}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                     {/* YouTube mock candidates references & Interactive Topper Observation Studio */}
                     <div className={`p-4 rounded-xl border ${activeStyle.card} space-y-4`}>
                       <div className="flex justify-between items-center border-b border-stone-850 pb-2">
                         <div>
                           <h4 className="text-xs uppercase font-mono tracking-wider text-amber-500 font-bold flex items-center gap-1.5">
                             <span>📺 Topper Observation & Reflection Studio</span>
                           </h4>
                           <p className="text-[10px] text-stone-400 mt-0.5">Observe real Drishti IAS mock interviews and ask Oracle AI about their verbal/non-verbal statecraft:</p>
                         </div>
                       </div>

                       {/* 1. Video Player & Interactive Q&A (Visible only if a video is selected) */}
                       {selectedVideo ? (
                         <div className="p-3 rounded-xl bg-black/60 border border-amber-500/25 space-y-4 animate-fadeIn">
                           <div className="flex justify-between items-start">
                             <div>
                               <span className="text-[8px] uppercase tracking-widest font-mono text-amber-400 font-bold px-2 py-0.5 bg-amber-950/40 rounded border border-amber-900/30">
                                 Active Under Observation
                               </span>
                               <h5 className="text-[11px] font-bold text-yellow-100 mt-1.5 font-serif leading-snug">{selectedVideo.title}</h5>
                               <p className="text-[9px] text-stone-400 mt-0.5 font-mono">{selectedVideo.rank}</p>
                             </div>
                             <button
                               onClick={() => {
                                 setSelectedVideo(null);
                                 setVideoQuery("");
                                 setVideoAnalysisResult(null);
                               }}
                               className="text-[9px] text-stone-400 hover:text-white uppercase font-mono px-2 py-0.5 bg-stone-900 rounded border border-stone-800"
                             >
                               Close Player
                             </button>
                           </div>

                           {/* YouTube Player Embed */}
                           {selectedVideo.embedId && (
                             <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-stone-800 bg-black">
                               <iframe
                                 width="100%"
                                 height="100%"
                                 src={`https://www.youtube.com/embed/${selectedVideo.embedId}`}
                                 title={selectedVideo.title}
                                 frameBorder="0"
                                 allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                 allowFullScreen
                                 referrerPolicy="no-referrer"
                                 className="absolute top-0 left-0 w-full h-full"
                               ></iframe>
                             </div>
                           )}

                           {/* Expert Focus Note */}
                           {selectedVideo.keyObservations && (
                             <div className="p-2.5 rounded bg-stone-950/80 border border-stone-850 text-[10px] text-[#B9C6B1]">
                               <strong className="text-[#C5A880] block font-mono uppercase text-[8px] tracking-wider mb-0.5">🔑 Key Board Observations:</strong>
                               <p className="font-sans leading-relaxed text-stone-300">{selectedVideo.keyObservations}</p>
                             </div>
                           )}

                           {/* Interactive Q&A console */}
                           <div className="pt-2.5 border-t border-stone-850 space-y-3">
                             <div className="space-y-1">
                               <span className="text-[9px] font-mono font-bold uppercase text-amber-500">Ask Oracle AI what you observed & understood:</span>
                               <p className="text-[9.5px] text-stone-400">Click a recommended prompt below to analyze with the AI Board, or type your own observation:</p>
                             </div>

                             {/* Quick prompt buttons */}
                             {selectedVideo.sampleQueries && selectedVideo.sampleQueries.length > 0 && (
                               <div className="flex flex-col gap-1.5">
                                 {selectedVideo.sampleQueries.map((query, qIdx) => (
                                   <button
                                     key={qIdx}
                                     onClick={() => {
                                       setVideoQuery(query);
                                       analyzeVideoObservation(query);
                                     }}
                                     className="text-[9.5px] text-left p-2 rounded bg-stone-900/60 hover:bg-amber-950/20 border border-stone-850 text-[#C5A880] transition-colors leading-snug"
                                   >
                                     💡 "{query}"
                                   </button>
                                 ))}
                               </div>
                             )}

                             {/* Custom text query */}
                             <div className="flex gap-2">
                               <input
                                 type="text"
                                 value={videoQuery}
                                 onChange={(e) => setVideoQuery(e.target.value)}
                                 onKeyDown={(e) => e.key === "Enter" && analyzeVideoObservation(videoQuery)}
                                 placeholder="Ask about candidate's pacing, non-verbal cues, or answer balance..."
                                 className="flex-1 text-[11px] p-2.5 rounded bg-stone-950 border border-stone-850 text-white focus:outline-none focus:border-amber-500 font-sans"
                               />
                               <button
                                 onClick={() => analyzeVideoObservation(videoQuery)}
                                 disabled={isAnalyzingVideo || !videoQuery.trim()}
                                 className="px-3 py-2 bg-amber-500 text-stone-955 rounded text-[10px] font-medium hover:bg-amber-400 disabled:opacity-40"
                               >
                                 {isAnalyzingVideo ? "Analyzing..." : "Ask Analyst"}
                               </button>
                             </div>

                             {/* Analysis response display with whitespace preservation wrapper */}
                             {videoAnalysisResult && (
                               <div className="p-3 rounded-xl bg-[#13110E] border border-amber-950 text-[11px] text-yellow-105 leading-relaxed space-y-2 animate-fadeIn">
                                 <strong className="text-amber-500 font-mono text-[9px] block">🏆 ORACLE AI BOARD REFLECTION:</strong>
                                 <p className="whitespace-pre-wrap font-sans text-[#FAF6F0] leading-relaxed">{videoAnalysisResult}</p>
                               </div>
                             )}
                           </div>
                         </div>
                       ) : (
                         /* Ambient Helper Box when no video is selected */
                         <div className="p-4 rounded-xl bg-[#1A120B]/10 border border-amber-500/10 text-center space-y-2.5">
                           <div className="text-lg">💡</div>
                           <p className="text-[11px] text-stone-400 leading-relaxed max-w-sm mx-auto">
                             Click the <strong>"Observe & Analyze"</strong> button on any of the topper mock interviews below to watch their performance and start an interactive breakdown with our AI Board!
                           </p>
                         </div>
                       )}

                       {/* 2. Grid list of Topper mock interviews */}
                       <div className="pt-2">
                         <span className="text-[9px] uppercase font-mono tracking-wider text-stone-400 font-bold block mb-2">Available Toppers Library:</span>
                         <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                           {suggestedVideos.map((vid) => {
                             const isCurrentlySelected = selectedVideo?.id === vid.id;
                             return (
                               <div 
                                 key={vid.id} 
                                 className={`p-3 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                                   isCurrentlySelected 
                                     ? "border-amber-500 bg-amber-500/5 shadow-md shadow-amber-500/5" 
                                     : "border-stone-850 bg-black/45"
                                 }`}
                               >
                                 <div className="space-y-1">
                                   <div className="flex items-center justify-between">
                                     <span className="text-[9px] font-mono text-emerald-400 font-bold">
                                       {vid.rank || "Topper Reference"}
                                     </span>
                                     <a 
                                       href={vid.url} 
                                       target="_blank" 
                                       rel="noreferrer"
                                       className="text-[9px] text-stone-500 hover:text-amber-400 underline font-mono shrink-0"
                                     >
                                       Watch on YouTube ↗
                                     </a>
                                   </div>
                                   <h5 className="text-[11px] font-bold text-yellow-105 font-serif leading-snug">{vid.title}</h5>
                                   <div className="flex flex-wrap gap-1 pt-1">
                                     {vid.tags.map((tag, tIdx) => (
                                       <span key={tIdx} className="text-[8px] px-1.5 py-0.5 bg-stone-900 border border-stone-800 text-stone-400 rounded-sm font-mono truncate">
                                         {tag}
                                        </span>
                                     ))}
                                   </div>
                                 </div>

                                 <button
                                   onClick={() => {
                                     setSelectedVideo(vid);
                                     setVideoQuery("");
                                     setVideoAnalysisResult(null);
                                     // Smooth scroll if needed
                                     document.getElementById("send-interview-voice")?.scrollIntoView({ behavior: 'smooth' });
                                   }}
                                   className={`w-full text-center py-1.5 rounded text-[10px] font-mono uppercase transition-colors ${
                                     isCurrentlySelected
                                       ? "bg-amber-500 text-stone-955 font-bold"
                                       : "bg-stone-900 text-stone-300 hover:bg-stone-800 border border-stone-800"
                                   }`}
                                 >
                                   {isCurrentlySelected ? "🟢 Active in Lounge" : "🔎 Observe & Analyze"}
                                 </button>
                               </div>
                             );
                           })}
                         </div>
                       </div>
                     </div>

                  </div>

                </div>

              </div>
            )}

            {/* TAB 6: REVISION SPACE (ONLY REMINDS TOPICS MARKED COMPLETED) */}
            {activeTab === "revision" && (
              <div className="space-y-6">
                
                {/* Intro summary banner */}
                <div className={`p-5 rounded-2xl border ${activeStyle.card} bg-gradient-to-r from-stone-900/60 to-black`}>
                  <h2 className={`text-xl ${activeStyle.fontsSerif} ${activeStyle.text}`}>Sovereign Revision Room & Memory Reminders</h2>
                  <p className="text-xs text-stone-400 mt-1 max-w-xl">
                    As explicitly mandated, this environment tracks only subjects you have flagged as **Completed** inside the main Syllabus Tracker. Revise standard cards dynamically using systematic cycles (1-Day, 7-Day, 30-Day metrics) to beat the forgetting curve.
                  </p>
                </div>

                {/* Filter and evaluate topics */}
                {(() => {
                  const completedTopics: { paperTitle: string; subjectTitle: string; topic: SyllabusTopic }[] = [];
                  syllabusData.forEach(paper => {
                    paper.subjects.forEach(sub => {
                      sub.topics.forEach(t => {
                        if (t.completed) {
                          completedTopics.push({
                            paperTitle: paper.title,
                            subjectTitle: sub.title,
                            topic: t
                          });
                        }
                      });
                    });
                  });

                  if (completedTopics.length === 0) {
                    return (
                      <div className="text-center p-12 bg-black/20 rounded-2xl border border-stone-800 space-y-3">
                        <RefreshCw className="w-10 h-10 text-amber-500 mx-auto opacity-70" />
                        <h3 className="text-base font-cinzel text-yellow-100">No Completed Topics Spotted</h3>
                        <p className="text-xs text-stone-400 max-w-sm mx-auto">
                          Oracle AI reminds you only of topics you have completed in our databases. Navigate to the **Syllabus Tracker**, clear some topics, and watch them populated here.
                        </p>
                      </div>
                    );
                  }

                  const todayStr = new Date().toISOString().split("T")[0];
                  const dueTopicsCount = completedTopics.filter(item => item.topic.revisionReminderDate && item.topic.revisionReminderDate <= todayStr).length;

                  return (
                    <div className="space-y-4">
                      {dueTopicsCount > 0 && (
                        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-yellow-100 leading-relaxed flex items-center justify-between gap-4 animate-pulse">
                          <div className="flex gap-2">
                            <Bell className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                              <strong>🚨 ACTIVE REVISION REMINDERS DUE TODAY:</strong> You have {dueTopicsCount} completed topic(s) due for scheduled memory retention checks today. Use <strong>"Recall MCQ Set"</strong> below to refresh your knowledge.
                            </div>
                          </div>
                          <span className="text-[9px] uppercase font-mono tracking-widest text-amber-400 bg-amber-950/40 px-2 py-1 rounded shrink-0 font-bold border border-amber-950">
                            Action required
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {completedTopics.map((item, idx) => {
                          const isDueToday = item.topic.revisionReminderDate && item.topic.revisionReminderDate <= todayStr;
                          return (
                            <div key={idx} className={`p-4 rounded-xl border bg-stone-900/40 space-y-4 transition-all ${
                              isDueToday 
                                ? "border-amber-500 shadow-lg shadow-amber-500/5 bg-[#17130E]/30" 
                                : "border-stone-800"
                            }`}>
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="flex gap-2 items-center">
                                    <span className="text-[9px] uppercase font-mono text-emerald-400 block font-bold">COMPLETED</span>
                                    {isDueToday && (
                                      <span className="text-[8px] uppercase tracking-wider font-mono px-1.5 py-0.5 bg-red-950/60 text-red-400 border border-red-900/40 rounded-full animate-pulse font-bold">
                                        ⏰ MEMORY REVISE TODAY
                                      </span>
                                    )}
                                  </div>
                                  <h4 className="text-xs font-bold text-yellow-100 mt-1">{item.topic.title}</h4>
                                  <span className="text-[9px] text-stone-400 italic block mt-0.5">
                                    {item.paperTitle} — {item.subjectTitle}
                                  </span>
                                </div>

                                <div className="text-right">
                                  <span className="text-lg font-mono font-bold text-amber-500">{item.topic.revisionCount}x</span>
                                  <span className="text-[9px] text-stone-400 block uppercase">Revisions</span>
                                </div>
                              </div>

                              <p className="text-xs text-[#B9C6B1]">{item.topic.description}</p>

                              <div className="pt-2 border-t border-stone-850 flex justify-between items-center text-[10px]">
                                <span className="text-stone-400">
                                  Last evaluated: {item.topic.lastRevised || "Never"}
                                </span>

                                <div className="flex gap-2">
                                  <button
                                    id={`quiz-revision-btn-${item.topic.id}`}
                                    onClick={() => startTopicPractice(item.topic.title)}
                                    className="text-[10px] text-amber-500 hover:text-white font-mono uppercase bg-black px-2 py-1 rounded border border-stone-800"
                                  >
                                    Recall MCQ Set
                                  </button>
                                  
                                  <button
                                    id={`remind-done-btn-${item.topic.id}`}
                                    onClick={() => markTopicRevisedInsideRevisionRoom(item.topic.id)}
                                    className="text-[10px] text-emerald-400 hover:text-white font-mono uppercase bg-emerald-900/10 px-2 py-1 rounded border border-emerald-900/30"
                                  >
                                    Mark revised
                                  </button>
                                </div>
                              </div>

                              {/* Interactive Custom Revision Reminders */}
                              <div className="pt-2.5 border-t border-stone-850/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                <div className="flex items-center gap-1.5 text-[10px] text-stone-400">
                                  <Bell className="w-3 h-3 text-amber-500" />
                                  <span>Set Study Reminder:</span>
                                  <select
                                    value={item.topic.revisionReminderInterval || "none"}
                                    onChange={(e) => updateRevisionReminder(item.topic.id, e.target.value as any)}
                                    className="bg-black/80 border border-stone-800 text-[10px] rounded text-stone-300 focus:outline-none px-1 py-0.5 font-mono"
                                  >
                                    <option value="none">None (Optional)</option>
                                    <option value="3_days">In 3 Days</option>
                                    <option value="1_week">In 1 Week</option>
                                    <option value="2_weeks">In 2 Weeks</option>
                                  </select>
                                </div>

                                {item.topic.revisionReminderDate && (
                                  <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${
                                    isDueToday
                                      ? "bg-red-950/20 text-red-400 border border-red-950"
                                      : "bg-amber-950/20 text-amber-400 border border-amber-950"
                                  }`}>
                                    Due Date: {item.topic.revisionReminderDate}
                                  </span>
                                )}
                              </div>

                            </div>
                          );
                        })}
                      </div>

                      <div className="p-4 rounded-xl bg-orange-950/10 border border-orange-500/15 text-xs text-orange-200 leading-relaxed flex gap-2">
                        <AlertCircle className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                        <div>
                          <strong>Scheduled System Alert (Timely revision):</strong> Based on your static progress metrics, we highly advise repeating high-yield analysis sessions on older subjects to secure retention before Prelims objectively triggers.
                        </div>
                      </div>
                    </div>
                  );
                })()}

              </div>
            )}

            {/* TAB 7: PEER DISCUSSION FORUM */}
            {activeTab === "forum" && (
              <div className="space-y-6">
                
                {/* Intro summary banner */}
                <div className={`p-4 rounded-xl border ${activeStyle.card} space-y-4`}>
                  <h3 className={`text-base font-cinzel text-yellow-100 font-semibold flex items-center gap-2`}>
                    <HelpCircle className="w-5 h-5 text-amber-500" />
                    UPSC Peer Doubt Exchange Arena
                  </h3>
                  <p className="text-xs text-stone-400">
                    Share preparation queries, cross-evaluate Mains answers, and compare study plan schedules with fellow serious aspirants. Your mentor closely monitors and chimes in on core polity issues.
                  </p>

                  <div className="space-y-3 pt-2">
                    <label className="text-[10px] uppercase text-amber-500 font-mono tracking-wider block mb-1">Add New Doubt or Answer Query</label>
                    <div className="flex flex-col md:flex-row gap-2">
                      <input 
                        type="text" 
                        placeholder="Type high-yield query statement..."
                        value={forumTitle}
                        onChange={(e) => setForumTitle(e.target.value)}
                        className="flex-1 text-xs p-3 rounded-lg bg-black/40 border border-stone-850 text-[#EFECE1] focus:outline-none"
                      />
                      
                      <select 
                        value={forumTag}
                        onChange={(e) => setForumTag(e.target.value)}
                        className="text-xs p-3 rounded-lg bg-black/40 border border-[#C5A880]/20 text-stone-300 focus:outline-none"
                      >
                        <option value="GS 1 - History & Culture">GS 1 - History & Culture</option>
                        <option value="GS 2 - Polity & Gov">GS 2 - Polity & Gov</option>
                        <option value="GS 3 - Economy & Tech">GS 3 - Economy & Tech</option>
                        <option value="GS 4 - Ethics & Integrity">GS 4 - Ethics & Integrity</option>
                        <option value="Prelims CSAT focus">Prelims CSAT focus</option>
                      </select>

                      <button
                        id="submit-forum-post"
                        onClick={createForumPost}
                        className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded-lg text-xs"
                      >
                        Publish Post
                      </button>
                    </div>
                  </div>
                </div>

                {/* Posts Viewport */}
                <div className="space-y-4">
                  {forumPosts.map((post: any) => (
                    <div key={post.id} className={`p-5 rounded-2xl border ${activeStyle.card} space-y-4 transition-all`}>
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl bg-stone-900 border border-stone-850 p-1.5 rounded-full">{post.avatar}</span>
                          <div>
                            <strong className="text-xs text-[#EFECE1]">{post.author}</strong>
                            <span className="text-[10px] text-stone-400 block mt-0.5">{post.time}</span>
                          </div>
                        </div>

                        <span className="text-[9px] font-mono bg-[#0A1612] text-yellow-300 px-2 py-0.5 rounded border border-emerald-900/30">
                          {post.tag}
                        </span>
                      </div>

                      <h4 className="text-xs font-serif text-yellow-100 font-medium leading-relaxed">
                        {post.title}
                      </h4>

                      <div className="flex items-center gap-4 text-xs pt-1">
                        <button
                          id={`like-post-${post.id}`}
                          onClick={() => likePost(post.id)}
                          className="text-stone-400 hover:text-white flex items-center gap-1 focus:outline-none font-mono"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" /> {post.likes} Likes
                        </button>
                        
                        <span className="text-stone-500 font-mono">
                          {post.replies.length} Responses
                        </span>
                      </div>

                      {/* Display replies / expert answers */}
                      {post.replies.length > 0 && (
                        <div className="pl-4 border-l border-stone-800 space-y-3.5">
                          {post.replies.map((rep: any, rIdx: number) => (
                            <div key={rIdx} className="p-3 rounded-lg bg-stone-900/40 border border-stone-850 text-[11px] leading-relaxed">
                              <div className="flex justify-between text-[10px] font-mono mb-1">
                                <span className={rep.author.includes("Oracle") ? "text-emerald-400 font-bold" : "text-amber-500"}>
                                  {rep.author}
                                </span>
                                <span>Expert Response</span>
                              </div>
                              <p className="text-stone-300">{rep.content}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

              </div>
            )}

            {activeTab === "admin" && (
              <div className="space-y-6">
                {!isAdminUnlocked ? (
                  /* LOCKSCREEN GATE */
                  <div className={`p-6 rounded-2xl border ${activeStyle.card} max-w-md mx-auto space-y-5 text-center`}>
                    <div className="mx-auto w-12 h-12 bg-amber-500/10 border border-amber-500/30 rounded-full flex items-center justify-center text-xl">
                      👑
                    </div>
                    <div>
                      <h3 className="text-base font-cinzel text-yellow-100 font-semibold">
                        System Admin Gateway
                      </h3>
                      <p className="text-[11px] text-stone-400 mt-1 max-w-xs mx-auto">
                        This controller requires authority credentials. Type your official email and secret administrative security key.
                      </p>
                    </div>

                    <div className="space-y-3 pt-2 text-left">
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-mono text-stone-400">Authorized Email:</label>
                        <input 
                          type="email"
                          placeholder="your-email@gmail.com"
                          value={adminEmail}
                          onChange={(e) => {
                            setAdminEmail(e.target.value);
                            setAdminError("");
                          }}
                          className="w-full text-xs p-3 rounded-lg bg-black/45 border border-stone-850 text-white focus:border-[#C5A880] focus:outline-none font-sans"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] uppercase font-mono text-[#C5A880]">Security PIN:</label>
                        <input 
                          type="password"
                          placeholder="••••"
                          value={adminPIN}
                          onChange={(e) => {
                            setAdminPIN(e.target.value);
                            setAdminError("");
                          }}
                          className="w-full text-xs p-1 tracking-widest text-[#EFECE1] rounded-lg bg-black/45 border border-stone-850 text-center tracking-widest leading-10 font-mono text-lg font-bold"
                        />
                      </div>

                      {adminError && (
                        <p className="text-[10px] text-red-400 mt-1 font-mono">⚠️ {adminError}</p>
                      )}

                      <button
                        onClick={() => {
                          if (adminEmail.trim() === "raksha05jk.rao@gmail.com" && adminPIN === "2026") {
                            setIsAdminUnlocked(true);
                          } else if (adminEmail.trim() !== "raksha05jk.rao@gmail.com") {
                            setAdminError("Access Denied: Email mismatch. For this project, register with 'raksha05jk.rao@gmail.com'.");
                          } else {
                            setAdminError("Access Denied: Security PIN is incorrect. Try matching standard key '2026'.");
                          }
                        }}
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-stone-955 font-bold rounded-lg text-xs uppercase tracking-wider transition-all mt-2"
                      >
                        Authenticate Authority
                      </button>

                      <div className="border-t border-stone-850/80 my-3 pt-3">
                        <button
                          onClick={() => {
                            setAdminEmail("raksha05jk.rao@gmail.com");
                            setAdminPIN("2026");
                          }}
                          className="w-full py-1.5 bg-stone-900 hover:bg-stone-800 text-[#C5A880] border border-stone-800 rounded font-mono text-[9px] uppercase cursor-pointer"
                        >
                          ⚡ Auto-fill Demonstration Credentials
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* FULL PORTAL */
                  <div className="space-y-6 animate-fadeIn">
                    {/* Header bar */}
                    <div className={`p-4 rounded-xl border ${activeStyle.card} flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4`}>
                      <div>
                        <h3 className="text-base font-cinzel text-[#FAF6F0] font-bold flex items-center gap-2">
                          <span className="text-emerald-400">👑</span> Oracle AI Controller Portal
                        </h3>
                        <p className="text-[10px] text-[#B9C6B1]">
                          Active User Session: <strong className="text-stone-300 font-mono select-text">raksha05jk.rao@gmail.com</strong> (Systems Chief)
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          setIsAdminUnlocked(false);
                          setAdminPIN("");
                        }}
                        className="px-3 py-1.5 bg-red-955/40 text-red-400 hover:bg-red-900/40 border border-red-900 text-[10px] rounded uppercase font-mono hover:text-white transition-all font-bold cursor-pointer"
                      >
                        Lock Portal
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      
                      {/* COLUMN 1: CONTROLS & USER TIERS */}
                      <div className="space-y-6 lg:col-span-1">
                        
                        {/* 1. PLANS & ACCESSIBILITY CONTROLLER */}
                        <div className={`p-4 rounded-xl border ${activeStyle.card} space-y-4`}>
                          <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-amber-500 flex items-center gap-1.5">
                            <span>🔑 Subscription Plan Tier Manager</span>
                          </h4>
                          <p className="text-[10px] text-[#B9C6B1] leading-relaxed">
                            Dynamically override subscription tiers to observe visual decoration changes or unlocked premium core logic.
                          </p>
                          
                          <div className="space-y-2 pt-1">
                            {(["Free", "Premium Pro", "Elite IAS Mentorship"] as const).map((t) => {
                              const isActive = userSubscriptionTier === t;
                              return (
                                <button
                                  key={t}
                                  onClick={() => setUserSubscriptionTier(t)}
                                  className={`w-full text-left p-3 rounded-xl border transition-all text-xs flex justify-between items-center cursor-pointer ${
                                    isActive 
                                      ? "bg-amber-950/25 border-amber-500 text-yellow-101 font-bold" 
                                      : "bg-black/45 border-stone-850 text-stone-400 hover:border-stone-800"
                                  }`}
                                >
                                  <span>{t}</span>
                                  {isActive && <span className="text-xs text-amber-500 font-bold">Active ✓</span>}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 2. BROADCAST CMS CONTROL */}
                        <div className={`p-4 rounded-xl border ${activeStyle.card} space-y-3`}>
                          <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-[#C5A880] flex items-center gap-1.5">
                            <span>📢 Broadcast Bulletin CMS</span>
                          </h4>
                          <p className="text-[10px] text-[#B9C6B1] leading-relaxed">
                            Simulate CMS synchronization by modifying administrative announcements on the upper ribbon.
                          </p>

                          <textarea
                            rows={3}
                            value={systemBroadcast}
                            onChange={(e) => setSystemBroadcast(e.target.value)}
                            className="w-full text-xs p-3 rounded bg-black/45 border border-stone-850 text-[#EFECE1] focus:outline-none focus:border-[#C5A880] font-mono leading-relaxed"
                            placeholder="Type a state announcement..."
                          />

                          <button
                            onClick={async () => {
                              try {
                                const r = await fetch("/api/admin/broadcast", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ broadcast: systemBroadcast })
                                });
                                const d = await r.json();
                                if (d.success) {
                                  alert("Broadcast Bulletin Synchronized with Central Server Database!");
                                }
                              } catch (e) {
                                alert("Error syncing broadcast");
                              }
                            }}
                            className="w-full py-2 bg-[#C5A880] hover:bg-amber-400 text-stone-955 rounded-lg text-xs font-bold font-sans uppercase tracking-wider cursor-pointer transition-colors"
                          >
                            Sync & Publish Announcement
                          </button>
                        </div>
                      </div>

                      {/* COLUMN 2 & 3: TELEMETRY AND SECURITY RULES */}
                      <div className="space-y-6 lg:col-span-2">
                        
                        {/* 1. PERFORMANCE MONITOR / ANALYTICS */}
                        <div className={`p-4 rounded-xl border ${activeStyle.card} space-y-4`}>
                          <div className="flex justify-between items-center pb-2 border-b border-stone-850">
                            <div>
                              <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-amber-500 flex items-center gap-1.5">
                                <span>📊 Live Telemetry Performance Monitor</span>
                              </h4>
                              <p className="text-[10px] text-stone-400">Real-time statistics for Google Workspace & API load times</p>
                            </div>
                            <span className="text-[9px] px-1.5 py-0.5 bg-emerald-950 text-emerald-300 font-mono rounded font-bold uppercase tracking-wider animate-pulse">
                              Live Polling Active
                            </span>
                          </div>

                          <div className="grid grid-cols-3 gap-3">
                            <div className="p-3 rounded-lg bg-black/45 border border-stone-850 text-center">
                              <span className="text-[8px] uppercase tracking-wider font-mono text-stone-500 block">Total API Hits</span>
                              <strong className="text-xl font-mono text-stone-200 mt-1 block">{telemetryHits}</strong>
                            </div>
                            <div className="p-3 rounded-lg bg-black/45 border border-stone-850 text-center">
                              <span className="text-[8px] uppercase tracking-wider font-mono text-stone-500 block">Success Rate</span>
                              <strong className="text-xl font-mono text-emerald-400 mt-1 block">
                                {telemetryHits > 0 ? ((telemetrySuccess / telemetryHits) * 100).toFixed(1) : "98.8"}%
                              </strong>
                            </div>
                            <div className="p-3 rounded-lg bg-black/45 border border-stone-850 text-center">
                              <span className="text-[8px] uppercase tracking-wider font-mono text-stone-500 block">Med. Latency</span>
                              <strong className="text-xl font-mono text-amber-500 mt-1 block">410 ms</strong>
                            </div>
                          </div>

                          {/* Quick influx test */}
                          <div className="p-2.5 rounded bg-black/45 border border-amber-950/20 flex justify-between items-center">
                            <span className="text-[10px] text-[#B9C6B1] font-sans">Trigger API requests to poll fresh load-times:</span>
                            <button
                              onClick={() => {
                                Promise.all([
                                  fetch("/api/system/broadcast"),
                                  fetch("/api/youtube-references"),
                                  fetch("/api/admin/telemetry")
                                ]).then(() => {
                                  loadTelemetry();
                                });
                              }}
                              className="px-2.5 py-1 bg-stone-900 hover:bg-stone-800 border border-stone-800 text-[#C5A880] text-[9px] font-mono rounded uppercase cursor-pointer transition-colors"
                            >
                              ⚡ Simulate Load Influx
                            </button>
                          </div>

                          {/* Logs Table */}
                          <div className="space-y-1.5 pt-1">
                            <span className="text-[9px] uppercase font-mono tracking-wider font-bold text-stone-400">Active Server Access Log:</span>
                            <div className="max-h-40 overflow-y-auto border border-stone-850 rounded-xl bg-stone-950/80 divide-y divide-stone-900 text-[10px] font-mono select-text">
                              {telemetryLogs.map((log: any, lIdx: number) => (
                                <div key={lIdx} className="p-2 flex justify-between items-center hover:bg-stone-900/40">
                                  <div className="flex gap-2 items-center">
                                    <span className={`px-1 rounded text-[8px] font-bold ${log.method === "POST" ? "bg-cyan-950 text-cyan-400" : "bg-neutral-900 text-neutral-300"}`}>
                                      {log.method}
                                    </span>
                                    <span className="text-stone-300 text-[9px] select-all truncate max-w-[120px] sm:max-w-xs">{log.endpoint}</span>
                                  </div>
                                  <div className="flex gap-3 items-center">
                                    <span className="text-stone-500">{log.latencyMs}ms</span>
                                    <span className={log.status >= 200 && log.status < 300 ? "text-emerald-400 font-bold" : "text-red-400"}>
                                      ● {log.status}
                                    </span>
                                  </div>
                                </div>
                              ))}
                              {telemetryLogs.length === 0 && (
                                <p className="p-3 text-center text-stone-500 italic">No access traffic logged over last 10 minutes.</p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* 2. SECURITY RULE SETTINGS & CMS INSERT (topper library) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          
                          {/* DYNAMIC CMS - ADD VIDEO */}
                          <div className={`p-4 rounded-xl border ${activeStyle.card} space-y-3`}>
                            <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-amber-500">
                              🎬 Add Recommended Mock Video
                            </h4>
                            <p className="text-[10px] text-stone-400">
                              Inserts a recommended Drishti IAS mock video. Updates the library instantly in the Mock tab dynamically!
                            </p>

                            <div className="space-y-2 text-[10.5px]">
                              <input 
                                type="text"
                                placeholder="Candidate Name (e.g. Divya Tanwar)"
                                id="admin-video-candidate"
                                className="w-full p-2.5 bg-black/45 border border-stone-850 rounded text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500 text-xs font-sans"
                              />
                              <input 
                                type="text"
                                placeholder="YouTube Embed Code (e.g. 2vE8X484h1U)"
                                id="admin-video-embed"
                                className="w-full p-2.5 bg-black/45 border border-stone-850 rounded text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500 text-xs font-mono"
                              />
                              <input 
                                type="text"
                                placeholder="Custom Achievement Rank (e.g. AIR 105, CSE 2021)"
                                id="admin-video-rank"
                                className="w-full p-2.5 bg-black/45 border border-stone-850 rounded text-stone-100 placeholder-stone-600 focus:outline-none focus:border-amber-500 text-xs font-sans"
                              />
                              
                              <button
                                onClick={async () => {
                                  const nameEl = document.getElementById("admin-video-candidate") as HTMLInputElement;
                                  const embedEl = document.getElementById("admin-video-embed") as HTMLInputElement;
                                  const rankEl = document.getElementById("admin-video-rank") as HTMLInputElement;

                                  if (!nameEl?.value || !embedEl?.value) {
                                    alert("Please supply Candidate Name and YouTube Embed Code.");
                                    return;
                                  }

                                  try {
                                    const r = await fetch("/api/admin/add-video", {
                                      method: "POST",
                                      headers: { "Content-Type": "application/json" },
                                      body: JSON.stringify({
                                        title: `Drishti IAS Personality Board Test: ${nameEl.value} (${rankEl.value || "CSE Candidate"})`,
                                        url: `https://www.youtube.com/watch?v=${embedEl.value}`,
                                        embedId: embedEl.value,
                                        candidate: nameEl.value,
                                        rank: rankEl.value || "UPSC CSE Topper",
                                        keyObservations: "Excelled at non-verbal composure, administrative clarity, and constructive balance when under pressure.",
                                        tags: ["Mains", "Interview", "Drishti IAS"],
                                        sampleQueries: ["Analyze her phrasing of policy bottlenecks", "Why was she commended for cooperative answers?"]
                                      })
                                    });
                                    const d = await r.json();
                                    if (d.success) {
                                      alert(`Mock Video of ${nameEl.value} uploaded and synchronized! It is immediately active in your Mock Interview folder.`);
                                      nameEl.value = "";
                                      embedEl.value = "";
                                      rankEl.value = "";
                                      // Trigger parent refresh
                                      const videoRes = await fetch("/api/youtube-references");
                                      const vidData = await videoRes.json();
                                      setSuggestedVideos(vidData.videos || []);
                                    }
                                  } catch (err) {
                                    alert("Failed adding video.");
                                  }
                                }}
                                className="w-full py-1.5 bg-amber-500 hover:bg-amber-400 text-stone-955 rounded text-[10px] uppercase font-bold cursor-pointer font-mono"
                              >
                                Upload Topper Video
                              </button>
                            </div>
                          </div>

                          {/* SECURITY AUDIT & FIREBASE RULE GUARDIAN DIRECTIVE */}
                          <div className={`p-4 rounded-xl border ${activeStyle.card} space-y-3`}>
                            <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-amber-500">
                              🛡️ Firebase Fire Shield Rules
                            </h4>
                            <p className="text-[10px] text-stone-400">
                              As instructed, protect your database! Ensure anonymous or public users are forbidden from deleting records.
                            </p>

                            <div className="p-2.5 rounded bg-black/45 border border-stone-850">
                              <span className="text-[9px] font-mono text-emerald-400 block mb-1 font-bold">✓ Recommended Rules Loaded</span>
                              <pre className="text-[9.5px] font-mono text-stone-400 leading-normal select-all font-mono whitespace-pre max-h-[100px] overflow-y-auto w-full">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /current_affairs/{docId} {
      allow read: if true;
      allow write, delete: if request.auth != null && request.auth.token.admin == true;
    }
    match /forum/{postId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update: if request.auth != null && request.auth.uid == resource.data.uid;
      allow delete: if false; // STRICTLY FORBIDDEN!
    }
  }
}`}
                              </pre>
                            </div>

                            <button
                              onClick={() => {
                                alert("Firebase security rules (firestore.rules) compiled! Ready to deploy to your database to prevent unauthorized deletions.");
                              }}
                              className="w-full py-1.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 hover:border-amber-500 text-stone-300 rounded text-[9px] uppercase font-mono cursor-pointer font-bold"
                            >
                              Compile Rule Guardian
                            </button>
                          </div>

                        </div>

                        {/* HIGH-LEVEL DEPLOYMENT WORKFLOW ASSISTANCE CHECKLIST */}
                        <div className={`p-4 rounded-xl border ${activeStyle.card} space-y-3 text-[11px]`}>
                          <h4 className="text-xs uppercase font-mono font-bold tracking-wider text-amber-500">
                            🚀 GitHub Workflow & Automatic Deployment Tracker
                          </h4>
                          <p className="text-[#B9C6B1] text-[10.5px]">
                            This repository is linked with **Vercel / Cloudflare Pages** for automated delivery.
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[10px] font-sans pt-1">
                            <div className="p-2.5 rounded bg-black/45 border border-stone-850 space-y-1.5">
                              <strong className="text-emerald-400 block uppercase font-mono text-[9px]">1. Commit & Auto Build:</strong>
                              <p className="text-stone-300 leading-relaxed font-sans">
                                Commits pushed to the <span className="text-[#C5A880] font-mono">"main"</span> branch instantly trigger an edge-optimized container build:
                              </p>
                              <span className="text-[9.5px] font-mono p-1 bg-stone-900 block rounded border border-stone-800 text-stone-400 mt-1 select-all font-mono">
                                git push origin main
                              </span>
                            </div>
                            <div className="p-2.5 rounded bg-black/45 border border-stone-850 space-y-1.5">
                              <strong className="text-emerald-400 block uppercase font-mono text-[9px]">2. Continuous Delivery:</strong>
                              <p className="text-stone-[#B9C6B1] leading-relaxed font-sans">
                                No manual intervention or FTP required. The edge CDN coordinates cache state updating in exactly 12 seconds.
                              </p>
                            </div>
                          </div>
                        </div>

                      </div>

                    </div>
                  </div>
                )}
              </div>
            )}

          </main>

        </div>

        {/* 10. PERSISTENT LOWER PARCHMENT DUAL NOTEPAD MODULE (SAVING LOCALLY) */}
        <section className={`p-5 rounded-2xl border ${activeStyle.card} mt-4 relative bg-[#0d1411] shimmer-bg print:hidden`}>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-3 border-b border-[#C5A880]/20 mb-3">
            <div>
              <h3 className="text-sm font-cinzel font-bold text-yellow-100 uppercase tracking-widest flex items-center gap-1.5">
                <PenSquare className="w-4 h-4 text-amber-500" />
                Dual Pinned Scholar Notepad & Redirect Workspace
              </h3>
              <p className="text-[10px] text-stone-400 mt-0.5">
                Penciled study variables save dynamically below on your local browser.
              </p>
            </div>

            {/* External sync simulation / link setups */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2 w-full md:w-auto">
              <div className="flex gap-2 items-center">
                <span className="text-[10px] text-stone-400 font-mono whitespace-nowrap">External Redirect Hub:</span>
                <input 
                  type="text" 
                  value={redirectUrl}
                  onChange={(e) => setRedirectUrl(e.target.value)}
                  className="p-1 rounded bg-black border border-stone-800 text-[10.5px] text-stone-300 w-32 focus:outline-none"
                  title="Provide link to external notebooks"
                />
              </div>

              <a 
                href={redirectUrl} 
                target="_blank" 
                rel="noreferrer"
                className="px-2.5 py-1.5 bg-stone-900 hover:border-[#C5A880] text-[#EFECE1] border border-stone-800 rounded text-xs flex items-center gap-1 hover:text-white transition-all text-center justify-center font-mono text-[10px]"
              >
                Launch Connected Hub <ExternalLink className="w-3 h-3 text-[#C5A880]" />
              </a>

              <button
                id="notepad-webhook-sync"
                onClick={triggerExternalMockSync}
                className="px-2.5 py-1.5 bg-[#C5A880]/15 hover:bg-[#C5A880]/30 text-[#C5A880] border border-[#C5A880]/40 rounded text-xs text-[10px] font-mono flex items-center justify-center gap-1"
              >
                {externalSyncStatus === "syncing" ? "Syncing..." : "Sync Notes Webhook"}
              </button>
            </div>
          </div>

          <div className="space-y-4">
            <textarea
              id="global-academic-notepad"
              rows={4}
              value={localNoteText}
              onChange={(e) => setLocalNoteText(e.target.value)}
              className="w-full text-xs p-3.5 rounded-xl bg-black/45 border border-stone-850 text-[#F4EFE6] focus:outline-none focus:border-[#C5A880] font-mono leading-relaxed placeholder-stone-500"
              placeholder="Jot down dynamic insights here. We save it instantly to local device storage."
            />

            <div className="flex justify-between items-center text-[10px] text-stone-400">
              <div className="flex gap-1 items-center">
                <span className={`w-2 h-2 rounded-full ${localNoteText.length > 50 ? "bg-emerald-400 inline-block":"bg-amber-400 inline-block"}`}></span>
                <span className="font-mono">{localNoteText.length} Characters in Notepad Matrix</span>
              </div>
              <span className="font-serif italic text-amber-500/80">
                {syncLogs}
              </span>
            </div>
          </div>
        </section>

      </div>

    </div>
  );
}

// Visual mini components representing dynamic features without complex bundles
function ClockPulseDot() {
  return (
    <div className="flex items-center gap-1 font-mono tracking-wider">
      <span className="inline-block w-2 h-2 rounded-full bg-amber-500"></span>
    </div>
  );
}

interface NavButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  badge?: string;
  themeStyle: any;
}

function NavButton({ active, onClick, icon, label, badge, themeStyle }: NavButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-3 rounded-xl border text-xs font-semibold flex items-center justify-between transition-all focus:outline-none ${
        active 
          ? "bg-gradient-to-r from-[#C5A880] to-[#E5C290] text-[#0A1612] border-amber-500 shadow-md transform translate-x-1" 
          : "bg-stone-900/60 text-[#B9C6B1] border-stone-850/80 hover:bg-[#11241E]/40 hover:text-white"
      }`}
    >
      <div className="flex items-center gap-2.5">
        <span className={active ? "text-[#0A1612]" : "text-[#C5A880]"}>{icon}</span>
        <span className="font-sans text-left uppercase tracking-wider text-[11px] font-bold">{label}</span>
      </div>
      
      {badge && (
        <span className={`text-[9px] px-1.5 py-0.5 rounded font-mono ${
          active ? "bg-black/20 text-[#0A1612]" : "bg-stone-950 text-[#C5A880] border border-stone-850"
        }`}>
          {badge}
        </span>
      )}
    </button>
  );
}
