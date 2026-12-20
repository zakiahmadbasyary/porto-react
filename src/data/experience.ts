export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  responsibilities: string[];
  active: boolean;
}

export const experiences: ExperienceItem[] = [
  {
    role: "Estate PG 1 System Intern",
    company: "Great Giant Pineapple",
    period: "August 2026 – Present",
    responsibilities: [
      "Digitizing business processes at Estate PG 1, covering cost control, field inspections, and operational digitalization needs.",
      "Developing a cost control dashboard website to monitor expenditures including WIP, Cost of Goods Sold (COGS), Capex, Opex, and administrative data management.",
      "Developing an irrigation audit inspection website with auditor forms, an inspection dashboard, admin tools, and role-based login authentication.",
      "Developing an irrigation dashboard website to monitor engine and irrigator usage as well as watering activities.",
    ],
    active: true,
  },
  {
    role: "Computer Engineering Lab Assistant Coordinator",
    company: "University of Lampung",
    period: "August 2025 – June 2026",
    responsibilities: [
      "Coordinated 24 laboratory assistants and 4 lecturers in planning and running practicum activities.",
      "Managed scheduling, material preparation, and execution across 9 practicum subjects.",
      "Taught 9 practicum subjects to over 100 Informatics Engineering students, providing technical mentoring and evaluation.",
    ],
    active: false,
  },
  {
    role: "AI For Business Intern",
    company: "Digibook Promotion",
    period: "December 2025",
    responsibilities: [
      "Analyzed products to uncover market opportunities, trends, and actionable insights for business decision-making.",
      "Designed business strategy artifacts covering user personas, target market analysis, value propositions, and product recommendations.",
    ],
    active: false,
  },
  {
    role: "Team Leader Data Analyst",
    company: "SOKO Financial",
    period: "June – September 2025",
    responsibilities: [
      "Led and coordinated a 5-member Data Analyst team, overseeing task allocation and progress delivery.",
      "Partnered with cross-functional divisions and the CEO to align data analysis initiatives with organizational decisions.",
      "Delivered 5+ content trend analyses, internal performance reviews, social media analytics, and evaluation reports.",
      "Built a Financial Calculator tool to improve operational efficiency.",
    ],
    active: false,
  },
  {
    role: "Data Analyst Intern",
    company: "PPA II DJPb Lampung",
    period: "June – August 2025",
    responsibilities: [
      "Managed and validated survey datasets including People's Business Credit (KUR) and regional economic indicators.",
      "Executed a news sentiment analysis project on financial and economic topics using Natural Language Processing (NLP).",
      "Built an interactive Lampung Province Economic Growth dashboard for indicator monitoring and reporting.",
    ],
    active: false,
  },
];
