export interface Experience {
  company: string;
  role: string;
  duration: string;
  location?: string;
  description: string;
}

export interface Project {
  name: string;
  description: string;
  tags?: string[];
  repoUrl?: string;
  demoUrl?: string;
}

export interface Content {
  hero: {
    name: string;
    tagline: string;
  };
  summary: string;
  experience: Experience[];
  projects: {
    featured: Project[];
    more: Project[];
  };
  skills: {
    category: string;
    items: string[];
  }[];
  certifications: string[];
  education: {
    degree: string;
    school: string;
    duration: string;
  };
  contact: {
    email: string;
  };
}

export const content: Content = {
  hero: {
    name: "Amil Lal",
    tagline: "Data Scientist & AI Engineer | Production RAG + Agentic AI (Healthcare)",
  },
  summary:
    "Data Scientist and AI/ML Engineer with hands-on experience across the analytics lifecycle, from data pipelines and statistical analysis to model development and GenAI deployment in the healthcare industry.",
  experience: [
    {
      company: "TheDecisionLabs Consulting Pvt Ltd",
      role: "Data Scientist",
      duration: "Jul 2025 - Present",
      location: "Remote, Noida",
      description:
        "Architected and deployed a production-grade RAG + Agentic AI platform serving healthcare enterprise clients across Malaysia and UAE; built LLM-powered data pipelines using vector databases over large volumes of unstructured data; implemented multi-tenant data isolation for multiple hospitals and medicare centers; acted as primary technical liaison between product, engineering and business, using interactive Tableau dashboards.",
    },
    {
      company: "MedTourEasy",
      role: "Data Analytics Trainee",
      duration: "Jun 2025 - Jul 2025",
      description:
        "End-to-end analytics pipeline on a live dataset (cleaning, EDA, statistics with Pandas/NumPy/Matplotlib); SQL and R querying, data mining, Tableau reports.",
    },
    {
      company: "Legitt AI",
      role: "Software Development Engineer Intern",
      duration: "Jun 2024 - Jul 2024",
      description:
        "Full-stack apps with React and Flask; RESTful APIs with SQL-backed backends.",
    },
    {
      company: "Legitt AI",
      role: "Machine Learning Intern",
      duration: "Jun 2023 - Jul 2023",
      description:
        "End-to-end BERT pipeline for legal contract analysis on the CUAD dataset (80,000+ annotated clauses), fine-tuned with PyTorch; reduced manual contract review time by ~60%.",
    },
  ],
  projects: {
    featured: [
      {
        name: "BUTLER",
        description:
          "Multi-provider agentic AI system with 4 LLM backends (NVIDIA NIM, Gemini, Claude, Ollama), custom tool-calling registry, persistent memory and conversation management on Supabase (PostgreSQL), stateless serverless API on Vercel, Telegram integration and a custom iOS voice interface on Siri Shortcuts, vision-language image queries, cron-based reminders, hands-free multi-turn voice loop using on-device dictation and TTS.",
      },
      {
        name: "ConBot",
        description:
          "Offline, privacy-first Python CLI file converter orchestrating ffmpeg, pandoc, LibreOffice and pandas; interactive TUI driven by a stack-based state machine; smart conversion routing (multi-sheet Excel fan-out, Markdown-to-PDF engine chaining, video remuxing with metadata stripping); packaged with pipx.",
      },
      {
        name: "CURA",
        description:
          "Contract Understanding & Risk Analysis: RoBERTa fine-tuned on 13,000+ contract pages for clause extraction and risk identification, 78% accuracy; custom NLP data models and evaluation pipelines.",
      },
    ],
    more: [
      {
        name: "Food Waste Management System",
        description:
          "Full-stack, SQL analytics, EDA dashboards, PostgreSQL.",
      },
      {
        name: "Python ML Applications Suite",
        description:
          "Face expression detection, hand recognition, stock price analysis with TensorFlow/computer vision.",
      },
    ],
  },
  skills: [
    {
      category: "LLMs & Agents",
      items: [
        "LangChain",
        "RAG",
        "Agentic AI",
        "Prompt Engineering",
        "Model Context Protocol",
        "OpenAI API",
        "Anthropic Claude",
        "Hugging Face",
      ],
    },
    {
      category: "ML & DL",
      items: [
        "PyTorch",
        "TensorFlow",
        "Scikit-learn",
        "BERT",
        "RoBERTa",
        "Transformers",
        "Fine Tuning",
      ],
    },
    {
      category: "Data",
      items: [
        "Python",
        "SQL",
        "R",
        "Pandas",
        "NumPy",
        "Tableau",
        "PowerBI",
        "ETL",
        "EDA",
      ],
    },
    {
      category: "Backend & Cloud",
      items: [
        "Flask",
        "Spring Boot",
        "React",
        "REST APIs",
        "Docker (familiar)",
        "AWS (learning)",
        "Git",
      ],
    },
    {
      category: "Vector & DB",
      items: [
        "Pinecone",
        "PostgreSQL",
        "MySQL",
        "SQL Server",
        "Vector Databases",
      ],
    },
  ],
  certifications: [
    "Introduction to Model Context Protocol (Anthropic)",
    "Model Context Protocol: Advanced Topics (Anthropic)",
    "Google Data Analytics Professional Certificate (Google, Coursera)",
    "Full Stack Development PHP & MySQL (IIT Roorkee)",
    "FinTech Payment Gateway & QR Code (Udemy)",
  ],
  education: {
    degree: "B.Tech, Computer Science",
    school: "University of Petroleum & Energy Studies (UPES), Dehradun",
    duration: "Sep 2021 - Jun 2025",
  },
  contact: {
    email: "amil.lal2003@gmail.com",
  },
};
