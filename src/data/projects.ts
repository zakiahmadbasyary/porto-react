export interface ProjectItem {
  slug: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  overview: string[];
  tech: string[];
  image: string;
  imageAlt: string;
  featured: boolean;
  layoutSize?: "wide" | "tall" | "standard";
  role?: string;
  year?: string;
  github?: string;
  demo?: string;
  highlights?: string[];
}

export const projects: ProjectItem[] = [
  {
    slug: "sibi-sign-language-translator",
    number: "01",
    title: "SIBI Sign Language Translator System",
    category: "AI & Computer Vision",
    summary:
      "Undergraduate thesis system assisting deaf individuals in communicating and practicing SIBI sign language gestures using YOLO11 and MediaPipe.",
    overview: [
      "Developed as an undergraduate thesis project in Informatics Engineering to make learning and translating Indonesian Sign Language (SIBI) more accessible through real-time gesture recognition.",
      "The system combines YOLO11 object detection and MediaPipe hand-landmark tracking in Python to interpret hand gestures and provide immediate visual feedback for users practicing SIBI.",
    ],
    tech: ["Python", "YOLO11", "MediaPipe", "Computer Vision"],
    image: "/images/works/slr.png",
    imageAlt: "SIBI Sign Language Translator System interface preview",
    featured: true,
    layoutSize: "wide",
    role: "Undergraduate Thesis Researcher & Developer",
    github: "https://github.com/zakiahmadbasyary/PengenalanBahasaIsyarat",
    highlights: [
      "Implemented real-time hand gesture recognition pipelines combining YOLO11 and MediaPipe landmarks.",
      "Designed to support both live communication and self-paced SIBI gesture practice.",
    ],
  },
  {
    slug: "fintrack",
    number: "02",
    title: "FinTrack",
    category: "Web Application / Product",
    summary:
      "A personal financial tracking application using a spreadsheet as a lightweight database, paired with a clean web interface and customizable categories.",
    overview: [
      "Built to simplify day-to-day personal expense and income tracking without requiring complex database setup or heavy configuration.",
      "Leverages a spreadsheet backend alongside Next.js and AppSheet workflows so entries stay portable, transparent, and easy to categorize.",
    ],
    tech: ["Next.js", "Spreadsheet", "AppSheet"],
    image: "/images/works/fintrack.png",
    imageAlt: "FinTrack personal finance dashboard preview",
    featured: true,
    layoutSize: "tall",
    role: "Product Builder & Frontend Developer",
    github: "https://github.com/zakiahmadbasyary/FinTrack",
    demo: "https://fin-track-topaz-six.vercel.app/",
    highlights: [
      "Integrated spreadsheet storage as an accessible, zero-friction database layer.",
      "Built customizable income and expense categories with a streamlined web interface.",
    ],
  },
  {
    slug: "restaurant-reservation",
    number: "03",
    title: "Restaurant Reservation Web Application",
    category: "Full-Stack Web",
    summary:
      "A web-based booking platform built with Python Flask and MySQL featuring customer reservation flows and an operational admin dashboard.",
    overview: [
      "Designed to streamline table bookings for customers while giving restaurant staff a central dashboard to monitor reservations and orders.",
      "Built on a relational MySQL schema and Flask backend with server-rendered templates and Bootstrap UI components.",
    ],
    tech: ["Python", "Flask", "MySQL", "HTML", "Bootstrap"],
    image: "/images/works/resto.png",
    imageAlt: "Restaurant Reservation web application and admin dashboard preview",
    featured: true,
    layoutSize: "standard",
    role: "Full-Stack Developer",
    github: "https://github.com/zakiahmadbasyary/ProyekResto",
    highlights: [
      "Implemented end-to-end customer table reservation workflows backed by MySQL.",
      "Built an admin dashboard for managing tables, orders, and restaurant analytics.",
    ],
  },
  {
    slug: "lampung-macroeconomic-dashboard",
    number: "04",
    title: "Lampung Province Macroeconomic Dashboard",
    category: "Data Analytics / Visualization",
    summary:
      "An interactive dashboard presenting macroeconomic indicators—growth, inflation, poverty, and unemployment—for DJPb Regional Office Lampung.",
    overview: [
      "Created during an internship at PPA II DJPb Lampung to transform regional economic datasets into an interactive visual monitoring tool.",
      "Consolidates key provincial indicators including economic growth, inflation, poverty rates, and unemployment to support reporting and regional analysis.",
    ],
    tech: ["Tableau", "Data Visualization", "Excel"],
    image: "/images/works/djpb.png",
    imageAlt: "Lampung Province Macroeconomic Dashboard preview",
    featured: true,
    layoutSize: "wide",
    role: "Data Analyst Intern @ PPA II DJPb Lampung",
    year: "2025",
    highlights: [
      "Structured and validated macroeconomic datasets from regional economic reports.",
      "Designed interactive Tableau views to surface trends across growth, inflation, poverty, and labor indicators.",
    ],
  },
  {
    slug: "trend-analysis-visualization",
    number: "05",
    title: "Data Analytics: Trend Analysis & Visualization",
    category: "Data Analytics",
    summary:
      "A collection of exploratory data analyses and visualizations extracting socio-economic insights across Indonesia.",
    overview: [
      "An analytical repository focused on exploratory data analysis (EDA) and clear visual storytelling on Indonesian socio-economic datasets.",
    ],
    tech: ["Python", "Pandas", "Matplotlib", "Seaborn"],
    image: "/images/works/analisa.png",
    imageAlt: "Socio-economic trend analysis charts preview",
    featured: false,
    github: "https://github.com/zakiahmadbasyary/DataAnalyst-Analisa_Trend",
  },
  {
    slug: "belambangan-village-portal",
    number: "06",
    title: "Belambangan Village Official Website",
    category: "Web Development",
    summary:
      "Official web portal for Belambangan Village presenting local news, public services, and community announcements.",
    overview: [
      "Designed and built to improve information access between village administration and local residents through organized service directories and news updates.",
    ],
    tech: ["HTML", "Bootstrap", "JavaScript"],
    image: "/images/works/desa.png",
    imageAlt: "Belambangan Village official web portal preview",
    featured: false,
    github: "https://github.com/zakiahmadbasyary/Web_Desa_Belambangan",
    demo: "https://belambangan-web.vercel.app/",
  },
  {
    slug: "chili-disease-expert-system",
    number: "07",
    title: "Chili Plant Disease Expert System",
    category: "Web Development",
    summary:
      "Web-based diagnostic tool identifying chili plant diseases using Bayesian Theorem probability calculations.",
    overview: [
      "Implements Bayesian probability logic in a browser-based interface so users can select observed plant symptoms and review ranked disease likelihoods.",
    ],
    tech: ["HTML", "Bootstrap", "JavaScript"],
    image: "/images/works/sipedas.png",
    imageAlt: "Chili Plant Disease Expert System interface preview",
    featured: false,
    github: "https://github.com/zakiahmadbasyary/Sistem-Pakar-Penyakit-Cabai",
    demo: "https://sistem-pakar-penyakit-cabai.vercel.app/",
  },
  {
    slug: "ikn-sentiment-analysis",
    number: "08",
    title: "IKN Sentiment Analysis (Twitter/X Data)",
    category: "AI & NLP",
    summary:
      "Capstone NLP project evaluating public sentiment around Indonesia's new capital city (IKN) through an interactive Streamlit dashboard.",
    overview: [
      "Processed Twitter/X datasets using text preprocessing and natural language processing pipelines, then surfaced sentiment distributions inside a deployed Streamlit app.",
    ],
    tech: ["Python", "Pandas", "NLP", "Streamlit"],
    image: "/images/works/sentiment.png",
    imageAlt: "IKN Sentiment Analysis Streamlit dashboard preview",
    featured: false,
    github: "https://github.com/zakiahmadbasyary/Capstone_Mikti",
    demo: "https://capstonemikti-u83cyzv4n3afgmzegz8g9q.streamlit.app/",
  },
  {
    slug: "sembahyang-ar-app",
    number: "09",
    title: "Sembahyang App: AR Prayer Learning",
    category: "AR & Mobile",
    summary:
      "Augmented Reality mobile learning app built with Unity and C# featuring interactive 3D visualizations of prayer movements and recitations.",
    overview: [
      "Built using Unity and AR Foundation to let learners inspect 3D guided movements in physical space alongside audio/text recitations.",
    ],
    tech: ["Unity", "C#", "AR Foundation"],
    image: "/images/works/ar.png",
    imageAlt: "Sembahyang AR interactive 3D mobile application preview",
    featured: false,
    github: "https://github.com/zakiahmadbasyary/Aplikasi-AR-Sembahyang",
    demo: "https://drive.google.com/drive/folders/1y8DftJLi0xjOprZ1eWMwo8D8AGWc7thT",
  },
];

export const featuredProjects = projects.filter((project) => project.featured);
export const playgroundProjects = projects.filter((project) => !project.featured);

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return projects.find((project) => project.slug === slug);
}

export function getAdjacentProjects(slug: string): {
  previous: ProjectItem | null;
  next: ProjectItem | null;
} {
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) {
    return { previous: null, next: null };
  }
  return {
    previous: index > 0 ? projects[index - 1] : null,
    next: index < projects.length - 1 ? projects[index + 1] : null,
  };
}
