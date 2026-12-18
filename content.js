/* =========================================================
   ALL SITE CONTENT LIVES HERE — edit this file only.
   (No rebuild needed: the 3D scene reads window.CONTENT.)
   ========================================================= */
window.CONTENT = {
  name: "Himesh Rupchandani",
  nameLines: ["Himesh", "Rupchandani"],     // the two lines of the big 3D name
  initials: "HR",
  greeting: "Hello, I'm",
  roles: ["AI/ML Developer", "Data Science Enthusiast", "Computer Vision Builder"],
  tagline: "Building Intelligent Solutions. Turning Ideas Into Reality.",

  aboutTitle: "About me",
  about: [
    "I'm Himesh Rupchandani, a Computer Science Engineering student specializing in Artificial Intelligence and Data Science at Marwadi University, Gujarat.",
    "I'm passionate about Artificial Intelligence, Machine Learning and Data Science. I enjoy exploring how technology works and transforming complex ideas into practical solutions.",
    "I actively experiment with AI-powered applications, computer vision, predictive models, and full-stack development. I enjoy learning new technologies, exploring open-source projects, and building applications that solve real-world problems.",
    "My goal is to become a skilled Data Scientist. I'm continuously improving my programming, problem-solving, and engineering skills."
  ],
  workflow: ["Learn", "Build", "Break", "Debug", "Improve", "Ship"],
  stats: [
    { value: "B.Tech", label: "CSE (AI & DS)" },
    { value: "Marwadi University", label: "Gujarat" },
    { value: "Expected 2029", label: "Graduation" }
  ],
  cradleHint: "Pull a ball on the Newton's cradle: p = mv passes through",

  skillsTitle: "Skills",
  skillsLead: "Every keycap is a tool I build with. Watch them fall.",
  keysHint: "Throw a key · tilt your phone",
  skills: [
    { group: "Programming", items: ["Python", "C", "C++", "SQL"] },
    { group: "AI & ML", items: ["Machine Learning", "Computer Vision", "Data Science"] },
    { group: "Backend", items: ["Python"] },
    { group: "Tools & Platforms", items: ["Git", "GitHub", "VS Code", "Antigravity"] },
    { group: "Deployment", items: ["Vercel", "Render"] }
  ],

  projectsTitle: "Featured Projects",
  projects: [
    {
      title: "DefectGuard AI",
      short: "1st-place hackathon project: AI-assisted steel defect inspection.",
      desc: "Built with Team DEFECT HUNTERS during the 36-hour ADSC Code Carnival 3.0 national-level hackathon (PS-07) at Atmiya University, Rajkot. DefectGuard combines a YOLOv8 computer-vision workflow with configurable PASS / WARNING / REJECT decisions and a React + FastAPI quality-inspection dashboard. The browser inspection feed is labelled as simulated in the project README; live factory integration remains future scope.",
      tags: ["1st Place · PS-07", "YOLOv8", "OpenCV", "Python", "FastAPI", "React"],
      link: "https://github.com/Himesh-rupchandani/DefectGuard",
      live: "",
      art: "shield"
    },
    {
      title: "TRINETRA-AI",
      short: "AI-based intelligent video surveillance and monitoring platform.",
      desc: "AI-based intelligent video surveillance and monitoring platform built with AI, Computer Vision, Backend, Render and Vercel.",
      tags: ["AI", "Computer Vision", "Backend", "Render", "Vercel"],
      link: "https://github.com/Himesh-rupchandani/TRINETRA-AI",
      live: "",
      art: "camera"
    },
    {
      title: "Plastic Detection AI",
      short: "Computer vision application for detecting plastic waste using object detection.",
      desc: "Computer vision application for detecting plastic waste using object detection with Python, YOLO, Computer Vision and Deep Learning.",
      tags: ["Python", "YOLO", "Computer Vision", "Deep Learning"],
      link: "https://github.com/Himesh-rupchandani/PLASTIC_DETCETION_AI-MODEL",
      live: "",
      art: "leaf"
    },
    {
      title: "HandGesture-Master-Control",
      short: "Webcam-based hand gesture control for system volume and brightness.",
      desc: "Webcam-based hand gesture control for system volume and brightness built with Python, Computer Vision, Hand Tracking and Automation.",
      tags: ["Python", "Computer Vision", "Hand Tracking", "Automation"],
      link: "https://github.com/Himesh-rupchandani/HandGesture-Master-Control",
      live: "",
      art: "hand"
    }
  ],

  // ---- Case studies: three projects told start to finish. Facts come from each project's own README.
  //      Leave links empty for private repositories: "Code available on request". ----
  casesTitle: "Case studies",
  casesLead: "Three builds, start to finish: the problem, what I built and how it fits together.",
  codeRequest: "mailto:rupchandanihimesh69@gmail.com?subject=Code%20request%3A%20",
  cases: [],

  // ---- Journey: education, hackathons, certifications. The first 3 items also hang as frames on the 3D wall. ----
  journeyTitle: "Journey",
  journeyLead: "Milestones so far. Tap a frame on the wall to set it swinging.",
  journey: [
    { year: "2025", kind: "Education", title: "Started B.Tech CSE (AI & DS)", org: "Marwadi University, Gujarat" },
    { year: "2025–26", kind: "Milestone", title: "Developed AI/ML and software projects", org: "Self-driven development" },
    { year: "2026", kind: "Hackathon", title: "1st Place – DefectGuard AI (PS-07)", org: "ADSC Code Carnival 3.0 · 36-hour national-level hackathon · Atmiya University, Rajkot" },
    { year: "2026", kind: "Milestone", title: "200+ LeetCode Problems · 200 Days Badge", org: "LeetCode · 2026" },
    { year: "2026", kind: "Contribution", title: "Open-source contributions", org: "CPython · winget-pkgs (Microsoft) · Kornia · 470+ GitHub commits in 2026" },
    { year: "2026", kind: "Learning", title: "Computer Vision, Data Science, Advanced AI Development", org: "Ongoing" }
  ],

  // ---- 3D wall frames: first three journey milestones plus clickable profiles ----
  wallFrames: [
    { year: "2025", kind: "Education", title: "Started B.Tech CSE (AI & DS)", org: "Marwadi University, Gujarat" },
    { year: "2025–26", kind: "Milestone", title: "Developed AI/ML and software projects", org: "Self-driven development" },
    { year: "2026", kind: "Hackathon", title: "1st Place – DefectGuard AI (PS-07)", org: "ADSC Code Carnival 3.0 · 36-hour national-level hackathon · Atmiya University, Rajkot" },
    { kind: "PROFILE", year: "GITHUB", title: "Himesh Rupchandani", org: "Repositories · Open source · Developer projects", href: "https://github.com/Himesh-rupchandani" },
    { kind: "PROFILE", year: "LEETCODE", title: "Himesh Rupchandani", org: "Problem solving · DSA · Coding consistency", href: "https://leetcode.com/u/Himesh-rupchandani/" }
  ],

  // ---- Certificates ----
  certsTitle: "Certificates & Achievements",
  certsLead: "Recognitions earned through hackathons, competitions and continuous learning.",
  certs: [
    { issuer: "Atmiya University · ADSC", title: "1st Rank — Code Carnival Season 3 · 36-Hour National-Level Hackathon", date: "7–10 October 2026 · Problem Statement PS-07 · Marwadi University", file: "certificates/code-carnival-3-0-ADSC-C-2026-F9UMNM.pdf" }
  ],

  // ---- Optional slots (leave empty to hide) ----
  resume: "resume.pdf",   // the PDF next to index.html (download button in the intro and contact panels)
  profiles: [
    { label: "Email",    value: "rupchandanihimesh69@gmail.com",        href: "mailto:rupchandanihimesh69@gmail.com" },
    { label: "GitHub",   value: "github.com/Himesh-rupchandani",        href: "https://github.com/Himesh-rupchandani" },
    { label: "LinkedIn", value: "linkedin.com/in/himesh-rupchandani",   href: "https://www.linkedin.com/in/himesh-rupchandani/" },
    { label: "LeetCode", value: "leetcode.com/u/Himesh-rupchandani/",   href: "https://leetcode.com/u/Himesh-rupchandani/" }
  ],

  contactTitle: "Let's build something",
  contactLead: "Open to internships, collaborations and interesting projects.",
  contact: [
    { label: "Email",    value: "rupchandanihimesh69@gmail.com",        href: "mailto:rupchandanihimesh69@gmail.com" },
    { label: "LinkedIn", value: "linkedin.com/in/himesh-rupchandani",   href: "https://www.linkedin.com/in/himesh-rupchandani/" },
    { label: "GitHub",   value: "github.com/Himesh-rupchandani",        href: "https://github.com/Himesh-rupchandani" }
  ],

  footer: "© 2026 Himesh Rupchandani"
};
