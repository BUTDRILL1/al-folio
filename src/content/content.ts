export interface Experience {
  company: string;
  role: string;
  duration: string;
  location?: string;
  description: string;
  bullets: string[];
  highlight: string;
}

export interface Project {
  name: string;
  date: string;
  relation: string;
  description: string;
  tags: string[];
  repoUrl: string;
  demoKey?: 'isle' | 'butler' | 'conbot' | 'cura';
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
  allProjectsTimeline: Project[];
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
    phone: string;
    github: string;
  };
}

const FEATURED_PROJECTS: Project[] = [
  {
    name: 'Isle XFCE',
    date: "Nov '26",
    relation: 'Connected to BUTLER & WiZ',
    description:
      'Dynamic Island-style floating notch for XFCE & X11 built with Rust, GTK4, and GJS. Features a 64-point polar-morphing Bot Avatar, rising lightning overlay, media controls, WiZ smart light music sync, battery charge capping, Pomodoro timer, and Talkback voice assistant backed by BUTLER.',
    tags: ['Rust', 'GTK4', 'GJS', 'XFCE / X11', 'Voice'],
    repoUrl: 'https://github.com/BUTDRILL1/isle-xfce',
    demoKey: 'isle',
  },
  {
    name: 'BUTLER',
    date: "Aug '26",
    relation: 'Connected to Isle XFCE',
    description:
      'Multi-provider agentic AI system supporting 4 LLM backends (NVIDIA NIM, Gemini, Claude, Ollama) with custom tool-calling registry, persistent SQLite/Supabase memory, stateless Vercel API, Telegram multimodal vision, and hands-free iOS voice loop.',
    tags: ['Python', 'Faster-Whisper', 'Edge-TTS', 'SQLite', 'Multi-LLM'],
    repoUrl: 'https://github.com/BUTDRILL1/BUTLER',
    demoKey: 'butler',
  },
  {
    name: 'ConBot',
    date: "Dec '25",
    relation: 'Published on PyPI',
    description:
      'Privacy-first offline Python CLI orchestrating ffmpeg, pandoc, LibreOffice, and pandas. Driven by a stack-based state machine TUI for automatic multi-sheet Excel fan-outs, automated Markdown-to-PDF pipelines, and video remuxing.',
    tags: ['Python', 'PyPI', 'TUI', 'ffmpeg', 'pandoc'],
    repoUrl: 'https://github.com/BUTDRILL1/ConBot',
    demoKey: 'conbot',
  },
  {
    name: 'CURA',
    date: "Mar '24",
    relation: 'Legal-Tech NLP',
    description:
      'Contract Understanding & Risk Analysis fine-tuning RoBERTa-Large on 13,000+ contract pages for automated legal clause extraction, risk identification, and tailored summaries at 78% accuracy.',
    tags: ['PyTorch', 'RoBERTa-Large', 'NLP', 'CUAD'],
    repoUrl: 'https://github.com/BUTDRILL1/CURA',
    demoKey: 'cura',
  },
];

const MORE_PROJECTS: Project[] = [
  {
    name: 'al-folio',
    date: "Sep '26 – Present",
    relation: 'This Portfolio',
    description:
      'Personal engineering portfolio built with Next.js 16, TypeScript, GSAP, and Motion — featuring interactive physics components, scroll-driven storytelling, and an integrated resume viewer.',
    tags: ['Next.js 16', 'TypeScript', 'GSAP', 'Motion', 'Tailwind CSS'],
    repoUrl: 'https://github.com/BUTDRILL1/al-folio',
  },
  {
    name: 'WiZ',
    date: "Jan '26",
    relation: 'Powers Isle XFCE',
    description:
      'Python LAN discovery, CLI, and GUI controller for WiZ smart LED bulbs over UDP — later integrated into Isle XFCE for real-time music light sync.',
    tags: ['Python', 'UDP', 'CLI / GUI'],
    repoUrl: 'https://github.com/BUTDRILL1/Wiz',
  },
  {
    name: 'React Mini Apps',
    date: "Jul '24",
    relation: 'Frontend Foundations',
    description:
      'Collection of focused React and JavaScript interactive mini-applications exploring component composition and client state.',
    tags: ['React', 'JavaScript', 'UI'],
    repoUrl: 'https://github.com/BUTDRILL1/react-mini-apps',
  },
  {
    name: 'Python Mini Apps',
    date: "Apr '23",
    relation: 'ML & CV Origins',
    description:
      'Early applied ML and computer vision suite covering Face Expression Detection, Hand Recognition, and Stock Price Analysis with TensorFlow.',
    tags: ['Python', 'TensorFlow', 'Computer Vision'],
    repoUrl: 'https://github.com/BUTDRILL1/python-mini-apps',
  },
];

// Chronological open-source timeline (Nov '26 -> Apr '23)
const TIMELINE_ORDER = [
  'Isle XFCE',
  'al-folio',
  'BUTLER',
  'WiZ',
  'ConBot',
  'React Mini Apps',
  'CURA',
  'Python Mini Apps',
];

const ALL_BY_NAME = new Map([...FEATURED_PROJECTS, ...MORE_PROJECTS].map((p) => [p.name, p]));

export const content: Content = {
  hero: {
    name: 'Amil Lal',
    tagline: 'Data Scientist & AI Engineer · Production RAG & Agentic AI',
  },
  summary:
    'Building production RAG + Agentic AI platforms in healthcare, local-first desktop systems in Rust & Python, and end-to-end ML pipelines.',
  experience: [
    {
      company: 'TheDecisionLabs Consulting Pvt Ltd, Bangalore',
      role: 'Data Scientist',
      duration: 'Jul 2025 – Present',
      location: 'Remote, Noida, India',
      highlight: 'Healthcare RAG · MY & UAE',
      description:
        'Architected and deployed a production-grade RAG + Agentic AI platform serving healthcare enterprise clients across Malaysia and UAE with multi-tenant data isolation.',
      bullets: [
        'Architected and deployed a production-grade RAG + Agentic AI platform from prototype to live deployment, serving healthcare enterprise clients across Malaysia and UAE.',
        'Built LLM-powered data pipelines using vector databases to extract, process, and surface insights from large volumes of unstructured client data.',
        'Applied prompt engineering and statistical techniques using Python and R to optimize Agentic AI workflows, measurably improving customer engagement efficiency.',
        'Implemented multi-tenant data isolation architecture ensuring security and compliance across client deployments for multiple hospitals and medicare centers.',
        'Served as primary technical liaison between product, engineering, and business stakeholders via interactive Tableau dashboards.',
      ],
    },
    {
      company: 'MedTourEasy',
      role: 'Data Analytics Trainee',
      duration: 'Jun 2025 – Jul 2025',
      location: 'Remote, Noida, India',
      highlight: 'EDA · SQL & Tableau',
      description:
        'Executed end-to-end analytics pipelines on live industry datasets across Python, SQL, R, and Tableau.',
      bullets: [
        'Executed end-to-end analytics pipeline on a live industry dataset: data cleaning, preprocessing, EDA, and statistical analysis using Python (Pandas, NumPy, Matplotlib).',
        'Queried structured datasets using SQL and R to identify trends, performed data mining, and delivered visual reports in Tableau for stakeholders.',
      ],
    },
    {
      company: 'Legitt AI',
      role: 'Software Development Engineer Intern',
      duration: 'Jun 2024 – Jul 2024',
      location: 'Noida, India',
      highlight: 'React · Flask · SQL',
      description:
        'Built full-stack web applications using React and Python Flask with SQL-backed RESTful APIs.',
      bullets: [
        'Built full-stack web applications using React and Python Flask; designed RESTful APIs integrating frontend with SQL-backed backend services.',
        'Collaborated cross-functionally on debugging, feature development, and production deployment to improve application scalability.',
      ],
    },
    {
      company: 'Legitt AI',
      role: 'Machine Learning Intern',
      duration: 'Jun 2023 – Jul 2023',
      location: 'Noida, India',
      highlight: '80,000+ Clauses · -60% Time',
      description:
        'Built an end-to-end ML pipeline for legal contract analysis using BERT on the CUAD dataset (80,000+ annotated clauses) in PyTorch.',
      bullets: [
        'Built an end-to-end ML pipeline for legal contract analysis using BERT on the CUAD dataset (80,000+ annotated clauses) — covering preprocessing, PyTorch fine-tuning, and optimization.',
        'Achieved automated clause extraction, risk identification, and structured summary generation, reducing manual contract review time by ~60%.',
      ],
    },
  ],
  projects: {
    featured: FEATURED_PROJECTS,
    more: MORE_PROJECTS,
  },
  allProjectsTimeline: TIMELINE_ORDER.map((name) => ALL_BY_NAME.get(name)!),
  skills: [
    {
      category: 'Languages',
      items: ['Python', 'SQL', 'TypeScript', 'JavaScript', 'Rust', 'R', 'Java', 'PHP'],
    },
    {
      category: 'ML & DL',
      items: ['PyTorch', 'TensorFlow', 'Scikit-learn', 'Transformers', 'BERT', 'RoBERTa', 'Fine-Tuning'],
    },
    {
      category: 'GenAI & LLMs',
      items: ['RAG', 'Agentic AI', 'LangChain', 'Model Context Protocol', 'Prompt Engineering', 'OpenAI API', 'Anthropic Claude', 'Hugging Face'],
    },
    {
      category: 'Data Science',
      items: ['ETL', 'EDA', 'Statistical Modelling', 'Hypothesis Testing', 'Pandas', 'NumPy', 'Tableau', 'PowerBI', 'Streamlit'],
    },
    {
      category: 'Vector & DB',
      items: ['Vector Databases', 'Embedding Models', 'Pinecone', 'PostgreSQL', 'SQLite', 'MySQL', 'SQL Server'],
    },
    {
      category: 'Systems & Frameworks',
      items: ['Next.js', 'React', 'React Native', 'Flask', 'GTK4', 'SpringBoot', 'Docker', 'Git', 'REST APIs', 'MLflow'],
    },
  ],
  certifications: [
    'Introduction to Model Context Protocol – Anthropic Claude',
    'Model Context Protocol: Advanced Topics – Anthropic Claude',
    'Google Data Analytics Professional Certificate – Google, Coursera',
    'Full Stack Development (PHP & MySQL) – IIT Roorkee',
    'FinTech – Payment Gateway & QR Code – Udemy',
    'Foundation of Data Science: K-Means Clustering in Python',
  ],
  education: {
    degree: 'B.Tech, Computer Science',
    school: 'University of Petroleum & Energy Studies (UPES), Dehradun',
    duration: 'Sep 2021 – Jun 2025',
  },
  contact: {
    email: 'amil.lal2003@gmail.com',
    phone: '+91 99110 01971',
    github: 'https://github.com/BUTDRILL1',
  },
};
