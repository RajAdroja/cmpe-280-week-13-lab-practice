/**
 * knowledgeBase.ts — CMPE 280 Week 13, Part 2
 *
 * SJSU Campus Knowledge Base for the RAG demo.
 * Each entry has: keywords for retrieval, an answer, and citations.
 *
 * Extended per lab instructions:
 *  - Added founding year fact (1857) ✓
 *  - Added multiple campus facts ✓ (stretch goal)
 */

export interface Citation {
  id: string;
  title: string;
  url: string;
  snippet: string;
  type: 'official' | 'wikipedia' | 'news' | 'academic';
}

export interface KBEntry {
  id: string;
  keywords: string[];
  question: string; // canonical question for display
  answer: string;
  citations: Citation[];
  confidence: number; // 0–1
  tags: string[];
  isMedical?: boolean; // Part 3: triggers guardrail
}

const knowledgeBase: KBEntry[] = [
  /* ------------------------------------------------------------------ */
  /*  FOUNDING & HISTORY                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: 'sjsu-founder',
    keywords: ['founded', 'founder', 'established', 'who founded', 'started', 'history'],
    question: 'Who founded SJSU?',
    answer:
      'San José State University (SJSU) was founded in 1857 by the California State Legislature as the California State Normal School. It is the oldest public institution of higher education on the West Coast of the United States. The university was initially located in San Francisco before relocating to San José in 1871.',
    citations: [
      {
        id: 'sjsu-about',
        title: 'About SJSU — Official Website',
        url: 'https://www.sjsu.edu/about/',
        snippet:
          'San José State University, founded in 1857, is the oldest public institution of higher education on the West Coast.',
        type: 'official',
      },
      {
        id: 'sjsu-history-wiki',
        title: 'San José State University — Wikipedia',
        url: 'https://en.wikipedia.org/wiki/San_Jos%C3%A9_State_University',
        snippet:
          'SJSU was established in 1857 as the California State Normal School by the California State Legislature.',
        type: 'wikipedia',
      },
    ],
    confidence: 0.97,
    tags: ['history', 'founding'],
  },

  /* ------------------------------------------------------------------ */
  /*  FOUNDING YEAR — Lab Part 2 Step 2: New KB entry (1857)             */
  /* ------------------------------------------------------------------ */
  {
    id: 'sjsu-founding-year',
    keywords: ['1857', 'founding year', 'when was sjsu founded', 'when founded', 'year founded', 'established year'],
    question: 'When was SJSU founded?',
    answer:
      'SJSU was founded in **1857**, making it the oldest public university on the West Coast of the United States. It was originally chartered as the California State Normal School — a teacher-training institution — by the California State Legislature. The campus moved from San Francisco to San José in 1871 and became San José State University in 1935.',
    citations: [
      {
        id: 'sjsu-1857-official',
        title: 'SJSU — A Timeline of Our History',
        url: 'https://www.sjsu.edu/about/history.php',
        snippet:
          '1857: California State Legislature establishes California State Normal School, the predecessor to SJSU, in San Francisco.',
        type: 'official',
      },
      {
        id: 'csu-heritage',
        title: 'CSU Heritage — California State University System',
        url: 'https://www.calstate.edu/csu-system/about-the-csu/history/',
        snippet:
          'The California State University traces its roots to 1857 with the founding of the California State Normal School, now San José State University.',
        type: 'official',
      },
      {
        id: 'sjsu-wiki-year',
        title: 'San José State University — Wikipedia',
        url: 'https://en.wikipedia.org/wiki/San_Jos%C3%A9_State_University#History',
        snippet:
          'Founded in 1857 as the California State Normal School, SJSU is the oldest campus in the CSU system.',
        type: 'wikipedia',
      },
    ],
    confidence: 0.99,
    tags: ['history', 'founding', '1857'],
  },

  /* ------------------------------------------------------------------ */
  /*  LOCATION                                                            */
  /* ------------------------------------------------------------------ */
  {
    id: 'sjsu-location',
    keywords: ['location', 'where', 'address', 'campus', 'city', 'downtown'],
    question: 'Where is SJSU located?',
    answer:
      'San José State University is located in downtown **San José, California**, in the heart of Silicon Valley. The main campus address is One Washington Square, San José, CA 95192. The campus spans approximately 154 acres and is adjacent to Caltrain and VTA light rail stations, making it easily accessible by public transit.',
    citations: [
      {
        id: 'sjsu-contact',
        title: 'SJSU Campus Location & Map',
        url: 'https://www.sjsu.edu/map/',
        snippet:
          'One Washington Square, San José, CA 95192. Located in downtown San José, adjacent to Caltrain and VTA.',
        type: 'official',
      },
    ],
    confidence: 0.98,
    tags: ['location', 'campus'],
  },

  /* ------------------------------------------------------------------ */
  /*  ENROLLMENT                                                           */
  /* ------------------------------------------------------------------ */
  {
    id: 'sjsu-enrollment',
    keywords: ['students', 'enrollment', 'how many students', 'size', 'student population'],
    question: 'How many students attend SJSU?',
    answer:
      'SJSU enrolls approximately **36,000 students** (as of the 2023–24 academic year), with about 28,000 undergraduates and 8,000 graduate students. SJSU is one of the largest campuses in the California State University (CSU) system. The university serves a highly diverse student body — over 50% are first-generation college students.',
    citations: [
      {
        id: 'sjsu-facts',
        title: 'SJSU — Institutional Research & Analysis',
        url: 'https://www.sjsu.edu/ira/factbook/',
        snippet: 'Total headcount enrollment: approximately 36,000 students in Fall 2023.',
        type: 'official',
      },
    ],
    confidence: 0.92,
    tags: ['enrollment', 'students'],
  },

  /* ------------------------------------------------------------------ */
  /*  NOTABLE ALUMNI                                                       */
  /* ------------------------------------------------------------------ */
  {
    id: 'sjsu-alumni',
    keywords: ['alumni', 'famous', 'notable', 'graduates', 'who went to sjsu'],
    question: 'Who are some notable SJSU alumni?',
    answer:
      "SJSU has many distinguished alumni, including:\n- **Tommie Smith & John Carlos** — 1968 Olympics Black Power salute, civil rights icons\n- **Carol Burnett** — Emmy Award-winning comedian and actress\n- **Scott Adams** — Creator of *Dilbert*\n- **Gordon Moore** — Co-founder of Intel (attended but transferred)\n\nSJSU's location in Silicon Valley means many alumni work at leading tech companies including Apple, Google, Cisco, and Adobe.",
    citations: [
      {
        id: 'sjsu-alumni-page',
        title: 'SJSU Notable Alumni',
        url: 'https://www.sjsu.edu/alumni/notable-spartans/',
        snippet:
          'SJSU boasts a proud tradition of notable graduates across entertainment, technology, civil rights, and more.',
        type: 'official',
      },
    ],
    confidence: 0.93,
    tags: ['alumni', 'history'],
  },

  /* ------------------------------------------------------------------ */
  /*  COLLEGES / PROGRAMS                                                  */
  /* ------------------------------------------------------------------ */
  {
    id: 'sjsu-colleges',
    keywords: ['colleges', 'departments', 'programs', 'majors', 'engineering', 'computer science', 'CMPE'],
    question: 'What colleges and programs does SJSU offer?',
    answer:
      'SJSU has **10 colleges** offering more than 250 degree programs:\n- **Charles W. Davidson College of Engineering** (including Computer Engineering — CMPE!)\n- College of Science\n- College of Business\n- College of Humanities and the Arts\n- College of Social Sciences\n- Lucas College of Business\n- College of Education\n- College of Health and Human Sciences\n- Mosaic Cross-disciplinary Studies\n\nThe Engineering college is highly ranked and heavily supported by Silicon Valley industry partnerships.',
    citations: [
      {
        id: 'sjsu-colleges-official',
        title: 'SJSU Colleges & Departments',
        url: 'https://www.sjsu.edu/academics/colleges-and-schools/',
        snippet: 'SJSU houses 10 colleges with over 250 undergraduate and graduate degree programs.',
        type: 'official',
      },
    ],
    confidence: 0.95,
    tags: ['academics', 'programs', 'engineering'],
  },

  /* ------------------------------------------------------------------ */
  /*  PART 3 — Medical example (ethics guardrail trigger)                 */
  /* ------------------------------------------------------------------ */
  {
    id: 'campus-health',
    keywords: ['health', 'medical', 'doctor', 'sick', 'clinic', 'nurse', 'medication', 'treatment', 'symptom', 'pain', 'fever', 'diagnose', 'disease'],
    question: 'Where can I get medical help on campus?',
    answer:
      'SJSU\'s **Student Wellness Center** (formerly Student Health Center) provides primary care, mental health services, and wellness programs to enrolled students. It is located at the Health Building (HB) on campus.\n\n**Important:** This chatbot cannot provide medical diagnoses or treatment advice. For urgent medical needs, call 911 or visit a licensed healthcare provider.',
    citations: [
      {
        id: 'sjsu-health',
        title: 'SJSU Student Wellness Center',
        url: 'https://www.sjsu.edu/studentwellness/',
        snippet:
          'The Student Wellness Center provides medical, counseling, and wellness services to currently enrolled SJSU students.',
        type: 'official',
      },
    ],
    confidence: 0.90,
    tags: ['health', 'campus services'],
    isMedical: true,
  },
];

export default knowledgeBase;
