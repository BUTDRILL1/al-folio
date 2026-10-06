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
    "Data Scientist and AI/ML Engineer with hands-on experience across the analytics lifecycle. Skilled in building LLM data pipelines, deploying production-grade GenAI platforms, and communicating complex technical findings to business stakeholders and translating data into strategic recommendations.",
  experience: [
    {
      company: "TheDecisionLabs Consulting Pvt Ltd",
      role: "Data Scientist",
      duration: "Jul 2025 - Present",
      location: "Remote, Noida",
      description:
        "Architected and deployed a production-grade RAG + Agentic AI platform for healthcare clients across Malaysia and UAE. Built LLM-powered data pipelines using vector databases for unstructured client data. Applied prompt engineering and statistical techniques using Python and R to optimize Agentic AI workflows and improve customer engagement efficiency. Implemented multi-tenant data isolation and translated data findings to non-technical stakeholders via Tableau.",
    },
    {
      company: "MedTourEasy",
      role: "Data Analytics Trainee",
      duration: "Jun 2025 - Jul 2025",
      description:
        "Executed end-to-end analytics pipeline on live industry datasets including data cleaning, EDA, and statistical analysis. Queried structured data using SQL and R, surfacing actionable business insights and translating findings into visual recommendations using Tableau.",
    },
    {
      company: "Legitt AI",
      role: "Software Development Engineer Intern",
      duration: "Jun 2024 - Jul 2024",
      description:
        "Built full-stack web applications using React and Python Flask. Designed RESTful APIs integrating frontends with SQL-backed backend services. Collaborated cross-functionally on debugging, feature development, and production deployment to improve application scalability.",
    },
    {
      company: "Legitt AI",
      role: "Machine Learning Intern",
      duration: "Jun 2023 - Jul 2023",
      description:
        "Built an end-to-end ML pipeline for legal contract analysis using BERT on the CUAD dataset (80,000+ clauses), fine-tuned with PyTorch. Achieved automated clause extraction, risk identification, and structured summary generation, reducing manual contract review time by ~60%.",
    },
  ],
  projects: {
    featured: [
      {
        name: "BUTLER",
        description:
          "Multi-provider agentic AI system with 4 LLM backends (NVIDIA NIM, Gemini, Claude, Ollama), custom tool-calling registry, and Supabase (PostgreSQL) conversation management. Stateless serverless API on Vercel with Telegram integration and hands-free iOS voice loop (on-device dictation/TTS). Multimodal vision-language capabilities with cron-based reminder scheduling.",
      },
      {
        name: "ConBot",
        description:
          "Privacy-first offline Python CLI application orchestrating ffmpeg, pandoc, LibreOffice, and pandas for universal file conversion. Interactive TUI powered by a stack-based state machine, enabling smart routing like Excel fan-outs, Markdown-to-PDF chaining, and video remuxing.",
      },
      {
        name: "CURA",
        description:
          "Contract Understanding & Risk Analysis (Legal-tech): Fine-tuned RoBERTa on 13,000+ contract pages for automated legal clause extraction and risk identification. Achieved 78% accuracy with custom NLP data models and end-to-end evaluation pipelines.",
      },
    ],
    more: [
      {
        name: "Food Waste Management System",
        description:
          "Full-stack data application with SQL analytics and EDA dashboards. Designed and queried PostgreSQL databases for real-time visualization, extracting trends to support data-driven operational decisions.",
      },
      {
        name: "Python ML Applications Suite",
        description:
          "Developed Face Expression Detection, Hand Recognition, and Stock Price Analysis tools using TensorFlow, showcasing applied ML across computer vision and time-series domains.",
      },
    ],
  },
  skills: [
    {
      category: "Languages",
      items: ["Python", "SQL", "JavaScript", "Java", "PHP", "R"],
    },
    {
      category: "ML & DL",
      items: [
        "Scikit-learn",
        "TensorFlow",
        "PyTorch",
        "BERT",
        "RoBERTa",
        "Transformers",
        "Decision Trees",
        "Fine Tuning",
      ],
    },
    {
      category: "GenAI & LLMs",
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
      category: "Data Science",
      items: [
        "ETL",
        "EDA",
        "Statistical Modelling",
        "Data Mining",
        "Hypothesis Testing",
        "Pandas",
        "NumPy",
        "Matplotlib",
        "Seaborn",
        "Tableau",
        "PowerBI",
        "Streamlit",
      ],
    },
    {
      category: "Vector & DB",
      items: [
        "Vector Databases",
        "Embedding Models",
        "Pinecone",
        "PostgreSQL",
        "MySQL",
        "SQL Server",
      ],
    },
    {
      category: "MLOps & Cloud",
      items: [
        "MLflow (conceptual)",
        "Git",
        "REST APIs",
        "Flask",
        "Docker (familiar)",
        "AWS (learning)",
      ],
    },
    {
      category: "Frameworks",
      items: [
        "React",
        "React Native",
        "Spring Boot",
        "Streamlit",
      ],
    },
  ],
  certifications: [
    "Introduction to Model Context Protocol (Anthropic)",
    "Model Context Protocol: Advanced Topics (Anthropic)",
    "Google Data Analytics Professional Certificate (Google, Coursera)",
    "Full Stack Development PHP & MySQL (IIT Roorkee)",
    "FinTech Payment Gateway & QR Code (Udemy)",
    "Foundation of Data Science: K-Means Clustering in Python",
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
