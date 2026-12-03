document.addEventListener('DOMContentLoaded', function () {
  const MEMBER_DIRECTORY_KEY = 'fc_member_directory_v1';
  const COMMUNITY_POSTS_KEY = 'fc_community_posts_v1';

  const STARTER_MEMBERS = {
    'colony-team': {
      uid: 'colony-team',
      displayName: 'Michael Edet',
      headline: 'Founder, Principal Full-Stack Architect & Mobile Freelance Instructor',
      photoURL: '/src/assets/images/portrait_michael_edet_1796281140593.jpg',
      bio: 'Over six years guiding independent developers, designers, and writers toward high-trust remote careers. I architect scalable web products, build lean mobile-first client systems, and mentor 5,000+ Colony members worldwide.',
      careerSummary:
        'My practice bridges technical product delivery and sustainable freelance business strategy. After transitioning out of traditional agency consulting into fully location-independent client partnerships, I founded Freelancer\'s Colony to give solo practitioners enterprise-grade systems—covering proposal architecture, scoped milestone contracts, value-based pricing, and reliable front-end & cloud engineering.',
      yearsExperience: 7,
      availability: 'limited',
      publicLocation: 'Lagos / London · Remote Worldwide',
      languages: ['English', 'French (Conversational)'],
      skills: [
        'Full-Stack Web Engineering',
        'React & TypeScript',
        'Firebase & Cloud Architecture',
        'Mobile-First UI/UX',
        'Freelance Pricing Strategy',
        'Technical Mentorship',
        'Productized Services',
        'Client Acquisition Systems'
      ],
      hourlyRate: 140,
      projectRateMin: 2800,
      education: [
        'B.Sc. Computer Science & Software Engineering',
        'Certified Cloud Solutions Practitioner',
        'Author — Freelance Business Blueprint & Portfolio Power Pack'
      ],
      experience: [
        {
          id: 'exp-me-1',
          role: 'Founder & Lead Instructor',
          company: "Freelancer's Colony",
          period: '2021 — Present',
          summary:
            'Built a global educational ecosystem, curriculum suite, and multi-channel community serving 5,000+ mobile and remote freelancers.'
        },
        {
          id: 'exp-me-2',
          role: 'Principal Independent Software Consultant',
          company: 'Edet Digital Studio',
          period: '2019 — Present',
          summary:
            'Delivered end-to-end SaaS dashboards, commerce storefronts, and Firebase-backed client portals for startups across Europe and North America.'
        },
        {
          id: 'exp-me-3',
          role: 'Frontend Systems Developer',
          company: 'Horizon Interactive Labs',
          period: '2017 — 2019',
          summary:
            'Led responsive component systems and checkout performance optimization, cutting mobile page load latency by 42%.'
        }
      ],
      projects: [
        {
          id: 'proj-me-1',
          title: 'Freelance Business Operating System & Client Portal',
          category: 'SaaS Architecture',
          year: '2025',
          role: 'Lead Architect & Product Designer',
          summary:
            'Designed and shipped a complete multi-surface client onboarding, invoice estimation, and deliverable tracking suite tailored for solo consultants.',
          outcome: 'Adopted by 1,400+ independent practitioners with a 94% completion rate on client onboarding flows.',
          coverUrl: '/src/assets/images/portfolio_case_study_web_1796281142276.jpg',
          liveUrl: '../html/digital-product-store.html'
        },
        {
          id: 'proj-me-2',
          title: 'Colony Interactive Education & Resource Hub',
          category: 'EdTech Platform',
          year: '2024',
          role: 'Creator & Curriculum Lead',
          summary:
            'Structured modular coding workshops, interactive freelance rate calculators, and downloadable legal/contract templates.',
          outcome: 'Expanded active learner participation across 35+ countries and streamlined course discovery.',
          coverUrl: '/image/20250705_210026.png',
          liveUrl: '../html/education-hubb.html'
        }
      ],
      socialLinks: {
        website: 'https://freelancerscolony.com',
        linkedin: 'https://linkedin.com',
        github: 'https://github.com',
        twitter: 'https://twitter.com',
        behance: ''
      }
    },
    'sarah-j': {
      uid: 'sarah-j',
      displayName: 'Sarah J.',
      headline: 'Senior Product & Brand Designer · Conversion UI Specialist',
      photoURL: '/src/assets/images/portrait_sarah_johnson_1796281142327.jpg',
      bio: 'Graphic and product designer helping boutique B2B founders double qualified leads with timeless visual identity, responsive design systems, and crisp onboarding flows.',
      careerSummary:
        'Over five years crafting high-converting digital storefronts, editorial typography systems, and design tokens for remote-first technology companies. I work in focused two-week design sprints that take early ideas from rough wireframes to developer-ready Figma component libraries.',
      yearsExperience: 5,
      availability: 'available',
      publicLocation: 'Toronto, Canada · EST / UTC-5',
      languages: ['English', 'Spanish'],
      skills: [
        'UI/UX Product Design',
        'Design Systems',
        'Brand Identity',
        'Figma Component Architecture',
        'Conversion Copy Pairing',
        'Editorial Typography'
      ],
      hourlyRate: 95,
      projectRateMin: 1850,
      education: [
        'B.Des. Communication & Visual Systems — OCAD University',
        'Colony Certified Freelance Business Strategist'
      ],
      experience: [
        {
          id: 'exp-sj-1',
          role: 'Independent Product & Brand Designer',
          company: 'Studio SJ Design',
          period: '2022 — Present',
          summary: 'Partnered with 30+ SaaS and creator-economy clients to overhaul landing pages, mobile apps, and brand guidelines.'
        },
        {
          id: 'exp-sj-2',
          role: 'Visual UI Designer',
          company: 'Northlight Creative Agency',
          period: '2020 — 2022',
          summary: 'Built responsive web interfaces and art-directed editorial campaigns for consumer fintech brands.'
        }
      ],
      projects: [
        {
          id: 'proj-sj-1',
          title: 'Vellum Treasury Design System & Web Rebrand',
          category: 'Brand & UI/UX',
          year: '2025',
          role: 'Lead Product Designer',
          summary:
            'Reimagined the core visual identity and marketing conversion funnel with classical typography and a modular 48-component UI kit.',
          outcome: 'Lifted demo booking conversion from 2.1% to 4.8% within 60 days of rollout.',
          coverUrl: '/src/assets/images/portfolio_case_study_web_1796281142276.jpg',
          liveUrl: ''
        }
      ],
      socialLinks: {
        website: '',
        linkedin: 'https://linkedin.com',
        github: '',
        twitter: '',
        behance: 'https://behance.net'
      }
    },
    'michael-t': {
      uid: 'michael-t',
      displayName: 'Michael T.',
      headline: 'Full-Stack React & TypeScript Freelancer · Mobile Web Engineer',
      photoURL: '/src/assets/images/portrait_michael_tech_1796281142114.jpg',
      bio: 'Independent software developer specializing in fast-loading React web applications, e-commerce checkout pipelines, and clean API integrations.',
      careerSummary:
        'Transitioned into full-time remote consulting after completing advanced web architecture tracks inside Freelancer\'s Colony. Today I help founder-led teams ship resilient production web apps without hiring overhead, delivering readable TypeScript codebases and automated CI deployments.',
      yearsExperience: 4,
      availability: 'available',
      publicLocation: 'Austin, TX · CST / Remote',
      languages: ['English'],
      skills: [
        'React & Next.js',
        'TypeScript',
        'Node.js & Express',
        'PostgreSQL & Firestore',
        'Stripe Checkout Integration',
        'Core Web Vitals Optimization'
      ],
      hourlyRate: 110,
      projectRateMin: 2200,
      education: [
        'B.S. Information Systems',
        'Advanced React for Freelancers — Freelancer\'s Colony'
      ],
      experience: [
        {
          id: 'exp-mt-1',
          role: 'Freelance Web Application Engineer',
          company: 'MT Codeworks',
          period: '2022 — Present',
          summary: 'Architected 18 production web apps, custom Stripe billing portals, and internal operations dashboards.'
        },
        {
          id: 'exp-mt-2',
          role: 'Junior Frontend Engineer',
          company: 'Clearwater Software',
          period: '2021 — 2022',
          summary: 'Implemented accessible React views and automated regression test suites.'
        }
      ],
      projects: [
        {
          id: 'proj-mt-1',
          title: 'PulseCommerce Real-Time Inventory & Checkout Dashboard',
          category: 'Full-Stack App',
          year: '2025',
          role: 'Sole Full-Stack Contractor',
          summary:
            'Built an executive inventory and order fulfillment console with sub-second search and instant CSV/PDF manifest exports.',
          outcome: 'Saved client operations team 14 hours weekly across 3 distribution hubs.',
          coverUrl: '/src/assets/images/portfolio_case_study_web_1796281142276.jpg',
          liveUrl: ''
        }
      ],
      socialLinks: {
        website: '',
        linkedin: 'https://linkedin.com',
        github: 'https://github.com',
        twitter: '',
        behance: ''
      }
    },
    'amina-k': {
      uid: 'amina-k',
      displayName: 'Amina K.',
      headline: 'Content Strategist, B2B Editorial Copywriter & Podcast Producer',
      photoURL: '/src/assets/images/portrait_amina_khalid_1796281141208.jpg',
      bio: 'Helping technology startups, educators, and independent creators turn deep domain expertise into authoritative articles, email sequences, and audio storytelling.',
      careerSummary:
        'With a background in editorial journalism and SaaS lifecycle marketing, I help independent founders articulate complex ideas clearly. My retainer packages pair flagship thought-leadership essays with podcast audio production and LinkedIn distribution.',
      yearsExperience: 6,
      availability: 'limited',
      publicLocation: 'Nairobi / Dubai · GMT+3',
      languages: ['English', 'Arabic', 'Swahili'],
      skills: [
        'B2B Editorial Strategy',
        'Long-Form Case Studies',
        'Conversion Copywriting',
        'Podcast Scripting & Audio',
        'Newsletter Growth',
        'SEO Research'
      ],
      hourlyRate: 85,
      projectRateMin: 1500,
      education: [
        'M.A. Digital Media & Communications',
        "Content Creator's Toolkit Certified Practitioner"
      ],
      experience: [
        {
          id: 'exp-ak-1',
          role: 'Principal Content Strategist & Copywriter',
          company: 'Kariuki Editorial Partners',
          period: '2021 — Present',
          summary: 'Produced flagship annual reports, technical whitepapers, and founder newsletters generating over 2M organic impressions.'
        },
        {
          id: 'exp-ak-2',
          role: 'Senior Managing Editor',
          company: 'Nomad Remote Journal',
          period: '2019 — 2021',
          summary: 'Managed a roster of 12 contributing writers covering remote work, fintech, and creator economics.'
        }
      ],
      projects: [
        {
          id: 'proj-ak-1',
          title: 'Global Remote Talent Annual Benchmark Report',
          category: 'Editorial & Research',
          year: '2025',
          role: 'Lead Writer & Content Producer',
          summary:
            'Researched, interviewed 40 freelance leaders, and authored a 36-page benchmark report with accompanying podcast episodes.',
          outcome: 'Generated 3,200+ qualified B2B downloads and 19 enterprise press pickups.',
          coverUrl: '/src/assets/images/portfolio_case_study_web_1796281142276.jpg',
          liveUrl: ''
        }
      ],
      socialLinks: {
        website: '',
        linkedin: 'https://linkedin.com',
        github: '',
        twitter: 'https://twitter.com',
        behance: ''
      }
    },
    'david-o': {
      uid: 'david-o',
      displayName: 'David O.',
      headline: 'Digital Marketing Consultant & Funnel Automation Architect',
      photoURL: '/src/assets/images/portrait_michael_tech_1796281142114.jpg',
      bio: 'Performance marketer and CRM specialist scaling inbound lead engines for service providers, coaches, and digital product storefronts.',
      careerSummary:
        'Focused on measurable return on ad spend and clean CRM attribution. I design automated email nurture workflows, analytics tracking setups, and paid acquisition funnels engineered specifically for lean solo businesses.',
      yearsExperience: 5,
      availability: 'available',
      publicLocation: 'Manchester, UK · GMT',
      languages: ['English'],
      skills: [
        'Lifecycle Email Funnels',
        'CRM Automation',
        'Google & Meta Analytics',
        'Conversion Rate Audits',
        'Lead Generation'
      ],
      hourlyRate: 90,
      projectRateMin: 1600,
      education: ['B.A. Marketing Analytics', 'Client Acquisition System Fellow'],
      experience: [
        {
          id: 'exp-do-1',
          role: 'Growth & CRM Consultant',
          company: 'Okafor Growth Studio',
          period: '2021 — Present',
          summary: 'Built automated lead scoring and onboarding funnels that lifted client proposal close rates by 34%.'
        }
      ],
      projects: [
        {
          id: 'proj-do-1',
          title: 'Automated Freelance Lead Nurture Architecture',
          category: 'Growth Systems',
          year: '2024',
          role: 'Growth Strategist',
          summary: 'Created a 7-step personalized inquiry funnel connected to live calendar qualification.',
          outcome: 'Cut manual lead follow-up time by 70% while maintaining 38% discovery call booking.',
          coverUrl: '/src/assets/images/portfolio_case_study_web_1796281142276.jpg',
          liveUrl: ''
        }
      ],
      socialLinks: {
        website: '',
        linkedin: 'https://linkedin.com',
        github: '',
        twitter: '',
        behance: ''
      }
    }
  };

  // Alias slugs to canonical starter members so every testimonial/mention opens a rich dossier
  const ALIAS_MAP = {
    'michael-edet': 'colony-team',
    'michael edet': 'colony-team',
    'marcus-t': 'michael-t',
    'marcus t.': 'michael-t',
    'lisa-m': 'amina-k',
    'lisa m.': 'amina-k',
    'priya-k': 'amina-k',
    'priya k.': 'amina-k',
    'sarah-johnson': 'sarah-j',
    'sarah j.': 'sarah-j',
    'michael-t.': 'michael-t',
    'michael t.': 'michael-t',
    'amina-k.': 'amina-k',
    'amina k.': 'amina-k',
    'david-o.': 'david-o',
    'david o.': 'david-o'
  };

  function safeUrl(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    if (
      val.startsWith('https://') ||
      val.startsWith('http://') ||
      val.startsWith('/uploads/') ||
      val.startsWith('/src/assets/') ||
      val.startsWith('/image/') ||
      val.startsWith('../')
    ) {
      return val;
    }
    return '';
  }

  function safeExternalUrl(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    if (val.startsWith('https://') || val.startsWith('http://')) return val;
    if (val.startsWith('../') || val.startsWith('/')) return val;
    return '';
  }

  function getInitials(name) {
    return (
      String(name || 'FC')
        .split(/[\s@._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((s) => s[0].toUpperCase())
        .join('') || 'FC'
    );
  }

  function readDirectoryCache() {
    try {
      const parsed = JSON.parse(localStorage.getItem(MEMBER_DIRECTORY_KEY) || '{}');
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function writeDirectoryCache(profile) {
    if (!profile || !profile.uid) return;
    try {
      const cache = readDirectoryCache();
      cache[profile.uid] = profile;
      localStorage.setItem(MEMBER_DIRECTORY_KEY, JSON.stringify(cache));
    } catch {
      // ignore storage limits
    }
  }

  const params = new URLSearchParams(window.location.search);
  const rawUid = (params.get('uid') || '').trim();
  const rawName = (params.get('name') || '').trim();
  const normalizedSlug = (rawUid || rawName)
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-|-$/g, '');

  const statusSection = document.getElementById('memberStatusSection');
  const statusTitle = document.getElementById('memberStatusTitle');
  const statusCopy = document.getElementById('memberStatusCopy');
  const statusActions = document.getElementById('memberStatusActions');
  const dossierContent = document.getElementById('memberDossierContent');
  const ownerEditBtn = document.getElementById('memberOwnerEditBtn');

  let activeProfile = null;

  function showStatus(title, message, showActions) {
    if (statusSection) statusSection.hidden = false;
    if (dossierContent) dossierContent.hidden = true;
    if (statusTitle) statusTitle.textContent = title;
    if (statusCopy) statusCopy.textContent = message;
    if (statusActions) statusActions.hidden = !showActions;
  }

  function hideStatus() {
    if (statusSection) statusSection.hidden = true;
    if (dossierContent) dossierContent.hidden = false;
  }

  function resolveFallbackProfile(uidParam, nameParam) {
    const cache = readDirectoryCache();
    if (uidParam && cache[uidParam]) return cache[uidParam];

    const lowerUid = (uidParam || '').toLowerCase();
    const lowerName = (nameParam || '').toLowerCase();
    const canonical =
      ALIAS_MAP[lowerUid] ||
      ALIAS_MAP[lowerName] ||
      ALIAS_MAP[normalizedSlug] ||
      (STARTER_MEMBERS[uidParam] ? uidParam : '') ||
      (STARTER_MEMBERS[lowerUid] ? lowerUid : '') ||
      (STARTER_MEMBERS[normalizedSlug] ? normalizedSlug : '');

    if (canonical && STARTER_MEMBERS[canonical]) {
      const starter = STARTER_MEMBERS[canonical];
      if (lowerName === 'marcus t.') {
        return { ...starter, displayName: 'Marcus T.', headline: 'Full-Stack Web Freelancer & Consultant' };
      }
      if (lowerName === 'lisa m.') {
        return { ...starter, displayName: 'Lisa M.', headline: 'Digital Marketing & Content Consultant' };
      }
      if (lowerName === 'priya k.') {
        return { ...starter, displayName: 'Priya K.', headline: 'Senior Content Strategist & Technical Writer' };
      }
      return starter;
    }

    // Search cache by display name
    if (nameParam) {
      const match = Object.values(cache).find(
        (m) => m && m.displayName && m.displayName.toLowerCase() === lowerName
      );
      if (match) return match;
    }

    // Synthesize a clean profile card for community authors whose full cloud dossier hasn't been customized yet
    if (nameParam || uidParam) {
      const fallbackName = nameParam || 'Colony Member';
      return {
        uid: uidParam || normalizedSlug || 'colony-member',
        displayName: fallbackName,
        headline: "Verified Freelancer's Colony Member",
        photoURL: '',
        bio: `${fallbackName} is an active member of the Freelancer's Colony global network of independent professionals.`,
        careerSummary:
          `${fallbackName} participates in Freelancer's Colony discussions, knowledge sharing, and peer feedback sessions.`,
        yearsExperience: 0,
        availability: 'available',
        publicLocation: 'Remote Worldwide',
        languages: ['English'],
        skills: ['Independent Consulting', 'Remote Collaboration'],
        hourlyRate: 0,
        projectRateMin: 0,
        education: [],
        experience: [],
        projects: [],
        socialLinks: { website: '', linkedin: '', github: '', twitter: '', behance: '' }
      };
    }

    return STARTER_MEMBERS['colony-team'];
  }

  function formatCurrency(val) {
    const n = Number(val) || 0;
    return '$' + n.toLocaleString(undefined, { maximumFractionDigits: 0 });
  }

  function renderProfile(profile) {
    activeProfile = profile;
    hideStatus();

    const name = profile.displayName || 'Colony Member';
    document.title = `${name} — Portfolio & Dossier | Freelancer's Colony`;
    const bc = document.getElementById('memberBreadcrumbName');
    if (bc) bc.textContent = name;

    // Classical portrait
    const portraitFrame = document.getElementById('memberPortraitFrame');
    if (portraitFrame) {
      portraitFrame.innerHTML = '';
      const photo = safeUrl(profile.photoURL);
      if (photo) {
        const img = document.createElement('img');
        img.src = photo;
        img.alt = `${name} classical portrait`;
        img.className = 'member-portrait-photo';
        img.onerror = function () {
          portraitFrame.innerHTML = '';
          const crest = document.createElement('span');
          crest.className = 'member-monogram-crest';
          crest.textContent = getInitials(name);
          portraitFrame.appendChild(crest);
        };
        portraitFrame.appendChild(img);
      } else {
        const crest = document.createElement('span');
        crest.className = 'member-monogram-crest';
        crest.textContent = getInitials(name);
        portraitFrame.appendChild(crest);
      }
    }

    const availMap = {
      available: 'Open for New Commissions',
      limited: 'Limited Availability · Select Briefs',
      booked: 'Currently Booked · Join Waitlist'
    };
    const availEl = document.getElementById('memberAvailabilityText');
    if (availEl) {
      availEl.textContent = availMap[profile.availability] || availMap.available;
      availEl.className = 'member-availability-line ' + (profile.availability || 'available');
    }

    const displayEl = document.getElementById('memberDisplayName');
    if (displayEl) displayEl.textContent = name;

    const headEl = document.getElementById('memberHeadline');
    if (headEl) headEl.textContent = profile.headline || "Independent Practitioner · Freelancer's Colony";

    // Inline facts row separated by middot
    const factsEl = document.getElementById('memberInlineFacts');
    if (factsEl) {
      factsEl.innerHTML = '';
      const facts = [];
      if (profile.publicLocation) facts.push({ icon: 'fa-map-marker-alt', text: profile.publicLocation });
      if (profile.yearsExperience > 0) facts.push({ icon: 'fa-award', text: `${profile.yearsExperience}+ Years Experience` });
      if (Array.isArray(profile.languages) && profile.languages.length) {
        facts.push({ icon: 'fa-globe', text: profile.languages.join(', ') });
      }
      facts.forEach((f, idx) => {
        if (idx > 0) {
          const sep = document.createElement('span');
          sep.className = 'member-fact-sep';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '·';
          factsEl.appendChild(sep);
        }
        const span = document.createElement('span');
        span.className = 'member-fact-item';
        const icon = document.createElement('i');
        icon.className = `fas ${f.icon}`;
        icon.setAttribute('aria-hidden', 'true');
        span.appendChild(icon);
        span.appendChild(document.createTextNode(' ' + f.text));
        factsEl.appendChild(span);
      });
    }

    const bioEl = document.getElementById('memberBio');
    if (bioEl) {
      bioEl.textContent =
        profile.bio ||
        `${name} collaborates with ambitious clients worldwide through structured freelance engagements and transparent milestone delivery.`;
    }

    // Social links
    const socialBar = document.getElementById('memberSocialBar');
    if (socialBar) {
      socialBar.innerHTML = '';
      const links = profile.socialLinks || {};
      const entries = [
        { key: 'website', label: 'Website', icon: 'fas fa-globe' },
        { key: 'linkedin', label: 'LinkedIn', icon: 'fab fa-linkedin-in' },
        { key: 'github', label: 'GitHub', icon: 'fab fa-github' },
        { key: 'behance', label: 'Behance', icon: 'fab fa-behance' },
        { key: 'twitter', label: 'X / Twitter', icon: 'fab fa-twitter' }
      ];
      let added = 0;
      entries.forEach((item) => {
        const href = safeExternalUrl(links[item.key]);
        if (!href) return;
        const a = document.createElement('a');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.className = 'member-social-link';
        const i = document.createElement('i');
        i.className = item.icon;
        i.setAttribute('aria-hidden', 'true');
        a.appendChild(i);
        a.appendChild(document.createTextNode(' ' + item.label));
        socialBar.appendChild(a);
        added += 1;
      });
      socialBar.hidden = added === 0;
    }

    // 4-Column Ledger
    const hourlyRate = Number(profile.hourlyRate) || 0;
    const projectRateMin = Number(profile.projectRateMin) || (hourlyRate > 0 ? hourlyRate * 20 : 0);
    const yearsExp = Number(profile.yearsExperience) || 0;
    const projects = Array.isArray(profile.projects) ? profile.projects : [];

    document.getElementById('ledgerHourlyRate').textContent = hourlyRate > 0 ? `${formatCurrency(hourlyRate)} / hr` : 'Upon Inquiry';
    document.getElementById('ledgerProjectRate').textContent =
      projectRateMin > 0 ? `From ${formatCurrency(projectRateMin)}` : 'Custom Scope';
    document.getElementById('ledgerYearsExp').textContent = yearsExp > 0 ? `${yearsExp}+ Years` : 'Verified Member';
    document.getElementById('ledgerProjectsCount').textContent =
      projects.length > 0 ? `${projects.length} Case Stud${projects.length === 1 ? 'y' : 'ies'}` : 'On Request';

    // Career summary
    const careerEl = document.getElementById('memberCareerSummary');
    if (careerEl) {
      careerEl.innerHTML = '';
      const narrative = profile.careerSummary || profile.bio || 'Focused on high-trust client partnerships and reliable delivery.';
      narrative.split(/\n+/).forEach((para) => {
        const clean = para.trim();
        if (!clean) return;
        const p = document.createElement('p');
        p.textContent = clean;
        careerEl.appendChild(p);
      });
    }

    // Education
    const eduBlock = document.getElementById('memberEducationBlock');
    const eduList = document.getElementById('memberEducationList');
    const eduItems = Array.isArray(profile.education) ? profile.education.filter(Boolean) : [];
    if (eduBlock && eduList) {
      eduList.innerHTML = '';
      if (eduItems.length) {
        eduItems.forEach((line) => {
          const li = document.createElement('li');
          const icon = document.createElement('i');
          icon.className = 'fas fa-graduation-cap';
          icon.setAttribute('aria-hidden', 'true');
          li.appendChild(icon);
          li.appendChild(document.createTextNode(' ' + line));
          eduList.appendChild(li);
        });
        eduBlock.hidden = false;
      } else {
        eduBlock.hidden = true;
      }
    }

    // Skills Matrix
    const skillsMatrix = document.getElementById('memberSkillsMatrix');
    const skills = Array.isArray(profile.skills) ? profile.skills.filter(Boolean) : [];
    if (skillsMatrix) {
      skillsMatrix.innerHTML = '';
      if (skills.length) {
        skills.forEach((skill) => {
          const cell = document.createElement('span');
          cell.className = 'member-skill-cell';
          cell.textContent = skill;
          skillsMatrix.appendChild(cell);
        });
      } else {
        const empty = document.createElement('p');
        empty.className = 'member-muted-note';
        empty.textContent = 'Specialties available upon consultation.';
        skillsMatrix.appendChild(empty);
      }
    }

    // Key Facts Table
    const detailsTable = document.getElementById('memberDetailsTable');
    if (detailsTable) {
      detailsTable.innerHTML = '';
      const rows = [
        ['Location', profile.publicLocation || 'Remote Global'],
        ['Availability', availMap[profile.availability] || 'Open for Commissions'],
        ['Languages', (profile.languages && profile.languages.length ? profile.languages.join(', ') : 'English')],
        ['Typical Response', 'Within 24 Business Hours']
      ];
      rows.forEach(([label, val]) => {
        const row = document.createElement('div');
        row.className = 'member-detail-row';
        const dt = document.createElement('span');
        dt.textContent = label;
        const dd = document.createElement('strong');
        dd.textContent = val;
        row.appendChild(dt);
        row.appendChild(dd);
        detailsTable.appendChild(row);
      });
    }

    // Portfolio Showcase
    const portfolioGrid = document.getElementById('memberPortfolioGrid');
    if (portfolioGrid) {
      portfolioGrid.innerHTML = '';
      if (!projects.length) {
        const empty = document.createElement('div');
        empty.className = 'member-section-empty';
        empty.innerHTML =
          '<p>Private portfolio samples and redacted client case studies are available on request during discovery.</p>';
        portfolioGrid.appendChild(empty);
      } else {
        projects.forEach((proj, idx) => {
          const card = document.createElement('article');
          card.className = 'member-project-card' + (idx === 0 && projects.length > 1 ? ' featured' : '');

          const media = document.createElement('div');
          media.className = 'member-project-media';
          const cover = safeUrl(proj.coverUrl) || '/src/assets/images/portfolio_case_study_web_1796281142276.jpg';
          const img = document.createElement('img');
          img.src = cover;
          img.alt = proj.title || 'Portfolio case study preview';
          img.loading = 'lazy';
          media.appendChild(img);

          const body = document.createElement('div');
          body.className = 'member-project-body';

          const meta = document.createElement('div');
          meta.className = 'member-project-meta';
          meta.textContent = [proj.category || 'Case Study', proj.year].filter(Boolean).join(' · ');

          const h3 = document.createElement('h3');
          h3.textContent = proj.title;

          const p = document.createElement('p');
          p.textContent = proj.summary;

          body.appendChild(meta);
          body.appendChild(h3);
          body.appendChild(p);

          if (proj.outcome) {
            const outcome = document.createElement('div');
            outcome.className = 'member-project-outcome-line';
            const icon = document.createElement('i');
            icon.className = 'fas fa-chart-line';
            icon.setAttribute('aria-hidden', 'true');
            outcome.appendChild(icon);
            outcome.appendChild(document.createTextNode(' ' + proj.outcome));
            body.appendChild(outcome);
          }

          const actions = document.createElement('div');
          actions.className = 'member-project-actions';

          const inspectBtn = document.createElement('button');
          inspectBtn.type = 'button';
          inspectBtn.className = 'btn btn-small btn-outline';
          inspectBtn.textContent = 'Inspect Case Study';
          inspectBtn.addEventListener('click', () => openProjectModal(proj));
          actions.appendChild(inspectBtn);

          const liveHref = safeExternalUrl(proj.liveUrl);
          if (liveHref) {
            const liveA = document.createElement('a');
            liveA.href = liveHref;
            liveA.className = 'member-live-link';
            liveA.target = '_blank';
            liveA.rel = 'noopener noreferrer';
            liveA.textContent = 'Live Work ';
            const extIcon = document.createElement('i');
            extIcon.className = 'fas fa-arrow-up-right-from-square';
            extIcon.setAttribute('aria-hidden', 'true');
            liveA.appendChild(extIcon);
            actions.appendChild(liveA);
          }

          body.appendChild(actions);
          card.appendChild(media);
          card.appendChild(body);
          portfolioGrid.appendChild(card);
        });
      }
    }

    // Career Timeline
    const timelineList = document.getElementById('memberTimelineList');
    const expItems = Array.isArray(profile.experience) ? profile.experience : [];
    if (timelineList) {
      timelineList.innerHTML = '';
      if (!expItems.length) {
        const empty = document.createElement('div');
        empty.className = 'member-section-empty';
        empty.innerHTML = '<p>Full work history and client references are shared upon proposal request.</p>';
        timelineList.appendChild(empty);
      } else {
        expItems.forEach((item) => {
          const row = document.createElement('div');
          row.className = 'member-timeline-row';

          const periodCol = document.createElement('div');
          periodCol.className = 'timeline-period-col';
          periodCol.textContent = item.period || 'Present';

          const contentCol = document.createElement('div');
          contentCol.className = 'timeline-content-col';
          const h3 = document.createElement('h3');
          h3.textContent = item.role;
          const comp = document.createElement('div');
          comp.className = 'timeline-company';
          comp.textContent = item.company;
          contentCol.appendChild(h3);
          contentCol.appendChild(comp);
          if (item.summary) {
            const desc = document.createElement('p');
            desc.textContent = item.summary;
            contentCol.appendChild(desc);
          }

          row.appendChild(periodCol);
          row.appendChild(contentCol);
          timelineList.appendChild(row);
        });
      }
    }

    // Engagement Models & Estimator
    const engagementGrid = document.getElementById('memberEngagementGrid');
    const effectiveHourly = hourlyRate > 0 ? hourlyRate : 75;
    const effectiveProject = projectRateMin > 0 ? projectRateMin : effectiveHourly * 20;
    const retainerWeekly = Math.round(effectiveHourly * 10 * 0.92);

    if (engagementGrid) {
      engagementGrid.innerHTML = '';
      const models = [
        {
          title: 'Hourly Advisory & Execution',
          price: hourlyRate > 0 ? `${formatCurrency(hourlyRate)} / hour` : 'Custom Hourly',
          detail: 'Ideal for technical reviews, rapid design iterations, debugging sprints, or ongoing strategy.',
          note: 'Billed weekly with transparent time logs'
        },
        {
          title: 'Fixed-Scope Milestone Project',
          price: projectRateMin > 0 ? `Starting at ${formatCurrency(effectiveProject)}` : 'Quoted per Brief',
          detail: 'Defined deliverables, timeline phases, and 50% kickoff deposit for complete peace of mind.',
          note: 'Includes two formal revision cycles'
        },
        {
          title: 'Dedicated Monthly Retainer',
          price: `${formatCurrency(retainerWeekly)} / week · 10 hrs`,
          detail: 'Priority queue access for continuous product iteration, editorial calendars, or design support.',
          note: '8% retainer advantage vs. standard hourly'
        }
      ];

      models.forEach((m) => {
        const card = document.createElement('div');
        card.className = 'member-engagement-card';
        const h3 = document.createElement('h3');
        h3.textContent = m.title;
        const price = document.createElement('div');
        price.className = 'engagement-price';
        price.textContent = m.price;
        const detail = document.createElement('p');
        detail.textContent = m.detail;
        const note = document.createElement('span');
        note.className = 'engagement-note';
        note.textContent = m.note;

        card.appendChild(h3);
        card.appendChild(price);
        card.appendChild(detail);
        card.appendChild(note);
        engagementGrid.appendChild(card);
      });
    }

    const estMemberShort = document.getElementById('estMemberNameShort');
    if (estMemberShort) estMemberShort.textContent = name;
    const mEstRate = document.getElementById('mEstRate');
    if (mEstRate) {
      mEstRate.value = String(effectiveHourly);
      updateEstimator();
    }

    // Community posts
    renderMemberPosts(profile);
    syncOwnerButton();
  }

  function updateEstimator() {
    const hours = Math.max(1, Number(document.getElementById('mEstHours')?.value) || 25);
    const rate = Math.max(0, Number(document.getElementById('mEstRate')?.value) || 0);
    const depositPct = Math.min(100, Math.max(0, Number(document.getElementById('mEstDeposit')?.value) || 50));
    const total = hours * rate;
    const deposit = (total * depositPct) / 100;
    const balance = total - deposit;
    const summaryEl = document.getElementById('mEstSummary');
    if (!summaryEl) return;

    summaryEl.innerHTML = '';
    const stats = [
      ['Total Estimated Investment', formatCurrency(total)],
      [`Kickoff Deposit (${depositPct}%)`, formatCurrency(deposit)],
      ['Final Milestone Balance', formatCurrency(balance)]
    ];
    stats.forEach(([lbl, val]) => {
      const box = document.createElement('div');
      box.className = 'm-est-stat';
      const s = document.createElement('span');
      s.textContent = lbl;
      const b = document.createElement('strong');
      b.textContent = val;
      box.appendChild(s);
      box.appendChild(b);
      summaryEl.appendChild(box);
    });
  }

  document.getElementById('mEstHours')?.addEventListener('input', updateEstimator);
  document.getElementById('mEstDeposit')?.addEventListener('input', updateEstimator);

  document.getElementById('estUseInInquiryBtn')?.addEventListener('click', () => {
    const hours = Math.max(1, Number(document.getElementById('mEstHours')?.value) || 25);
    const rate = Math.max(0, Number(document.getElementById('mEstRate')?.value) || 0);
    const total = hours * rate;
    const briefInput = document.getElementById('inqBrief');
    if (briefInput) {
      briefInput.value = `Estimated Scope: ~${hours} hours (${formatCurrency(total)} USD at ${formatCurrency(rate)}/hr).\n\nProject goals & deliverables:\n`;
    }
    openHireModal();
  });

  async function renderMemberPosts(profile) {
    const grid = document.getElementById('memberPostsGrid');
    if (!grid) return;

    let posts = [];
    try {
      const localPosts = JSON.parse(localStorage.getItem(COMMUNITY_POSTS_KEY) || '[]');
      if (Array.isArray(localPosts)) posts = localPosts;
    } catch {
      posts = [];
    }

    const fb = window.FC_FIREBASE;
    const currentUser = fb && fb.getCurrentUser ? fb.getCurrentUser() : null;
    if (fb && currentUser && currentUser.emailVerified && typeof fb.listCommunityPosts === 'function') {
      try {
        const cloudPosts = await fb.listCommunityPosts();
        const byId = new Map();
        posts.forEach((p) => { if (p && p.id) byId.set(p.id, p); });
        cloudPosts.forEach((p) => { if (p && p.id) byId.set(p.id, p); });
        posts = Array.from(byId.values());
      } catch {
        // Fallback silently to cached community posts
      }
    }

    const matchName = (profile.displayName || '').toLowerCase();
    const authored = posts.filter(
      (p) =>
        p &&
        (p.authorUid === profile.uid ||
          (p.authorName && p.authorName.toLowerCase() === matchName))
    );

    grid.innerHTML = '';
    if (!authored.length) {
      const empty = document.createElement('div');
      empty.className = 'member-section-empty';
      const p = document.createElement('p');
      p.textContent = `${profile.displayName || 'This member'} has not published public community threads yet.`;
      const a = document.createElement('a');
      a.href = 'community.html';
      a.className = 'btn btn-small btn-outline';
      a.textContent = 'Visit Community Feed';
      empty.appendChild(p);
      empty.appendChild(a);
      grid.appendChild(empty);
      return;
    }

    authored.slice(0, 4).forEach((post) => {
      const card = document.createElement('article');
      card.className = 'member-post-preview';

      const cat = document.createElement('span');
      cat.className = 'member-post-cat';
      cat.textContent = String(post.category || 'discussion').toUpperCase();

      const h3 = document.createElement('h3');
      h3.textContent = post.title || 'Community Post';

      const excerpt = document.createElement('p');
      const bodyText = String(post.body || '').trim();
      excerpt.textContent = bodyText.length > 180 ? bodyText.slice(0, 180) + '...' : bodyText;

      const foot = document.createElement('div');
      foot.className = 'member-post-foot';
      const stats = document.createElement('span');
      stats.textContent = `${Number(post.likesCount) || 0} likes · ${Number(post.commentsCount) || 0} comments`;
      const link = document.createElement('a');
      link.href = `community.html?post=${encodeURIComponent(post.id)}`;
      link.textContent = 'Read Thread →';
      foot.appendChild(stats);
      foot.appendChild(link);

      card.appendChild(cat);
      card.appendChild(h3);
      card.appendChild(excerpt);
      card.appendChild(foot);
      grid.appendChild(card);
    });
  }

  // Case Study Lightbox Modal
  const projModal = document.getElementById('projectInspectModal');
  function openProjectModal(proj) {
    if (!projModal) return;
    document.getElementById('projModalMeta').textContent = [proj.category || 'Case Study', proj.year].filter(Boolean).join(' · ');
    document.getElementById('projModalTitle').textContent = proj.title || '';
    document.getElementById('projModalRole').textContent = proj.role ? `Role: ${proj.role}` : '';
    document.getElementById('projModalSummary').textContent = proj.summary || '';

    const coverWrap = document.getElementById('projModalCoverWrap');
    const coverImg = document.getElementById('projModalCoverImg');
    const safeCover = safeUrl(proj.coverUrl) || '/src/assets/images/portfolio_case_study_web_1796281142276.jpg';
    if (coverWrap && coverImg) {
      coverImg.src = safeCover;
      coverImg.alt = proj.title || 'Project preview';
      coverWrap.hidden = false;
    }

    const outBox = document.getElementById('projModalOutcomeBox');
    const outText = document.getElementById('projModalOutcome');
    if (outBox && outText) {
      if (proj.outcome) {
        outText.textContent = proj.outcome;
        outBox.hidden = false;
      } else {
        outBox.hidden = true;
      }
    }

    const liveLink = document.getElementById('projModalLiveLink');
    const safeLive = safeExternalUrl(proj.liveUrl);
    if (liveLink) {
      if (safeLive) {
        liveLink.href = safeLive;
        liveLink.hidden = false;
      } else {
        liveLink.hidden = true;
      }
    }

    projModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeProjectModal() {
    if (!projModal) return;
    projModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('projModalClose')?.addEventListener('click', closeProjectModal);
  document.getElementById('projModalBackdrop')?.addEventListener('click', closeProjectModal);

  // Hire / Proposal Modal
  const hireModal = document.getElementById('hireMemberModal');
  const hireForm = document.getElementById('hireInquiryForm');
  const hireConfirm = document.getElementById('hireConfirmationBox');

  function openHireModal() {
    if (!hireModal) return;
    const intro = document.getElementById('hireModalIntro');
    if (intro && activeProfile) {
      intro.textContent = `Send a direct project inquiry to ${activeProfile.displayName}. Standard rate: ${
        activeProfile.hourlyRate > 0 ? formatCurrency(activeProfile.hourlyRate) + '/hr' : 'Custom Scope'
      }.`;
    }
    if (hireConfirm) hireConfirm.hidden = true;
    hireModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeHireModal() {
    if (!hireModal) return;
    hireModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('openHireModalBtn')?.addEventListener('click', openHireModal);
  document.getElementById('hireModalClose')?.addEventListener('click', closeHireModal);
  document.getElementById('hireModalBackdrop')?.addEventListener('click', closeHireModal);

  hireForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const senderName = (document.getElementById('inqSenderName')?.value || '').trim();
    const senderEmail = (document.getElementById('inqSenderEmail')?.value || '').trim();
    const model = document.getElementById('inqModel')?.value || 'Fixed-Scope Project';
    const brief = (document.getElementById('inqBrief')?.value || '').trim();
    if (!senderName || !senderEmail || !brief) return;

    const targetName = activeProfile ? activeProfile.displayName : 'Colony Member';
    if (hireConfirm) {
      hireConfirm.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = `Inquiry Brief Prepared for ${targetName}`;
      const p = document.createElement('p');
      p.textContent = `Your ${model.toLowerCase()} proposal (${senderName} · ${senderEmail}) is ready. Continue to our official routing desk or copy this brief for direct follow-up.`;
      const link = document.createElement('a');
      link.href = `contact.html?subject=${encodeURIComponent(`Project Inquiry for ${targetName} (${model})`)}`;
      link.className = 'btn btn-small';
      link.textContent = 'Forward via Contact Desk';
      hireConfirm.appendChild(strong);
      hireConfirm.appendChild(p);
      hireConfirm.appendChild(link);
      hireConfirm.hidden = false;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProjectModal();
      closeHireModal();
    }
  });

  // Share / Copy Profile Link
  document.getElementById('memberCopyLinkBtn')?.addEventListener('click', () => {
    const url = window.location.href;
    const label = document.getElementById('memberCopyLinkText');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => {
          if (label) label.textContent = 'Profile Link Copied';
          setTimeout(() => {
            if (label) label.textContent = 'Copy Profile Link';
          }, 2000);
        })
        .catch(() => {});
    }
  });

  function syncOwnerButton() {
    if (!ownerEditBtn || !activeProfile) return;
    const fb = window.FC_FIREBASE;
    const u = fb && fb.getCurrentUser ? fb.getCurrentUser() : null;
    ownerEditBtn.hidden = !(u && u.uid === activeProfile.uid);
  }

  window.addEventListener('fc-auth-changed', () => {
    syncOwnerButton();
    if (activeProfile) renderMemberPosts(activeProfile);
  });

  // Load Member Dossier: Cloud publicProfiles/{uid} -> Local cache -> Starter Dossier
  async function loadMemberDossier() {
    const canonicalUid =
      rawUid ||
      ALIAS_MAP[(rawName || '').toLowerCase()] ||
      ALIAS_MAP[normalizedSlug] ||
      'colony-team';

    // Immediate non-blocking render from starter/cache if available, then upgrade from Firestore
    const immediateFallback = resolveFallbackProfile(rawUid, rawName);
    renderProfile(immediateFallback);

    const fb = window.FC_FIREBASE;
    if (fb && typeof fb.getPublicProfile === 'function' && /^[a-zA-Z0-9_\-]+$/.test(canonicalUid)) {
      try {
        const cloudProfile = await fb.getPublicProfile(canonicalUid);
        if (cloudProfile) {
          writeDirectoryCache(cloudProfile);
          renderProfile(cloudProfile);
        }
      } catch (err) {
        console.warn('Public cloud profile lookup skipped or unavailable:', err);
      }
    }
  }

  loadMemberDossier();
});
