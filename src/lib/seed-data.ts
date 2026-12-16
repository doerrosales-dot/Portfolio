import type {
  Education,
  Experience,
  PortfolioPayload,
  Profile,
  Project,
  Skill,
} from "./types";

export function createSeedPortfolio(): Omit<PortfolioPayload, "canEdit"> {
  const profile: Profile = {
    id: 1,
    full_name: "Donald Ernst J. Rosales",
    headline: "QA Specialist · IT Support · Technical Writer",
    location: "Bacolod City, Philippines",
    phone: "0921-877-5158",
    email: "doer.rosales@gmail.com",
    summary:
      "4th-year BS Information Technology student at University of St. La Salle, Bacolod City. Former Quality Assurance Specialist at G.O. Green Ent. Inc., with prior roles in IT maintenance, team leadership, content writing, and customer assistance.",
    hero_image_id: null,
  };

  const skills: Skill[] = [
    {
      id: 1,
      label: "Quality Assurance & Website Testing (UI/UX and functionality)",
      category: "Quality Assurance",
      sort_order: 0,
    },
    {
      id: 2,
      label: "Test Automation (Vitest, Selenium, Playwright)",
      category: "Quality Assurance",
      sort_order: 1,
    },
    {
      id: 3,
      label: "Minor Programming and Network Application",
      category: "Technical Skills",
      sort_order: 2,
    },
    {
      id: 4,
      label: "IT Maintenance & Technical Support",
      category: "IT Support & Maintenance",
      sort_order: 3,
    },
    {
      id: 5,
      label: "Computer Troubleshooting (hardware & software)",
      category: "IT Support & Maintenance",
      sort_order: 4,
    },
    {
      id: 6,
      label: "Content Writing (Technical)",
      category: "Documentation & Writing",
      sort_order: 5,
    },
    {
      id: 7,
      label: "Strong written English communication",
      category: "Documentation & Writing",
      sort_order: 6,
    },
    {
      id: 8,
      label: "Customer Assistance / Support (Email & Chat)",
      category: "Customer Support",
      sort_order: 7,
    },
    {
      id: 9,
      label: "Adaptable and dependable",
      category: "Professional",
      sort_order: 8,
    },
  ];

  const experiences: Experience[] = [
    {
      id: 1,
      title:
        "Quality Assurance Specialist – Website UI, Features, and Functionality",
      organization: "G.O. Green Ent. Inc.",
      period: "2025",
      category: "Quality Assurance",
      sort_order: 0,
      bullets: [
        "Perform quality assurance testing on website user interface and general functions.",
        "Identify and report bugs/issues to ensure a smooth user experience.",
        "Collaborate with the IT team to maintain website quality standards.",
        "Test e-commerce sites with focus on login and checkout issues.",
        "Use Trello for reporting and recordkeeping.",
        "Build test automation scripts for edge cases and happy paths (Vitest, Cursor, Selenium, and Playwright).",
        "Run end-to-end testing for issues that may not be accounted for.",
        "Create site user manuals and document business logic.",
        "Produce systems flowcharts for major website functions.",
      ],
    },
    {
      id: 2,
      title: "I.T. Maintenance Specialist",
      organization: "G.O. Green Ent. Inc.",
      period: "2023 – 2025",
      category: "IT Support & Maintenance",
      sort_order: 1,
      bullets: [
        "Handled IT maintenance tasks and technical support within the company.",
        "Supported day-to-day technology needs of the organization.",
        "Performed hands-on repair and troubleshooting.",
        "Completed software installation and hardware upgrades.",
      ],
    },
    {
      id: 3,
      title: "Freelance Computer Technician",
      organization: "Home-based / By referral",
      period: "Ongoing",
      category: "IT Support & Maintenance",
      sort_order: 2,
      bullets: [
        "Provided computer troubleshooting and technical support services to individual clients.",
      ],
    },
    {
      id: 4,
      title: "Team Leader – Product Development Department",
      organization: "G.O. Green Ent. Inc.",
      period: "2018 – 2023",
      category: "Leadership",
      sort_order: 3,
      bullets: [
        "Led team members in the Product Development Department.",
        "Coordinated tasks and ensured timely delivery of content and product-related outputs.",
        "Planned meetings that developed core skills and addressed current team issues.",
      ],
    },
    {
      id: 5,
      title: "Content Writer – Product Development Department",
      organization: "G.O. Green Ent. Inc.",
      period: "2017 – 2018",
      category: "Content Writing",
      sort_order: 4,
      bullets: [
        "Created product-related content for the company.",
        "Contributed to product development initiatives through clear and accurate written materials.",
      ],
    },
    {
      id: 6,
      title: "Customer Assistance Personnel (OJT)",
      organization: "Smart Communications, Bacolod City",
      period: "2016 – 2017",
      category: "Customer Support",
      sort_order: 5,
      bullets: [
        "Assisted customers with inquiries and service-related concerns.",
        "Gained practical experience in customer support operations.",
      ],
    },
  ];

  const education: Education[] = [
    {
      id: 1,
      school: "University of St. La Salle, Bacolod City",
      detail:
        "Bachelor of Science in Information Technology · 4th-year undergraduate",
      sort_order: 0,
    },
    {
      id: 2,
      school: "Mansilingan Agro-Industrial High School",
      detail: "Secondary Education",
      sort_order: 1,
    },
    {
      id: 3,
      school: "A. L. Jayme Elementary School",
      detail: "Elementary Education",
      sort_order: 2,
    },
  ];

  const projects: Project[] = [
    {
      id: 1,
      title: "QA Dashboard",
      description:
        "A shared QA workspace for reviewing active bugs and bug fix cards. Built to support structured defect tracking, desk collaboration, and clearer handoff between testing and fixes.",
      url: "https://qa-dashboard-h6rp.onrender.com/login",
      tags: ["QA", "Bug Tracking", "Web App"],
      sort_order: 0,
    },
    {
      id: 2,
      title: "Gassy Watch Repair",
      description:
        "A polished service website for mechanical watch repair — full service, crystal and case work, and diagnostics — demonstrating clear UX, conversion-focused layout, and professional presentation.",
      url: "https://gassy-watch.onrender.com/",
      tags: ["Web Design", "Business Site", "UX"],
      sort_order: 1,
    },
  ];

  return {
    profile,
    skills,
    experiences,
    education,
    projects,
    documents: [],
    images: [],
  };
}
