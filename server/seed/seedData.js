// Rich seed data for CampusConnect (NSUT Edition)

export const seedUsers = [
  {
    name: 'Campus Admin',
    email: 'admin@nsut.ac.in',
    password: 'Admin@123',
    role: 'admin',
    studentId: 'ADMIN-2026',
    department: 'Computer Science & Engineering',
    college: 'Netaji Subhas University of Technology (NSUT)'
  },
  {
    name: 'IEEE Student Branch',
    email: 'organizer@nsut.ac.in',
    password: 'Organizer@123',
    role: 'organizer',
    studentId: 'ORG-IEEE-01',
    department: 'Electronics & Communication',
    college: 'Netaji Subhas University of Technology (NSUT)'
  },
  {
    name: 'Aarav Sharma',
    email: 'student@nsut.ac.in',
    password: 'Student@123',
    role: 'student',
    studentId: '2024UCO1542',
    department: 'Computer Engineering (COE)',
    college: 'Netaji Subhas University of Technology (NSUT)'
  },
  {
    name: 'Riya Malhotra',
    email: 'riya.malhotra@nsut.ac.in',
    password: 'Student@123',
    role: 'student',
    studentId: '2024UIT1089',
    department: 'Information Technology (IT)',
    college: 'Netaji Subhas University of Technology (NSUT)'
  },
  {
    name: 'Kabir Verma',
    email: 'kabir.verma@nsut.ac.in',
    password: 'Student@123',
    role: 'student',
    studentId: '2023UEE0421',
    department: 'Electrical Engineering (EE)',
    college: 'Netaji Subhas University of Technology (NSUT)'
  },
  {
    name: 'Ananya Deshmukh',
    email: 'ananya.d@nsut.ac.in',
    password: 'Student@123',
    role: 'student',
    studentId: '2024UEC1204',
    department: 'Electronics & Communication (ECE)',
    college: 'Netaji Subhas University of Technology (NSUT)'
  }
];

// Helper to compute future dates relative to current execution
const getFutureDate = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d;
};

export const seedEvents = [
  {
    title: 'HackNSUT 2026: 36-Hour National Hackathon',
    shortDescription: 'The flagship 36-hour annual hackathon bringing together over 500+ builders to create innovative solutions in AI, Web3, and FinTech.',
    description: 'HackNSUT is one of North India\'s premier collegiate hackathons hosted annually at NSUT Delhi. Over the course of 36 exhilarating hours, interdisciplinary teams of students collaborate to ideate, prototype, and build production-grade technology solutions. With mentorship from industry leaders, cash prizes, recruitment opportunities, and non-stop energy, HackNSUT is the ultimate launchpad for tech innovators.',
    category: 'Hackathon',
    organizer: 'TechSoc & IEEE NSUT',
    organizerContact: 'hacknsut@nsut.ac.in',
    venue: 'APJ Abdul Kalam Block & Central Computing Center',
    date: getFutureDate(7),
    startTime: '09:00 AM',
    endTime: '09:00 PM',
    capacity: 120,
    bannerUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(5),
    tags: ['AI/ML', 'Web Development', 'Hackathon', 'Cash Prizes', 'Swag'],
    featured: true,
    prizes: '₹1,50,000 Cash Pool + Cloud Credits + Internship Interviews',
    rules: [
      'Teams of 2 to 4 members are permitted.',
      'All code must be written during the hackathon period.',
      'Pre-existing libraries and open-source frameworks are allowed with disclosure.',
      'Participants must bring their own laptops and campus ID cards.'
    ],
    scheduleHighlights: [
      { time: '09:00 AM', activity: 'Opening Ceremony & Problem Statement Reveal' },
      { time: '11:00 AM', activity: 'Hacking Commences & Mentor Checkpoint 1' },
      { time: '07:00 PM', activity: 'Dinner & Midnight Gaming Lounge' },
      { time: '03:00 PM (Day 2)', activity: 'Final Submissions & Jury Evaluation' }
    ]
  },
  {
    title: 'Hands-on Generative AI & LLM Systems Workshop',
    shortDescription: 'Deep-dive masterclass on building LLM agents, RAG pipelines, and prompt engineering using Python and LangChain.',
    description: 'Learn the architectural foundations of modern Generative AI systems. This practical, hands-on workshop led by senior AI researchers covers Transformers, embedding models, vector databases, Retrieval-Augmented Generation (RAG), and autonomous agent frameworks. Every participant will build and deploy a functional custom AI agent by the end of the day.',
    category: 'Workshop',
    organizer: 'Google Developer Student Club (GDSC) NSUT',
    organizerContact: 'gdsc@nsut.ac.in',
    venue: 'ECE Block Seminar Hall (Room 204)',
    date: getFutureDate(4),
    startTime: '02:00 PM',
    endTime: '06:00 PM',
    capacity: 60,
    bannerUrl: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(3),
    tags: ['GenAI', 'LLMs', 'Python', 'Machine Learning', 'Workshop'],
    featured: true,
    prizes: 'Certificates of Mastery + Free API Credits',
    rules: [
      'Basic knowledge of Python is recommended.',
      'Bring your own laptop with Python 3.10+ installed.',
      'All attendees must check in 15 minutes before the session.'
    ],
    scheduleHighlights: [
      { time: '02:00 PM', activity: 'Introduction to Attention & Transformer Architectures' },
      { time: '03:30 PM', activity: 'Live Coding: Vector Embeddings & RAG with ChromaDB' },
      { time: '05:00 PM', activity: 'Deploying Multi-Tool Autonomous Agents' }
    ]
  },
  {
    title: 'Moksha-Innova 2026: Annual Cultural & Tech Gala',
    shortDescription: 'The grand kickoff showcase of NSUT\'s biggest annual festival featuring battle of the bands, dance crew battles, and art expos.',
    description: 'Moksha-Innova is the renowned annual cultural and technical fest of Netaji Subhas University of Technology. This inaugural gala evening brings together energetic musical acts, inter-collegiate dance showdowns, fashion choreography, and luminous light spectacles. Experience campus spirit at its pinnacle.',
    category: 'Cultural',
    organizer: 'Moksha Cultural Council',
    organizerContact: 'moksha@nsut.ac.in',
    venue: 'Main University Amphitheatre & Sports Grounds',
    date: getFutureDate(12),
    startTime: '05:30 PM',
    endTime: '10:30 PM',
    capacity: 400,
    bannerUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(10),
    tags: ['Cultural', 'Music', 'Dance', 'Fest', 'Moksha'],
    featured: true,
    prizes: 'Trophies + ₹75,000 across competitive segments',
    rules: [
      'Valid University ID card is mandatory at the security gates.',
      'Outside food and prohibited substances are strictly disallowed.',
      'Entry is strictly on a first-come, first-registered basis.'
    ],
    scheduleHighlights: [
      { time: '05:30 PM', activity: 'Symphony: Fusion Band Inauguration' },
      { time: '07:00 PM', activity: 'Step Up: Western & Folk Dance Crew Battle' },
      { time: '09:00 PM', activity: 'Celebrity Headliner Performance' }
    ]
  },
  {
    title: 'Inter-Department Cricket Championship 2026',
    shortDescription: 'High-octane 10-over tennis ball cricket tournament between branches for the coveted Director\'s Trophy.',
    description: 'Join the annual clash of NSUT sports excellence. 16 departmental teams battle it out across four days of thrilling knockout matches. Featuring live commentary, LED scoreboard updates, and electrifying crowd energy.',
    category: 'Sports',
    organizer: 'NSUT Sports Society',
    organizerContact: 'sports@nsut.ac.in',
    venue: 'Main Cricket Oval (Near Admin Block)',
    date: getFutureDate(9),
    startTime: '08:30 AM',
    endTime: '05:00 PM',
    capacity: 80,
    bannerUrl: 'https://images.unsplash.com/photo-1531415074968-036ba1b575da?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(6),
    tags: ['Cricket', 'Sports', 'Tournament', 'Trophy', 'Fitness'],
    featured: false,
    prizes: 'Championship Trophy + Medals + Kit Bags',
    rules: [
      'Each department may register a squad of up to 15 players.',
      'All matches will be 10 overs per side, ICC tournament rules apply.',
      'Proper sports attire and turf shoes are required.'
    ],
    scheduleHighlights: [
      { time: '08:30 AM', activity: 'Toss & Match 1: COE vs ECE' },
      { time: '11:00 AM', activity: 'Match 2: IT vs ME' },
      { time: '02:30 PM', activity: 'Quarter-Finals Clash' }
    ]
  },
  {
    title: 'Alumni Tech Leadership & Venture Conclave',
    shortDescription: 'Distinguished NSUT alumni from Silicon Valley, top startups, and venture funds share insights on future tech and founding companies.',
    description: 'An exclusive networking and mentorship conclave featuring distinguished NSUT alumni now serving as CTOs, VPs of Engineering, and Venture Partners. The panel addresses high-growth engineering careers, scaling distributed systems, raising seed capital, and transitioning from college developer to tech founder.',
    category: 'Seminar',
    organizer: 'NSUT IIF & Alumni Relations Cell',
    organizerContact: 'iif@nsut.ac.in',
    venue: 'Main Auditorium (Moksha Hall)',
    date: getFutureDate(15),
    startTime: '10:30 AM',
    endTime: '02:00 PM',
    capacity: 250,
    bannerUrl: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(13),
    tags: ['Alumni', 'Startups', 'Venture Capital', 'Networking', 'Career'],
    featured: true,
    prizes: 'Networking Lunch with Founders & Seed Pitch Invitations',
    rules: [
      'Formal / Smart Casual dress code is recommended.',
      'Q&A cards will be collected during the keynote sessions.',
      'Complimentary lunch passes provided to all registered students.'
    ],
    scheduleHighlights: [
      { time: '10:30 AM', activity: 'Keynote: Scaling Systems from 0 to 50M Users' },
      { time: '11:45 AM', activity: 'Fireside Chat: The First 18 Months of Building a Startup' },
      { time: '01:00 PM', activity: 'High-Tea & Mentorship Roundtables' }
    ]
  },
  {
    title: 'RoboWars 2026: Combat Robotics League',
    shortDescription: 'Custom 15kg and 30kg combat bots battle inside an armored polycarbonate arena until total destruction.',
    description: 'The premier combat robotics arena tournament in Delhi NCR. Student engineering teams design, machine, and pilot combat robots equipped with pneumatic flippers, vertical spinners, and titanium armor to immobilize rival bots.',
    category: 'Competition',
    organizer: 'Robotics & Automation Society (RAS)',
    organizerContact: 'robotics@nsut.ac.in',
    venue: 'SAC Courtyard & Mechanical Workshop Quad',
    date: getFutureDate(8),
    startTime: '11:00 AM',
    endTime: '06:00 PM',
    capacity: 100,
    bannerUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(6),
    tags: ['Robotics', 'Hardware', 'Competition', 'Mechanical', 'Combat'],
    featured: false,
    prizes: '₹60,000 Cash + Machining Equipment Kits',
    rules: [
      'All bots must pass safety and failsafe inspection before entering the pit.',
      'Maximum weight category: 15kg Featherweight & 30kg Middleweight.',
      'No flame or liquid chemical weapons.'
    ],
    scheduleHighlights: [
      { time: '11:00 AM', activity: 'Safety Scrutineering & Weapon Testing' },
      { time: '01:00 PM', activity: 'Round-Robin Knockout Heats' },
      { time: '04:30 PM', activity: 'Grand Finals & Demolition Rumble' }
    ]
  },
  {
    title: 'Web3 & Decentralized Systems Bootcamp',
    shortDescription: 'Learn Solidity, smart contract security auditing, and zero-knowledge proofs with hands-on coding labs.',
    description: 'A comprehensive technical deep-dive into Ethereum architecture, EVM bytecode, DeFi protocols, and Web3 security. Understand how smart contracts execute on-chain, how to write gas-efficient Solidity code, and how to prevent reentrancy and arithmetic vulnerabilities.',
    category: 'Technical',
    organizer: 'Blockchain Club NSUT',
    organizerContact: 'blockchain@nsut.ac.in',
    venue: 'Computer Center Lab 4',
    date: getFutureDate(11),
    startTime: '01:00 PM',
    endTime: '05:30 PM',
    capacity: 45,
    bannerUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(9),
    tags: ['Blockchain', 'Solidity', 'Smart Contracts', 'Security', 'Web3'],
    featured: false,
    prizes: 'Ethereum Foundation Swag + Course Certification',
    rules: [
      'Requires basic familiarity with JavaScript or C++.',
      'Install Node.js 18+ and Hardhat prior to the session.'
    ],
    scheduleHighlights: [
      { time: '01:00 PM', activity: 'EVM Architecture & State Transitions' },
      { time: '02:30 PM', activity: 'Building an ERC-20 Token & Staking Vault' },
      { time: '04:15 PM', activity: 'Simulated Smart Contract Exploits & Security Patching' }
    ]
  },
  {
    title: 'Awaaz 2026: Inter-College Street Play Showcase',
    shortDescription: 'High-energy nukkad natak performances addressing pressing social themes by top university dramatics societies.',
    description: 'The legendary annual street play (Nukkad Natak) festival. Dramatic troupes from colleges across the nation gather on the circular quad to present evocative, thunderous musical and theatrical performances that challenge societal norms and spark critical reflection.',
    category: 'Cultural',
    organizer: 'Shades Dramatics Society',
    organizerContact: 'shades@nsut.ac.in',
    venue: 'Student Activity Center (SAC) Circle',
    date: getFutureDate(5),
    startTime: '03:00 PM',
    endTime: '07:00 PM',
    capacity: 180,
    bannerUrl: 'https://images.unsplash.com/photo-1469488865564-c2de10f69f96?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(4),
    tags: ['Drama', 'Nukkad Natak', 'Theatre', 'Cultural', 'Social Impact'],
    featured: false,
    prizes: 'Best Play Trophy + ₹40,000 Cash Awards',
    rules: [
      'Team size: 12 to 25 actors per team.',
      'Performance duration: 18 + 2 minutes maximum.',
      'Acoustic instruments only; no synthetic amplification.'
    ],
    scheduleHighlights: [
      { time: '03:00 PM', activity: 'Opening Drum Roll & Society Introductions' },
      { time: '03:30 PM', activity: 'Street Play Acts 1 to 5' },
      { time: '06:30 PM', activity: 'Jury Critiques & Trophy Presentation' }
    ]
  },
  {
    title: 'NSUT Badminton Open Singles & Doubles',
    shortDescription: 'Fast-paced indoor badminton championship across Men\'s, Women\'s, and Mixed Doubles divisions.',
    description: 'Showcase your agility and drop-shot precision at the NSUT Indoor Sports Complex. Featuring synthetic court surfaces, certified referees, Yonex shuttlecocks, and exciting live bracket tracking on the CampusConnect screen.',
    category: 'Sports',
    organizer: 'NSUT Racquet Sports Club',
    organizerContact: 'badminton@nsut.ac.in',
    venue: 'Indoor Badminton Arena, Sports Complex',
    date: getFutureDate(14),
    startTime: '09:00 AM',
    endTime: '04:00 PM',
    capacity: 64,
    bannerUrl: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(12),
    tags: ['Badminton', 'Sports', 'Tournament', 'Fitness'],
    featured: false,
    prizes: 'Yonex Carbon Rackets + Medals & Certificates',
    rules: [
      'Non-marking badminton shoes are strictly mandatory.',
      'BWF scoring system (best of 3 games, 21 points each).',
      'Players must report 20 minutes before their scheduled match.'
    ],
    scheduleHighlights: [
      { time: '09:00 AM', activity: 'Men\'s & Women\'s Singles Preliminary Pools' },
      { time: '01:00 PM', activity: 'Doubles Quarter & Semi-Finals' },
      { time: '03:15 PM', activity: 'Championship Finals' }
    ]
  },
  {
    title: 'Ideathon & Venture Seed Pitch 2026',
    shortDescription: 'Pitch your early-stage tech prototype or business model to angel investors and secure incubation funding.',
    description: 'Hosted by the NSUT Innovation and Incubation Foundation (IIF), this annual venture showcase allows aspiring student entrepreneurs to present their prototypes, unit economics, and go-to-market strategies before leading venture capitalists and angel networks.',
    category: 'Competition',
    organizer: 'NSUT IIF (Innovation & Incubation Foundation)',
    organizerContact: 'iif@nsut.ac.in',
    venue: 'IIF Conference Suite & Incubation Pods',
    date: getFutureDate(16),
    startTime: '10:00 AM',
    endTime: '04:00 PM',
    capacity: 50,
    bannerUrl: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(14),
    tags: ['Entrepreneurship', 'Startups', 'Pitch', 'Incubation', 'IIF'],
    featured: true,
    prizes: 'Up to ₹5,00,000 Seed Grant Allocation + Co-working Space',
    rules: [
      'Presentations are strictly limited to 5 minutes pitch + 3 minutes Q&A.',
      'Slide deck must be submitted 24 hours prior.',
      'At least one founder must be a current university student or recent alumnus.'
    ],
    scheduleHighlights: [
      { time: '10:00 AM', activity: 'Investor Keynote & Evaluation Rubric Briefing' },
      { time: '11:00 AM', activity: 'Pitch Batch 1: Hardware & CleanTech Solutions' },
      { time: '02:00 PM', activity: 'Pitch Batch 2: SaaS, AI & HealthTech Platforms' },
      { time: '03:45 PM', activity: 'Grant Winner Announcements' }
    ]
  },
  {
    title: 'Cloud Architecture & DevOps Masterclass with AWS',
    shortDescription: 'Practical guide to containerization with Docker, Kubernetes cluster orchestration, and CI/CD pipelines.',
    description: 'Industry certified AWS solutions architects guide students through modern cloud infrastructure patterns. Learn infrastructure as code with Terraform, container lifecycle management, microservices observability, and automated CI/CD deployments on cloud infrastructure.',
    category: 'Workshop',
    organizer: 'Developer Student Society',
    organizerContact: 'devops@nsut.ac.in',
    venue: 'APJ Block Room 301',
    date: getFutureDate(6),
    startTime: '03:00 PM',
    endTime: '07:00 PM',
    capacity: 50,
    bannerUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(5),
    tags: ['Cloud', 'DevOps', 'Docker', 'AWS', 'Kubernetes'],
    featured: false,
    prizes: 'AWS Exam Voucher Discounts + Digital Credentials',
    rules: [
      'Prerequisites: Linux command line basics.',
      'Laptop with Docker Desktop pre-installed.'
    ],
    scheduleHighlights: [
      { time: '03:00 PM', activity: 'Container Architecture & Multi-Stage Dockerfiles' },
      { time: '04:30 PM', activity: 'Deploying Scalable Services to Kubernetes' },
      { time: '06:00 PM', activity: 'Automated Blue-Green CI/CD Workflows' }
    ]
  },
  {
    title: 'ByteCode 5.0: Inter-College Competitive Programming Contest',
    shortDescription: 'Fast-paced algorithmic programming contest on code optimization, graph theory, and dynamic programming.',
    description: 'An ICPC-style individual and team competitive coding battle. Solve 8 algorithmic problems ranging from string algorithms and segment trees to complex dynamic programming within 3 hours. Real-time leaderboard with penalty time scoring.',
    category: 'Technical',
    organizer: 'Algorithmic Society NSUT',
    organizerContact: 'algo@nsut.ac.in',
    venue: 'Online & Central Lab 1',
    date: getFutureDate(10),
    startTime: '06:00 PM',
    endTime: '09:30 PM',
    capacity: 150,
    bannerUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    registrationDeadline: getFutureDate(9),
    tags: ['Competitive Programming', 'Algorithms', 'ICPC', 'DSA', 'Contest'],
    featured: false,
    prizes: '₹30,000 Cash Pool + CodeChef / LeetCode Premium Badges',
    rules: [
      'Languages supported: C++, Java, Python, Rust.',
      'Plagiarism filters will actively monitor AST similarities.',
      'Internet access restricted to standard language documentation.'
    ],
    scheduleHighlights: [
      { time: '06:00 PM', activity: 'Practice Round & System Warmup' },
      { time: '06:30 PM', activity: 'Contest Commences (8 Problems)' },
      { time: '09:30 PM', activity: 'Freeze Reveal & Editorial Walkthrough' }
    ]
  }
];
