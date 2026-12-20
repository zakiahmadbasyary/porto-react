export interface SkillGroup {
  category: string;
  items: string[];
}

export const skillGroups: SkillGroup[] = [
  {
    category: "Frontend & UI",
    items: [
      "HTML & CSS",
      "JavaScript",
      "TypeScript",
      "React.js",
      "Next.js",
      "Bootstrap & Tailwind CSS",
      "Figma / UI Design",
    ],
  },
  {
    category: "Backend & Databases",
    items: ["PHP", "Flask", "PostgreSQL", "MySQL", "Git & GitHub"],
  },
  {
    category: "Data Science & AI",
    items: [
      "Python",
      "Pandas & NumPy",
      "Scikit-learn",
      "TensorFlow & PyTorch",
      "Natural Language Processing (NLP)",
      "Neural Networks",
      "Tableau & Looker Studio",
      "Data Visualization",
      "Microsoft Excel",
    ],
  },
];
