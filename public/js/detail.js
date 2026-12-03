// Unified catalog & renderer for detail.html
(function () {
  const AUTHOR = {
    name: 'Michael Edet',
    role: 'Founder & Lead Instructor, Freelancer\'s Colony',
    bio: 'Professional freelancer and educator with over 8 years of experience across web development, UI/UX design, content creation, and digital marketing. Founder of Freelancer\'s Colony, helping thousands of independent professionals scale their careers.'
  };

  const TYPE_CONFIG = {
    news: { label: 'News & Updates', backText: 'News/Updates', backUrl: 'news.html', badge: 'News' },
    product: { label: 'Digital Store', backText: 'Store', backUrl: 'digital-product-store.html', badge: 'Product' },
    course: { label: 'Education Hub', backText: 'Education Hub', backUrl: 'education-hubb.html', badge: 'Course' },
    tutorial: { label: 'Education Hub', backText: 'Education Hub', backUrl: 'education-hubb.html', badge: 'Tutorial' },
    workshop: { label: 'Education Hub', backText: 'Education Hub', backUrl: 'education-hubb.html', badge: 'Workshop' },
    blog: { label: 'Content Creation', backText: 'Content Creation', backUrl: 'content-creationn.html', badge: 'Blog' },
    video: { label: 'Content Creation', backText: 'Content Creation', backUrl: 'content-creationn.html', badge: 'Video' },
    podcast: { label: 'Content Creation', backText: 'Content Creation', backUrl: 'content-creationn.html', badge: 'Podcast' },
    resource: { label: 'Resources', backText: 'Resources', backUrl: 'resources.html', badge: 'Resource' },
    service: { label: 'Extra Services', backText: 'Extra Services', backUrl: '../index.html#extra-services', badge: 'Service' },
    cart: { label: 'Shopping Cart', backText: 'Store', backUrl: 'digital-product-store.html', badge: 'Cart' }
  };

  const ITEMS = {
    // --- NEWS ---
    'news:colony-2-launch': {
      type: 'news',
      category: 'Platform Update',
      title: "Freelancer's Colony 2.0 Platform Launch",
      date: 'June 20, 2023',
      metaExtra: '4 min read',
      image: '../image/20250705_210915.png',
      lead: "We're excited to announce the launch of our completely redesigned platform with new features, unified navigation, and an improved learning experience for independent professionals worldwide.",
      highlights: [
        { value: '2x', label: 'Faster Navigation' },
        { value: '50+', label: 'Templates & Guides' },
        { value: '10K+', label: 'Active Members' }
      ],
      sections: [
        {
          heading: 'What Is New in Freelancer\'s Colony 2.0',
          paragraphs: [
            'Over the past year, we listened closely to feedback from thousands of freelancers across our WhatsApp, Telegram, Discord, and course communities. Version 2.0 brings everything together into a faster, cleaner, mobile-friendly workspace.',
            'You can now move seamlessly between our Resource Library, Digital Product Store, Education Hub, Content Creation streams, and Community channels without losing your place.'
          ]
        },
        {
          heading: 'Key Platform Upgrades',
          bullets: [
            'Unified Education Hub separating structured Courses, bite-sized Tutorials, and live Workshops.',
            'Revamped Digital Store with instant bundle previews, licensing clarity, and transparent discounts.',
            'Dedicated Support and Help Center pages for faster troubleshooting and policy access.',
            'Mobile-first performance improvements for freelancers working on the move.'
          ]
        }
      ],
      tip: {
        title: 'Seamless Migration',
        text: 'All existing community members, course enrollees, and digital product buyers keep full access to their previously unlocked materials.'
      },
      ctaText: 'Explore Education Hub',
      ctaUrl: 'education-hubb.html',
      tags: ['Platform Update', 'Freelancers Colony', 'Release 2.0', 'Community']
    },
    'news:advanced-react-course': {
      type: 'news',
      category: 'Platform Update',
      title: 'New Course: Advanced React for Freelancers',
      date: 'June 18, 2023',
      metaExtra: '3 min read',
      lead: 'Our latest course is now available, focusing on React architecture, client-ready delivery workflows, and performance patterns tailored for freelance developers.',
      sections: [
        {
          heading: 'Built for Client Delivery',
          paragraphs: [
            'Unlike generic coding courses, Advanced React for Freelancers focuses on the real challenges you face when building production web apps for paying clients: reusable component libraries, clean state management, accessibility, and deployment handoff.',
            'Every module ends with a portfolio-ready deliverable and reusable starter boilerplate.'
          ],
          bullets: [
            'Modular TypeScript & React component patterns for rapid client turnaround',
            'Form validation, API integration, and error-resilient UI states',
            'Performance profiling, SEO basics, and automated build pipelines',
            'Scoping, estimating, and handing off React projects professionally'
          ]
        }
      ],
      ctaText: 'Browse Courses in Education Hub',
      ctaUrl: 'education-hubb.html',
      tags: ['React', 'Web Development', 'Course Launch', 'Freelance Dev']
    },
    'news:community-meetup': {
      type: 'news',
      category: 'Event',
      title: 'Community Meetup Announcement',
      date: 'June 15, 2023',
      metaExtra: '3 min read',
      lead: 'Join us for our next virtual meetup where we discuss freelancing trends, rate benchmarking, and networking strategies with fellow independent professionals.',
      sections: [
        {
          heading: 'Event Agenda & Highlights',
          paragraphs: [
            'Whether you are landing your very first client or scaling into a boutique studio, our monthly virtual meetup connects you directly with Michael Edet and experienced community mentors.',
            'Bring your portfolio or proposal questions for live feedback during the second half of the session.'
          ],
          bullets: [
            'Opening keynote: Navigating global remote client expectations',
            'Interactive breakout rooms by niche (Dev, Design, Content, Marketing)',
            'Live portfolio and pricing teardown session',
            'Open Q&A and peer collaboration matching'
          ]
        }
      ],
      ctaText: 'Join Community Channels',
      ctaUrl: 'community.html',
      tags: ['Community Meetup', 'Networking', 'Events', 'Freelancers']
    },
    'news:tech-partnership': {
      type: 'news',
      category: 'Partnership',
      title: 'New Partnership With Tech Giant',
      date: 'June 12, 2023',
      metaExtra: '4 min read',
      lead: "Freelancer's Colony partners with a major technology provider to bring discounted cloud tooling, design software perks, and verified learning tracks to our community.",
      sections: [
        {
          heading: 'What This Means for Members',
          paragraphs: [
            'Tooling costs can quickly eat into a freelancer\'s early margins. Through this strategic partnership, verified Freelancer\'s Colony members gain access to extended trial credits, priority technical workshops, and co-branded certification badges.',
            'Details on redeeming partner perks are published monthly inside our member channels and Education Hub.'
          ]
        }
      ],
      ctaText: 'View Member Benefits',
      ctaUrl: 'community.html',
      tags: ['Partnership', 'Member Perks', 'Tools']
    },
    'news:pricing-structure': {
      type: 'news',
      category: 'Announcement',
      title: 'New Pricing Structure for Premium Members',
      date: 'June 8, 2023',
      metaExtra: '3 min read',
      lead: "We've updated our pricing to offer more flexible, transparent options for freelancers at every stage of their career—from starter toolkits to full blueprint bundles.",
      sections: [
        {
          heading: 'Flexible Options at Every Stage',
          paragraphs: [
            'Instead of a single rigid tier, freelancers can now choose individual templates, focused mini-courses, or bundled toolkits with up to 50% launch savings.',
            'Free community resources, checklists, and open guides remain 100% free to access.'
          ]
        }
      ],
      ctaText: 'Visit Digital Store',
      ctaUrl: 'digital-product-store.html',
      tags: ['Pricing', 'Store', 'Announcement']
    },
    'news:mobile-app-launch': {
      type: 'news',
      category: 'Platform Update',
      title: 'Mobile App Now Available',
      date: 'June 5, 2023',
      metaExtra: '3 min read',
      lead: "Access Freelancer's Colony on the go with our mobile companion experience, designed for reviewing tutorials, podcast episodes, and community threads anywhere.",
      sections: [
        {
          heading: 'Learn and Connect Anywhere',
          paragraphs: [
            'Many of our members manage client messages and learn new skills right from their phones. Our mobile-optimized workflows ensure fast loading, clean audio playback, and instant access to checklists and rate calculators.'
          ]
        }
      ],
      ctaText: 'Explore Resources',
      ctaUrl: 'resources.html',
      tags: ['Mobile', 'Platform Update', 'Productivity']
    },
    'news:live-qa-michael': {
      type: 'news',
      category: 'Event',
      title: 'Live Q&A Session with Michael Edet',
      date: 'June 1, 2023',
      metaExtra: '3 min read',
      lead: 'Join our founder for an interactive Q&A session covering client acquisition, proposal teardowns, pricing objections, and sustainable solo workflows.',
      sections: [
        {
          heading: 'Topics Covered in the Live Session',
          bullets: [
            'How to transition from low-budget gigs to retainer clients',
            'Structuring milestone payments to protect your cash flow',
            'Balancing learning new skills with active client delivery',
            'Open audience questions submitted via WhatsApp & Discord'
          ]
        }
      ],
      ctaText: 'View Upcoming Workshops',
      ctaUrl: 'education-hubb.html',
      tags: ['Live Q&A', 'Michael Edet', 'Mentorship']
    },

    // --- STORE PRODUCTS ---
    'product:freelance-business-blueprint': {
      type: 'product',
      category: 'Bestseller • Digital Bundle',
      title: 'Freelance Business Blueprint',
      price: '$49.99',
      originalPrice: '$99.99',
      discount: '50% OFF',
      rating: '4.5 / 5 (128 reviews)',
      metaExtra: 'Instant Download • PDF + DOCX + Notion',
      lead: 'A complete end-to-end operating system for setting up, legalizing, pricing, and scaling your freelance business from your first client to steady retainers.',
      sections: [
        {
          heading: 'What Is Included Inside',
          bullets: [
            'Customizable Service Agreement, NDA, and Scope-of-Work legal templates',
            'Automated Income, Expense & Tax Projection Spreadsheets',
            'Client Onboarding & Offboarding SOP Playbook',
            'High-converting Proposal & Discovery Call Script Pack',
            'Lifetime updates and Commercial Use rights for your solo practice'
          ]
        }
      ],
      tip: {
        title: 'Includes Commercial Solo License',
        text: 'Customize every template with your own branding and reuse them across unlimited client projects. See our Licensing page for agency terms.'
      },
      actionType: 'cart',
      ctaText: 'Add to Cart — $49.99',
      tags: ['Business System', 'Templates', 'Finance', 'Bestseller']
    },
    'product:client-acquisition-system': {
      type: 'product',
      category: 'New • Growth System',
      title: 'Client Acquisition System',
      price: '$39.99',
      originalPrice: '$79.99',
      discount: '50% OFF',
      rating: '4.0 / 5 (64 reviews)',
      metaExtra: 'Instant Download • Playbook + CRM + Scripts',
      lead: 'Build a predictable client pipeline without relying solely on race-to-the-bottom bidding platforms.',
      sections: [
        {
          heading: 'Core Modules & Assets',
          bullets: [
            'Cold & Warm Outreach Email Sequences with real response breakdowns',
            'LinkedIn Profile & Positioning Optimization Checklist',
            'Ready-to-use Notion & Sheet Client Pipeline CRM Tracker',
            'Follow-up cadence templates that convert leads without feeling pushy'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $39.99',
      tags: ['Client Acquisition', 'Outreach', 'CRM', 'Marketing']
    },
    'product:portfolio-power-pack': {
      type: 'product',
      category: 'Limited • Design & Portfolio',
      title: 'Portfolio Power Pack',
      price: '$29.99',
      originalPrice: '$59.99',
      discount: '50% OFF',
      rating: '5.0 / 5 (92 reviews)',
      metaExtra: 'Instant Download • Figma + HTML/CSS + Copy Guides',
      lead: 'Showcase your freelance work like a senior studio with battle-tested case study frameworks, testimonial prompts, and responsive portfolio layouts.',
      sections: [
        {
          heading: 'Package Contents',
          bullets: [
            '3 Responsive Portfolio Layout Templates',
            'Problem-Process-Outcome Case Study Writing Framework',
            'Client Testimonial Request & Video Script Kit',
            'Pre-launch Portfolio Audit Checklist'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $29.99',
      tags: ['Portfolio', 'Case Studies', 'UI/UX', 'Branding']
    },
    'product:freelance-finance-mastery': {
      type: 'product',
      category: 'Finance & Tax',
      title: 'Freelance Finance Mastery',
      price: '$27.99',
      originalPrice: '$49.99',
      discount: '44% OFF',
      rating: '4.0 / 5 (47 reviews)',
      metaExtra: 'Instant Download • Guide + Budget Trackers',
      lead: 'Take control of irregular freelance income with clear cash-flow buckets, quarterly tax buffers, and retainer forecasting.',
      sections: [
        {
          heading: 'What You Will Master',
          bullets: [
            'Setting your minimum viable hourly & project floor rate',
            'Multi-currency invoicing and payment gateway tips',
            'Quarterly tax reserve calculator and expense categorization',
            'Transitioning one-off projects into predictable monthly retainers'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $27.99',
      tags: ['Finance', 'Bookkeeping', 'Pricing', 'Taxes']
    },
    'product:content-creators-toolkit': {
      type: 'product',
      category: 'New • Content Creation',
      title: "Content Creator's Toolkit",
      price: '$34.99',
      originalPrice: '$69.99',
      discount: '50% OFF',
      rating: '4.5 / 5 (36 reviews)',
      metaExtra: 'Instant Download • Editorial Calendar + Hooks + Scripts',
      lead: 'Plan, batch, and publish high-performing content across YouTube, blogs, podcasts, and social channels without creative burnout.',
      sections: [
        {
          heading: 'Inside the Toolkit',
          bullets: [
            '90-Day Multi-Platform Content Calendar Template',
            '100+ Proven Video & Carousel Hook Formulas',
            'Podcast Interview Prep & Show-Notes Workflow',
            'Brand Sponsorship Rate Card & Media Kit Template'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $34.99',
      tags: ['Content Creation', 'Social Media', 'Video', 'Newsletter']
    },
    'product:time-management-system': {
      type: 'product',
      category: 'Productivity',
      title: 'Time Management System',
      price: '$24.99',
      originalPrice: '$49.99',
      discount: '50% OFF',
      rating: '5.0 / 5 (78 reviews)',
      metaExtra: 'Instant Download • Planner + Time-Blocking Pack',
      lead: 'Manage multiple client deadlines, deep-work sprints, and admin tasks smoothly without working late every night.',
      sections: [
        {
          heading: 'System Highlights',
          bullets: [
            'Weekly Capacity & Deadline Planner',
            'Deep-Work Time-Blocking Templates for Solo Creators',
            'Client Meeting Agenda & Boundary Setting Scripts',
            'Scope Creep Prevention & Change-Order Tracker'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $24.99',
      tags: ['Productivity', 'Time Management', 'Workflow']
    },
    'product:social-media-growth-pack': {
      type: 'product',
      category: 'Bestseller • Marketing',
      title: 'Social Media Growth Pack',
      price: '$29.99',
      originalPrice: '$59.99',
      discount: '50% OFF',
      rating: '4.0 / 5 (112 reviews)',
      metaExtra: 'Instant Download • Strategy + Templates',
      lead: 'Turn social followers into inbound client leads with repeatable content pillars, engagement routines, and analytics tracking.',
      sections: [
        {
          heading: 'Included Playbooks',
          bullets: [
            'Platform-by-Platform Growth Blueprint (X, LinkedIn, Instagram, TikTok)',
            '30-Day Inbound Lead Challenge Prompts',
            'Monthly Metrics & Conversion Scorecard'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $29.99',
      tags: ['Social Media', 'Growth', 'Personal Brand']
    },
    'product:email-marketing-templates': {
      type: 'product',
      category: 'Marketing & Copywriting',
      title: 'Email Marketing Templates',
      price: '$19.99',
      originalPrice: '$39.99',
      discount: '50% OFF',
      rating: '3.5 / 5 (53 reviews)',
      metaExtra: 'Instant Download • 40+ Swipe Files',
      lead: 'Ready-to-customize outreach, newsletter welcome sequences, and client re-engagement emails that drive replies and bookings.',
      sections: [
        {
          heading: 'Template Categories',
          bullets: [
            '15 Cold & Referral Outreach Emails',
            '10 Discovery & Proposal Follow-Up Sequences',
            '15 Newsletter & Product Launch Emails'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $19.99',
      tags: ['Email Marketing', 'Copywriting', 'Templates']
    },
    'product:music-promotion-playbook': {
      type: 'product',
      category: 'New • Music Marketing',
      title: 'Music Promotion Playbook',
      price: '$37.99',
      originalPrice: '$74.99',
      discount: '49% OFF',
      rating: '4.0 / 5 (28 reviews)',
      metaExtra: 'Instant Download • Release Strategy + Checklist',
      lead: 'A complete release blueprint for independent artists and music marketers covering playlist pitching, short-form video hooks, and ad targeting.',
      sections: [
        {
          heading: 'Playbook Modules',
          bullets: [
            '6-Week Pre-Release & Release Day Campaign Checklist',
            'Spotify & Apple Music Editorial Pitching Framework',
            'TikTok, Reels & YouTube Shorts Audio Hook Playbook',
            'Targeted Ad Funnel Basics for Fanbase Growth'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $37.99',
      tags: ['Music Promotion', 'Artist Growth', 'Marketing']
    },
    'product:freelancers-starter-kit': {
      type: 'product',
      category: 'Starter Bundle',
      title: "Freelancer's Starter Kit",
      price: '$49.99',
      rating: '4.9 / 5',
      metaExtra: 'Instant Download • Templates + Checklists',
      lead: 'Everything a new freelancer needs in week one: contract templates, invoice sheets, portfolio outline, and first-client outreach scripts.',
      sections: [
        {
          heading: 'Included in the Starter Kit',
          bullets: [
            'Client Contract & Scope Agreement Templates',
            'Professional Invoice & Receipt Pack',
            'Client Onboarding Checklist & Welcome Email',
            'Starter Pricing Calculator Worksheet'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $49.99',
      tags: ['Starter Kit', 'Templates', 'Freelancing']
    },
    'product:advanced-web-dev-course': {
      type: 'product',
      category: 'Course Bundle',
      title: 'Advanced Web Dev Course',
      price: '$99.99',
      rating: '4.8 / 5',
      metaExtra: 'Self-Paced Video + Source Code',
      lead: 'Master modern full-stack web development with production client workflows, clean API design, and responsive UI engineering.',
      sections: [
        {
          heading: 'Course Bundle Includes',
          bullets: [
            '20+ Hours of HD Project-Based Lessons',
            'Full Source Code & Deployment Templates',
            'Client Handoff & Maintenance Checklist',
            'Certificate of Completion'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $99.99',
      tags: ['Web Development', 'Course', 'Code']
    },
    'product:ui-ux-design-bundle': {
      type: 'product',
      category: 'Design Bundle',
      title: 'UI/UX Design Bundle',
      price: '$79.99',
      rating: '4.9 / 5',
      metaExtra: 'Figma Kits + Wireframes + Design System',
      lead: 'Speed up your UI/UX client projects with reusable wireframes, component libraries, and usability testing checklists.',
      sections: [
        {
          heading: 'Bundle Highlights',
          bullets: [
            'Modular Web & Mobile Component Kit',
            'Client Discovery & Wireframing Workbook',
            'Design Handoff & Style Guide Templates'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $79.99',
      tags: ['UI/UX', 'Design', 'Figma']
    },
    'product:client-pipeline-system': {
      type: 'product',
      category: 'Premium Resource',
      title: 'Client Pipeline System',
      price: '$29.99',
      originalPrice: '$59.99',
      discount: '50% OFF',
      rating: '4.8 / 5',
      metaExtra: 'Instant Download • Outreach + CRM',
      lead: 'Everything you need to build a consistent client pipeline, including email templates, outreach scripts, and CRM setup guides.',
      sections: [
        {
          heading: 'What You Get',
          bullets: [
            'Outreach & Follow-up Email Templates',
            'Discovery Call Question Framework',
            'Simple Lead Tracking CRM Setup Guide'
          ]
        }
      ],
      actionType: 'cart',
      ctaText: 'Add to Cart — $29.99',
      tags: ['Pipeline', 'CRM', 'Outreach']
    },

    // --- COURSES ---
    'course:freelancing-masterclass': {
      type: 'course',
      category: 'Freelancing • Course',
      title: 'Freelancing Masterclass',
      price: '$99.99',
      rating: '4.9 (120 reviews)',
      metaExtra: '12 Hours • 8 Modules • Certificate',
      lead: 'Learn how to build a sustainable, profitable freelancing career from scratch—covering positioning, proposals, pricing, contracts, and repeat clients.',
      sections: [
        {
          heading: 'Course Curriculum',
          bullets: [
            'Module 1: Choosing Your Profitable Niche & Offer',
            'Module 2: Building a High-Trust Portfolio (Even Without Prior Clients)',
            'Module 3: Outreach, Proposals & Pricing With Confidence',
            'Module 4: Contracts, Onboarding & Project Delivery',
            'Module 5: Scaling Into Retainers & Long-Term Partnerships'
          ]
        }
      ],
      actionType: 'enroll',
      ctaText: 'Enroll in Course — $99.99',
      tags: ['Freelancing', 'Masterclass', 'Career']
    },
    'course:web-dev-bootcamp': {
      type: 'course',
      category: 'Development • Course',
      title: 'Web Development Bootcamp',
      price: '$149.99',
      rating: '4.8 (95 reviews)',
      metaExtra: '25 Hours • 12 Projects • Certificate',
      lead: 'Complete guide to modern web development technologies from semantic HTML5 and responsive CSS to interactive JavaScript and deployment.',
      sections: [
        {
          heading: 'What You Will Build',
          bullets: [
            'Responsive Multi-Page Business & Portfolio Websites',
            'Interactive JavaScript Web Applications & Dashboards',
            'REST API Integrations & Dynamic Client Interfaces',
            'Production Optimization, Accessibility & Hosting Workflows'
          ]
        }
      ],
      actionType: 'enroll',
      ctaText: 'Enroll in Bootcamp — $149.99',
      tags: ['HTML/CSS', 'JavaScript', 'Web Development']
    },
    'course:content-creation-pro': {
      type: 'course',
      category: 'Content • Course',
      title: 'Content Creation Pro',
      price: '$79.99',
      rating: '4.7 (80 reviews)',
      metaExtra: '15 Hours • 6 Modules • Certificate',
      lead: 'Master written, video, and audio content creation for brands and personal channels—from ideation and scripting to distribution and monetization.',
      sections: [
        {
          heading: 'Curriculum Highlights',
          bullets: [
            'Storytelling & Audience Research Frameworks',
            'YouTube, Short-Form Video & Podcast Production Basics',
            'SEO Blogging & Newsletter Growth Workflows',
            'Packaging Content Creation as a High-Value Freelance Service'
          ]
        }
      ],
      actionType: 'enroll',
      ctaText: 'Enroll in Course — $79.99',
      tags: ['Content Creation', 'Video', 'Copywriting']
    },
    'course:ui-ux-fundamentals': {
      type: 'course',
      category: 'Design • Course',
      title: 'UI/UX Design Fundamentals',
      price: '$89.99',
      rating: '4.6 (65 reviews)',
      metaExtra: '10 Hours • 5 Modules • Certificate',
      lead: 'Learn the core principles of user research, wireframing, visual hierarchy, typography, and interactive prototyping for web and mobile products.',
      sections: [
        {
          heading: 'Key Skills Covered',
          bullets: [
            'User Flows, Information Architecture & Low-Fidelity Wireframes',
            'Color Systems, Typography Scales & Responsive Grids',
            'Design Systems & Developer Handoff Best Practices'
          ]
        }
      ],
      actionType: 'enroll',
      ctaText: 'Enroll in Course — $89.99',
      tags: ['UI/UX', 'Design', 'Prototyping']
    },
    'course:digital-marketing-strategy': {
      type: 'course',
      category: 'Marketing • Course',
      title: 'Digital Marketing Strategy',
      price: '$69.99',
      rating: '4.5 (75 reviews)',
      metaExtra: '8 Hours • 5 Modules • Certificate',
      lead: 'Develop measurable digital marketing campaigns for freelance clients across search, social, email funnels, and analytics reporting.',
      sections: [
        {
          heading: 'Modules Overview',
          bullets: [
            'Audience Mapping & Campaign Positioning',
            'Paid Social & Search Campaign Foundations',
            'Conversion Tracking & Client ROI Dashboards'
          ]
        }
      ],
      actionType: 'enroll',
      ctaText: 'Enroll in Course — $69.99',
      tags: ['Digital Marketing', 'Analytics', 'Campaigns']
    },
    'course:freelance-finance-management': {
      type: 'course',
      category: 'Business • Course',
      title: 'Freelance Finance Management',
      price: '$59.99',
      rating: '4.8 (55 reviews)',
      metaExtra: '6 Hours • 4 Modules • Certificate',
      lead: 'Manage invoicing, taxes, cash flow, and multi-client budgets cleanly as an independent professional.',
      sections: [
        {
          heading: 'What You Will Learn',
          bullets: [
            'Pricing formulas that protect profit margins',
            'Managing slow-paying invoices and milestone schedules',
            'Separating business and personal finances effectively'
          ]
        }
      ],
      actionType: 'enroll',
      ctaText: 'Enroll in Course — $59.99',
      tags: ['Finance', 'Business', 'Tax']
    },

    // --- TUTORIALS ---
    'tutorial:first-client': {
      type: 'tutorial',
      category: 'Freelancing • Tutorial',
      title: 'Getting Your First Client',
      metaExtra: '15:30 Duration • 1.2K views • Free',
      lead: 'Step-by-step walkthrough of how to turn an initial skill set into your very first paid freelance engagement without underpricing.',
      sections: [
        {
          heading: 'Tutorial Breakdown',
          bullets: [
            '00:00 — Defining a clear, outcome-focused starter service',
            '03:45 — Creating 2 strong sample case studies over a weekend',
            '08:15 — Writing personalized outreach messages that get replies',
            '12:10 — Running a confident 15-minute discovery call'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Start Tutorial Player',
      tags: ['First Client', 'Tutorial', 'Outreach']
    },
    'tutorial:portfolio-setup': {
      type: 'tutorial',
      category: 'Portfolio • Tutorial',
      title: 'Setting Up Your Portfolio',
      metaExtra: '12:45 Duration • 950 views • Free',
      lead: 'Structure your portfolio homepage and project pages so prospective clients immediately understand what you do and how to hire you.',
      sections: [
        {
          heading: 'Key Takeaways',
          bullets: [
            'Above-the-fold positioning statement formula',
            'Presenting client results instead of just screenshots',
            'Clear call-to-action placement for booking calls'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Start Tutorial Player',
      tags: ['Portfolio', 'Personal Brand', 'Tutorial']
    },
    'tutorial:pricing-services': {
      type: 'tutorial',
      category: 'Business • Tutorial',
      title: 'Pricing Your Services',
      metaExtra: '18:20 Duration • 1.5K views • Free',
      lead: 'Compare hourly billing, fixed-scope project pricing, and value-based retainers so you can quote every opportunity accurately.',
      sections: [
        {
          heading: 'Tutorial Breakdown',
          bullets: [
            'Calculating your true baseline cost and billable hours',
            'When to use fixed project fees vs. monthly retainers',
            'Presenting three-tier options inside your proposals'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Start Tutorial Player',
      tags: ['Pricing', 'Proposals', 'Business']
    },
    'tutorial:personal-website': {
      type: 'tutorial',
      category: 'Development • Tutorial',
      title: 'Building a Personal Website',
      metaExtra: '22:10 Duration • 2.1K views • Free',
      lead: 'Walk through planning, structuring, and launching a fast, responsive personal website that works as a 24/7 client magnet.',
      sections: [
        {
          heading: 'Steps Covered',
          bullets: [
            'Structuring sections: Hero, Services, Proof, About, Contact',
            'Responsive layout best practices on mobile and desktop',
            'Connecting custom domains and contact forms'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Start Tutorial Player',
      tags: ['Web Development', 'Website', 'Portfolio']
    },
    'tutorial:social-media-freelancers': {
      type: 'tutorial',
      category: 'Marketing • Tutorial',
      title: 'Social Media for Freelancers',
      metaExtra: '14:35 Duration • 1.8K views • Free',
      lead: 'Use LinkedIn, X, and Instagram consistently in just 30 minutes a day to attract inbound freelance inquiries.',
      sections: [
        {
          heading: 'Action Plan',
          bullets: [
            'Building 3 repeatable content pillars around client pain points',
            'Commenting strategically on industry leaders\' posts',
            'Turning DMs into discovery calls naturally'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Start Tutorial Player',
      tags: ['Social Media', 'Marketing', 'Lead Gen']
    },
    'tutorial:time-management-techniques': {
      type: 'tutorial',
      category: 'Productivity • Tutorial',
      title: 'Time Management Techniques',
      metaExtra: '16:50 Duration • 1.3K views • Free',
      lead: 'Practical time-blocking and batching routines for balancing client deliverables, admin work, and skill development.',
      sections: [
        {
          heading: 'Techniques Covered',
          bullets: [
            'Batching emails and client check-ins into fixed windows',
            'Protecting morning deep-work blocks',
            'Buffer scheduling for revision rounds'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Start Tutorial Player',
      tags: ['Productivity', 'Time Management']
    },

    // --- WORKSHOPS ---
    'workshop:finance-workshop': {
      type: 'workshop',
      category: 'Finance • Live Workshop',
      title: 'Freelancer Finance Workshop',
      date: 'July 15 • 2:00 PM GMT',
      price: '$29.99',
      metaExtra: '45 seats remaining • Live Interactive',
      lead: 'A hands-on live session on building a clean freelance bookkeeping routine, tax buffer system, and predictable monthly cash flow.',
      sections: [
        {
          heading: 'What We Do Together Live',
          bullets: [
            'Audit your current pricing and expense structure',
            'Set up automated invoice and payment tracking templates',
            'Live Q&A on international payments and tax reserves'
          ]
        }
      ],
      actionType: 'register',
      ctaText: 'Reserve Workshop Seat — $29.99',
      tags: ['Workshop', 'Finance', 'Live Session']
    },
    'workshop:client-communication': {
      type: 'workshop',
      category: 'Communication • Live Workshop',
      title: 'Client Communication Mastery',
      date: 'July 22 • 3:00 PM GMT',
      price: '$24.99',
      metaExtra: '32 seats remaining • Live Interactive',
      lead: 'Master expectation setting, status updates, revision boundaries, and persuasive project check-ins.',
      sections: [
        {
          heading: 'Session Outline',
          bullets: [
            'Kickoff call scripts that eliminate scope confusion',
            'Weekly client update email frameworks',
            'Handling feedback and scope changes gracefully'
          ]
        }
      ],
      actionType: 'register',
      ctaText: 'Reserve Workshop Seat — $24.99',
      tags: ['Communication', 'Clients', 'Workshop']
    },
    'workshop:productivity-freelancers': {
      type: 'workshop',
      category: 'Productivity • Live Workshop',
      title: 'Productivity for Freelancers',
      date: 'July 29 • 1:00 PM GMT',
      price: '$19.99',
      metaExtra: '28 seats remaining • Live Interactive',
      lead: 'Design your ideal weekly schedule and build friction-free project tracking habits.',
      sections: [
        {
          heading: 'What You Leave With',
          bullets: [
            'Personalized weekly time-blocking blueprint',
            'Daily shutdown and task prioritization routine',
            'Distraction-proof deep-work checklist'
          ]
        }
      ],
      actionType: 'register',
      ctaText: 'Reserve Workshop Seat — $19.99',
      tags: ['Productivity', 'Focus', 'Workshop']
    },
    'workshop:advanced-js': {
      type: 'workshop',
      category: 'Development • Live Workshop',
      title: 'Advanced JavaScript Techniques',
      date: 'August 5 • 4:00 PM GMT',
      price: '$34.99',
      metaExtra: '50 seats remaining • Live Coding',
      lead: 'Level up your JavaScript craftsmanship with async patterns, clean state architecture, and debugging workflows.',
      sections: [
        {
          heading: 'Live Coding Topics',
          bullets: [
            'Modern async/await error handling and retries',
            'Modular DOM & component state management',
            'Performance optimization for client-side apps'
          ]
        }
      ],
      actionType: 'register',
      ctaText: 'Reserve Workshop Seat — $34.99',
      tags: ['JavaScript', 'Development', 'Live Coding']
    },
    'workshop:ui-ux-principles': {
      type: 'workshop',
      category: 'Design • Live Workshop',
      title: 'UI/UX Design Principles',
      date: 'August 12 • 11:00 AM GMT',
      price: '$27.99',
      metaExtra: '35 seats remaining • Design Critique',
      lead: 'Practical layout, typography, contrast, and usability heuristics applied to real client interfaces.',
      sections: [
        {
          heading: 'Workshop Focus',
          bullets: [
            'Visual hierarchy and spacing systems',
            'Designing high-converting landing and checkout flows',
            'Live critique of participant designs'
          ]
        }
      ],
      actionType: 'register',
      ctaText: 'Reserve Workshop Seat — $27.99',
      tags: ['UI/UX', 'Design', 'Workshop']
    },
    'workshop:digital-marketing-workshop': {
      type: 'workshop',
      category: 'Marketing • Live Workshop',
      title: 'Digital Marketing Strategies',
      date: 'August 19 • 2:00 PM GMT',
      price: '$29.99',
      metaExtra: '40 seats remaining • Strategy Lab',
      lead: 'Build an actionable digital marketing campaign from audience research to launch metrics.',
      sections: [
        {
          heading: 'Workshop Deliverables',
          bullets: [
            'Campaign funnel blueprint',
            'Messaging angles & ad creative checklist',
            'Tracking KPIs clients actually care about'
          ]
        }
      ],
      actionType: 'register',
      ctaText: 'Reserve Workshop Seat — $29.99',
      tags: ['Marketing', 'Strategy', 'Workshop']
    },

    // --- BLOG POSTS ---
    'blog:increase-freelance-income': {
      type: 'blog',
      category: 'Freelancing Tips',
      title: '10 Ways to Increase Your Freelance Income',
      date: 'June 15, 2023',
      metaExtra: '5 min read • 24 comments',
      lead: 'Raising your income as a freelancer does not always mean working longer hours. Often it comes down to packaging value better, choosing higher-leverage projects, and building repeat revenue.',
      highlights: [
        { value: '3 Tiers', label: 'Proposal Options' },
        { value: '30%+', label: 'Avg. Retainer Lift' },
        { value: '5 min', label: 'Read Time' }
      ],
      sections: [
        {
          heading: '1. Shift From Hourly Billing to Value-Based Outcomes',
          paragraphs: [
            'Hourly billing penalizes speed and experience. When you scope around business outcomes—such as a redesigned checkout flow or a 4-week launch package—clients compare your fee to the value created rather than your clock.'
          ]
        },
        {
          heading: '2. Offer Tiered Packages & Monthly Retainers',
          paragraphs: [
            'Give every qualified prospect three clear options (Starter, Growth, Comprehensive) and propose ongoing maintenance or optimization retainers at project handoff.'
          ],
          bullets: [
            'Specialize in a high-impact industry vertical where budgets are clear',
            'Upsell complementary deliverables (analytics setup, training, SEO audits)',
            'Create digital templates or mini-products from workflows you already built',
            'Ask satisfied clients for warm introductions within 14 days of launch'
          ]
        }
      ],
      quote: {
        text: 'Price reflects clarity. The clearer you define the transformation you deliver, the easier it becomes for clients to say yes.',
        author: 'Michael Edet'
      },
      ctaText: 'Explore Business Blueprint',
      ctaUrl: 'detail.html?type=product&id=freelance-business-blueprint',
      tags: ['Income', 'Pricing', 'Freelancing Tips', 'Retainers']
    },
    'blog:essential-web-dev-tools': {
      type: 'blog',
      category: 'Web Development',
      title: 'Essential Tools for Modern Web Developers',
      date: 'June 8, 2023',
      metaExtra: '7 min read • 18 comments',
      lead: 'A curated stack of code editors, browser devtools, design-handoff utilities, and deployment workflows that save freelance developers hours every week.',
      sections: [
        {
          heading: 'Core Development & Quality Stack',
          bullets: [
            'VS Code with ESLint, Prettier, and TypeScript strict checking',
            'Browser DevTools performance & responsive device auditing',
            'Git branching + automated preview deployments for client sign-off',
            'Lighthouse & accessibility contrast checkers prior to launch'
          ]
        }
      ],
      ctaText: 'See Web Dev Bootcamp',
      ctaUrl: 'detail.html?type=course&id=web-dev-bootcamp',
      tags: ['Web Development', 'Tools', 'Workflow']
    },
    'blog:time-management-freelancers': {
      type: 'blog',
      category: 'Productivity',
      title: 'Time Management for Freelancers',
      date: 'June 1, 2023',
      metaExtra: '6 min read • 32 comments',
      lead: 'Without office structure, freelance days can easily blur into endless context switching. Here is how to structure your week for calm, consistent execution.',
      sections: [
        {
          heading: 'The 3-Block Freelance Day',
          paragraphs: [
            'Divide your workday into Maker Time (deep client work), Manager Time (proposals, emails, invoicing), and Growth Time (learning and marketing). Protect your peak energy hours exclusively for deep delivery.'
          ],
          bullets: [
            'Audit where your hours actually go for 5 business days',
            'Limit open client communication channels and set response SLAs',
            'Plan tomorrow\'s top 3 deliverables before shutting down today'
          ]
        }
      ],
      ctaText: 'Get Time Management System',
      ctaUrl: 'detail.html?type=product&id=time-management-system',
      tags: ['Productivity', 'Time Blocking', 'Focus']
    },
    'blog:ui-ux-trends-2023': {
      type: 'blog',
      category: 'Design',
      title: 'UI/UX Trends to Watch in 2023',
      date: 'May 25, 2023',
      metaExtra: '8 min read • 15 comments',
      lead: 'Clean typographic hierarchy, purposeful micro-interactions, accessible contrast, and modular bento layouts continue to define high-converting digital products.',
      sections: [
        {
          heading: 'Design Patterns Clients Love',
          bullets: [
            'Editorial typography paired with generous whitespace',
            'Accessible color tokens and keyboard-friendly components',
            'Interactive product previews that show real value quickly'
          ]
        }
      ],
      ctaText: 'Explore UI/UX Course',
      ctaUrl: 'detail.html?type=course&id=ui-ux-fundamentals',
      tags: ['UI/UX', 'Design Trends', 'Accessibility']
    },
    'blog:personal-brand-freelancer': {
      type: 'blog',
      category: 'Marketing',
      title: 'Building a Personal Brand as a Freelancer',
      date: 'May 18, 2023',
      metaExtra: '9 min read • 27 comments',
      lead: 'Establish your unique voice and area of authority so clients come to you pre-sold on your expertise.',
      sections: [
        {
          heading: 'Three Pillars of a Memorable Freelance Brand',
          bullets: [
            'Clear positioning: Who you help + what measurable problem you solve',
            'Documented proof: Case studies, teardowns, and behind-the-scenes lessons',
            'Consistent presence across 1–2 high-leverage channels plus your website'
          ]
        }
      ],
      ctaText: 'View Social Growth Pack',
      ctaUrl: 'detail.html?type=product&id=social-media-growth-pack',
      tags: ['Personal Brand', 'Marketing', 'Positioning']
    },
    'blog:difficult-clients': {
      type: 'blog',
      category: 'Business',
      title: 'How to Handle Difficult Clients Professionally',
      date: 'May 10, 2023',
      metaExtra: '7 min read • 42 comments',
      lead: 'Practical boundary-setting scripts and process safeguards for scope creep, vague feedback, and late payments—without burning bridges.',
      sections: [
        {
          heading: 'Turning Friction Into Clear Process',
          paragraphs: [
            'Most client friction stems from unstated expectations rather than bad intent. Documented change requests, milestone sign-offs, and calm written summaries resolve 90% of issues immediately.'
          ],
          bullets: [
            'Anchor every conversation back to the agreed Statement of Work',
            'Offer paid add-on quotes politely when out-of-scope requests arrive',
            'Know when and how to professionally offboard an unaligned client'
          ]
        }
      ],
      ctaText: 'Download Contract Template',
      ctaUrl: 'detail.html?type=resource&id=freelance-contract-template',
      tags: ['Client Management', 'Boundaries', 'Contracts']
    },

    // --- VIDEOS ---
    'video:pricing-strategies': {
      type: 'video',
      category: 'Tutorial • Video',
      title: 'Freelancer Pricing Strategies',
      metaExtra: '12:45 Duration • 2.4K views • 2 weeks ago',
      lead: 'Learn how to price your services competitively while ensuring you are paid fairly for the value and expertise you bring.',
      sections: [
        {
          heading: 'Video Chapters',
          bullets: [
            '00:00 — Why beginners undercharge and how to fix it',
            '04:10 — Cost-plus vs. Value-based pricing math',
            '09:05 — How to respond when a client asks for a discount'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Play Full Video',
      tags: ['Pricing', 'Video', 'Strategy']
    },
    'video:personal-brand-video': {
      type: 'video',
      category: 'Interview • Video',
      title: 'Building a Personal Brand',
      metaExtra: '15:30 Duration • 3.1K views • 3 weeks ago',
      lead: 'Candid discussion with top independent creators on turning everyday client work into compelling proof that attracts inbound leads.',
      sections: [
        {
          heading: 'Key Discussion Points',
          bullets: [
            'Showing your process rather than waiting for perfection',
            'Picking platforms that fit your strengths',
            'Converting attention into email subscribers and calls'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Play Full Video',
      tags: ['Personal Brand', 'Interview', 'Marketing']
    },
    'video:client-onboarding': {
      type: 'video',
      category: 'Tutorial • Video',
      title: 'Client Onboarding Process',
      metaExtra: '18:20 Duration • 1.8K views • 1 month ago',
      lead: 'Step-by-step walkthrough of the first 48 hours after a client signs your proposal—from deposit invoice to kickoff checklist.',
      sections: [
        {
          heading: 'Onboarding Workflow',
          bullets: [
            'Automated welcome packet and asset collection form',
            'Scheduling kickoff and weekly update cadence',
            'Setting communication hours upfront'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Play Full Video',
      tags: ['Onboarding', 'Client Experience', 'SOP']
    },
    'video:side-hustle-fulltime': {
      type: 'video',
      category: 'Case Study • Video',
      title: 'From Side Hustle to Full-Time',
      metaExtra: '22:10 Duration • 4.2K views • 1 month ago',
      lead: 'Real case study breaking down the savings runway, client pipeline targets, and transition timeline for going full-time safely.',
      sections: [
        {
          heading: 'Transition Milestones',
          bullets: [
            'Building a 3–6 month emergency runway first',
            'Replacing 75% of salary with repeat freelance income',
            'Managing health, taxes, and daily structure post-leap'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Play Full Video',
      tags: ['Case Study', 'Full-Time', 'Transition']
    },
    'video:tax-questions': {
      type: 'video',
      category: 'Q&A • Video',
      title: 'Freelancer Tax Questions Answered',
      metaExtra: '14:35 Duration • 2.7K views • 2 months ago',
      lead: 'Answers to the most common questions about deductible business expenses, invoicing records, and setting aside tax reserves.',
      sections: [
        {
          heading: 'Questions Covered',
          bullets: [
            'Tracking software, hardware, and home-office deductions',
            'Separating business bank accounts from personal spending',
            'Keeping clean quarterly invoice archives'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Play Full Video',
      tags: ['Taxes', 'Finance', 'Q&A']
    },
    'video:winning-portfolio': {
      type: 'video',
      category: 'Tutorial • Video',
      title: 'Creating a Winning Portfolio',
      metaExtra: '16:50 Duration • 3.5K views • 2 months ago',
      lead: 'Practical portfolio layout review showing real before-and-after improvements that double client inquiry rates.',
      sections: [
        {
          heading: 'Checklist Highlights',
          bullets: [
            'Selecting 3–5 relevant projects instead of 20 random ones',
            'Explaining the business problem before showing visuals',
            'Making your contact action impossible to miss'
          ]
        }
      ],
      actionType: 'watch',
      ctaText: 'Play Full Video',
      tags: ['Portfolio', 'Design', 'Clients']
    },

    // --- PODCASTS ---
    'podcast:ep-23-scaling': {
      type: 'podcast',
      category: 'Business • Podcast',
      title: 'Episode 23: Scaling Your Freelance Business',
      date: 'May 28, 2023',
      metaExtra: '45 min • 1.2K downloads',
      lead: 'In this episode, we discuss practical models for scaling beyond trading individual hours—including retainers, productized services, and trusted subcontractors.',
      sections: [
        {
          heading: 'Episode Show Notes',
          bullets: [
            'Recognizing when your solo calendar has hit capacity',
            'Turning repeatable client requests into fixed-price productized offers',
            'Vetting collaborators without sacrificing quality'
          ]
        }
      ],
      actionType: 'podcast',
      ctaText: 'Play Episode (45:00)',
      tags: ['Podcast', 'Scaling', 'Retainers']
    },
    'podcast:ep-22-balance': {
      type: 'podcast',
      category: 'Work-Life Balance • Podcast',
      title: 'Episode 22: Work-Life Balance for Freelancers',
      date: 'May 14, 2023',
      metaExtra: '38 min • 980 downloads',
      lead: 'Finding sustainable rhythms between client projects, rest, and personal life when you are your own boss.',
      sections: [
        {
          heading: 'Episode Show Notes',
          bullets: [
            'Preventing weekend creep with Friday wrap-up rituals',
            'Communicating vacation dates 3 weeks ahead cleanly',
            'Separating workspace habits from rest hours'
          ]
        }
      ],
      actionType: 'podcast',
      ctaText: 'Play Episode (38:00)',
      tags: ['Work-Life Balance', 'Mindset', 'Podcast']
    },
    'podcast:ep-21-clients': {
      type: 'podcast',
      category: 'Business • Podcast',
      title: 'Episode 21: Dealing With Difficult Clients',
      date: 'April 30, 2023',
      metaExtra: '42 min • 1.1K downloads',
      lead: 'Real stories and calm scripts for handling scope creep, rushed deadlines, and communication breakdowns professionally.',
      sections: [
        {
          heading: 'Episode Show Notes',
          bullets: [
            'Spotting red flags during the discovery call',
            'Exact wording for pushback without sounding defensive',
            'Documenting agreements clearly by email'
          ]
        }
      ],
      actionType: 'podcast',
      ctaText: 'Play Episode (42:00)',
      tags: ['Clients', 'Communication', 'Podcast']
    },
    'podcast:ep-20-gig-economy': {
      type: 'podcast',
      category: 'Interview • Podcast',
      title: 'Episode 20: Freelancing in the Gig Economy',
      date: 'April 16, 2023',
      metaExtra: '50 min • 1.5K downloads',
      lead: 'An inside look at global remote opportunities, platform diversification, and standing out in competitive marketplaces.',
      sections: [
        {
          heading: 'Episode Show Notes',
          bullets: [
            'Combining freelance marketplaces with direct outreach',
            'Managing time zones and international payment platforms',
            'Developing niche proof that beats lower-priced competitors'
          ]
        }
      ],
      actionType: 'podcast',
      ctaText: 'Play Episode (50:00)',
      tags: ['Gig Economy', 'Remote Work', 'Interview']
    },
    'podcast:ep-19-success': {
      type: 'podcast',
      category: 'Stories • Podcast',
      title: 'Episode 19: From Failure to Freelance Success',
      date: 'April 2, 2023',
      metaExtra: '47 min • 1.3K downloads',
      lead: 'Honest lessons from early rejected pitches, underpriced projects, and how persistence turned mistakes into repeatable systems.',
      sections: [
        {
          heading: 'Episode Show Notes',
          bullets: [
            'Why early rejections are normal data points',
            'How one great testimonial opened five referrals',
            'Reinvesting first profits into better tools and training'
          ]
        }
      ],
      actionType: 'podcast',
      ctaText: 'Play Episode (47:00)',
      tags: ['Success Story', 'Resilience', 'Podcast']
    },
    'podcast:ep-18-legal': {
      type: 'podcast',
      category: 'Q&A • Podcast',
      title: 'Episode 18: Freelancer Legal Questions Answered',
      date: 'March 19, 2023',
      metaExtra: '52 min • 1.6K downloads',
      lead: 'Essential contract clauses every freelancer should understand: IP ownership, payment milestones, kill fees, and revision caps.',
      sections: [
        {
          heading: 'Episode Show Notes',
          bullets: [
            'When copyright transfers upon final payment',
            'Structuring 50/50 or 40/30/30 milestone clauses',
            'Why capped revision rounds save every project'
          ]
        }
      ],
      actionType: 'podcast',
      ctaText: 'Play Episode (52:00)',
      tags: ['Contracts', 'Legal', 'Podcast']
    },

    // --- RESOURCES ---
    'resource:freelance-contract-template': {
      type: 'resource',
      category: 'Template • Free Resource',
      title: 'Freelance Contract Template',
      metaExtra: 'DOCX • 2.4MB • Free Download',
      lead: 'Protect your freelance business and clarify project scope, milestones, revision limits, and intellectual property rights with our clean contract template.',
      sections: [
        {
          heading: 'Clauses Included',
          bullets: [
            'Scope of Work & Deliverable Acceptance criteria',
            'Payment Schedule, Late Fee & Kill-Fee protections',
            'Revision Limits & Out-of-Scope Change Request clause',
            'Intellectual Property transfer upon full payment'
          ]
        }
      ],
      actionType: 'download',
      ctaText: 'Download DOCX Template (2.4MB)',
      tags: ['Contract', 'Legal', 'Template']
    },
    'resource:invoice-template-pack': {
      type: 'resource',
      category: 'Template • Free Resource',
      title: 'Invoice Template Pack',
      metaExtra: 'XLSX • 1.8MB • Free Download',
      lead: '5 clean, automated invoice spreadsheet templates supporting itemized milestones, discounts, tax rates, and multi-currency formatting.',
      sections: [
        {
          heading: 'Included Formats',
          bullets: [
            'Hourly & Time-Log Invoice Sheet',
            'Fixed-Scope Project Milestone Invoice',
            'Monthly Retainer Recurring Invoice',
            'Itemized Tax & Discount Summary'
          ]
        }
      ],
      actionType: 'download',
      ctaText: 'Download XLSX Pack (1.8MB)',
      tags: ['Invoices', 'Finance', 'Template']
    },
    'resource:pricing-guide': {
      type: 'resource',
      category: 'Guide • Free Resource',
      title: "Freelancer's Pricing Guide",
      metaExtra: 'PDF • 5.2MB • Free Download',
      lead: 'A comprehensive pricing handbook helping you calculate profitable rates, structure tiered proposals, and handle budget conversations smoothly.',
      sections: [
        {
          heading: 'Chapters Covered',
          bullets: [
            'Calculating your true overhead and target take-home rate',
            'Hourly vs. Project vs. Value-Based Pricing comparison',
            'Raising rates with existing clients gracefully'
          ]
        }
      ],
      actionType: 'download',
      ctaText: 'Download PDF Guide (5.2MB)',
      tags: ['Pricing', 'Guide', 'Proposals']
    },
    'resource:client-acquisition-playbook': {
      type: 'resource',
      category: 'Guide • Free Resource',
      title: 'Client Acquisition Playbook',
      metaExtra: 'PDF • 7.1MB • Free Download',
      lead: 'Step-by-step strategies to attract high-quality clients through warm referrals, optimized profiles, and personalized outreach.',
      sections: [
        {
          heading: 'Inside the Playbook',
          bullets: [
            '30-day daily outreach tracker',
            'Value-first audit video script',
            'Portfolio positioning checklist'
          ]
        }
      ],
      actionType: 'download',
      ctaText: 'Download PDF Playbook (7.1MB)',
      tags: ['Clients', 'Outreach', 'Playbook']
    },
    'resource:rate-calculator': {
      type: 'resource',
      category: 'Web App Tool • Interactive',
      title: 'Freelance Rate Calculator',
      metaExtra: 'Interactive Web Tool • Free',
      lead: 'Calculate your recommended hourly rate and minimum project fee based on your annual income goal, monthly expenses, billable hours, and tax buffer.',
      interactiveTool: 'rate-calculator',
      sections: [
        {
          heading: 'How to Interpret Your Numbers',
          bullets: [
            'Remember that typically only 60%–70% of your week is directly billable; the rest goes to admin, marketing, and learning.',
            'Add a 15%–25% profit & tax buffer on top of personal living costs.',
            'Quote fixed-price projects at 1.25x your calculated hourly rate times estimated hours to protect against unexpected friction.'
          ]
        }
      ],
      tags: ['Calculator', 'Pricing', 'Tool']
    },
    'resource:project-timeline-generator': {
      type: 'resource',
      category: 'Web App Tool • Interactive',
      title: 'Project Timeline Generator',
      metaExtra: 'Interactive Web Tool • Free',
      lead: 'Plan client deliverables cleanly by splitting any project into Discovery, Design/Build, Review, and Launch phases with automatic milestone dates.',
      interactiveTool: 'timeline-generator',
      sections: [
        {
          heading: 'Why Written Timelines Win Clients',
          bullets: [
            'Sharing a visual schedule during onboarding immediately sets professional authority.',
            'Clearly marking client feedback windows prevents silent delays from pushing back your launch date.'
          ]
        }
      ],
      tags: ['Project Management', 'Timeline', 'Tool']
    },
    'resource:client-onboarding-checklist': {
      type: 'resource',
      category: 'Checklist • Free Resource',
      title: 'Client Onboarding Checklist',
      metaExtra: 'DOCX • 1.1MB • Free Download',
      lead: 'A repeatable 18-point checklist to verify signed agreements, deposits, brand assets, kickoff calls, and shared folders before starting work.',
      sections: [
        {
          heading: 'Checklist Phases',
          bullets: [
            'Pre-Kickoff: Contract signed & initial deposit cleared',
            'Setup: Shared drive, communication channel & timeline sent',
            'Kickoff Call: Goals aligned & milestone review dates booked'
          ]
        }
      ],
      actionType: 'download',
      ctaText: 'Download Checklist (1.1MB)',
      tags: ['Checklist', 'Onboarding', 'Client Experience']
    },
    'resource:portfolio-review-checklist': {
      type: 'resource',
      category: 'Checklist • Free Resource',
      title: 'Portfolio Review Checklist',
      metaExtra: 'DOCX • 0.9MB • Free Download',
      lead: 'Audit your freelance website and case studies against 20 conversion criteria that help visitors become paying clients.',
      sections: [
        {
          heading: 'Audit Criteria',
          bullets: [
            'Clear niche statement within 5 seconds of page load',
            'Measurable project outcomes & client testimonials',
            'Mobile responsiveness & fast loading speeds'
          ]
        }
      ],
      actionType: 'download',
      ctaText: 'Download Checklist (0.9MB)',
      tags: ['Portfolio', 'Checklist', 'Audit']
    },
    'resource:ebooks-library': {
      type: 'resource',
      category: 'Library • Free & Premium',
      title: 'Freelancer eBooks Library',
      metaExtra: '50+ Guides & Playbooks',
      lead: 'Explore our curated digital library covering client psychology, pricing frameworks, web development habits, and content marketing for independents.',
      sections: [
        {
          heading: 'Popular Titles in the Collection',
          bullets: [
            "Freelancer's Pricing Guide (PDF, 5.2MB)",
            'Client Acquisition Playbook (PDF, 7.1MB)',
            'Remote Communication Handbook',
            'Solo Business Financial Foundations'
          ]
        }
      ],
      ctaText: 'Browse Full Resources Catalog',
      ctaUrl: 'resources.html',
      tags: ['eBooks', 'Library', 'Guides']
    },

    // --- EXTRA SERVICES ---
    'service:music-promotion': {
      type: 'service',
      category: 'Extra Service • Music Promotion',
      title: 'Music Promotion',
      metaExtra: 'Custom Campaign • Dedicated Support',
      lead: 'Get your music featured on curated playlists across major streaming platforms to expand your listener reach and build sustainable organic streams.',
      sections: [
        {
          heading: 'What Is Included in This Service',
          bullets: [
            'Spotify playlist pitching and genre-matched placement outreach',
            'Apple Music curation & metadata readiness review',
            'YouTube music promotion & channel optimization',
            'Deezer playlist inclusion and campaign wrap-up report'
          ]
        }
      ],
      ctaText: 'Request Music Promotion Quote',
      ctaUrl: 'contact.html?service=Music%20Promotion',
      tags: ['Music Promotion', 'Playlists', 'Streaming']
    },
    'service:targeted-advertising': {
      type: 'service',
      category: 'Extra Service • Advertising',
      title: 'Targeted Advertising',
      metaExtra: 'Multi-Platform Ads • Performance Reporting',
      lead: 'High-converting social advertising campaigns tailored to reach listeners and fans who match your genre, aesthetic, and release goals.',
      sections: [
        {
          heading: 'Platforms & Deliverables',
          bullets: [
            'Instagram & Facebook conversion/story ad campaigns',
            'YouTube in-stream & discovery video promotion',
            'TikTok viral sound & creator seeding campaigns',
            'Twitter/X & Reddit niche community promotion'
          ]
        }
      ],
      ctaText: 'Start an Ad Campaign',
      ctaUrl: 'contact.html?service=Targeted%20Advertising',
      tags: ['Advertising', 'Social Ads', 'Music Marketing']
    },
    'service:artist-growth': {
      type: 'service',
      category: 'Extra Service • Growth Strategy',
      title: 'Artist Growth',
      metaExtra: 'Monthly Strategy • Organic + Paid',
      lead: 'End-to-end audience growth plans combining consistent release calendars, fan engagement funnels, and detailed streaming analytics.',
      sections: [
        {
          heading: 'Growth Pillars',
          bullets: [
            'Custom monthly growth roadmaps aligned to release dates',
            'Fan engagement & mailing list capture strategies',
            'Full pre-save & release campaign planning',
            'Weekly analytics review and audience insights'
          ]
        }
      ],
      ctaText: 'Book Artist Growth Consultation',
      ctaUrl: 'contact.html?service=Artist%20Growth',
      tags: ['Artist Growth', 'Strategy', 'Analytics']
    }
  };

  function getCart() {
    if (window.FC_STORE && typeof window.FC_STORE.getCart === 'function') {
      return window.FC_STORE.getCart();
    }
    try {
      return JSON.parse(localStorage.getItem('fc_cart') || '[]');
    } catch {
      return [];
    }
  }

  function saveCart(cart) {
    if (window.FC_STORE && typeof window.FC_STORE.saveCart === 'function') {
      window.FC_STORE.saveCart(cart);
      return;
    }
    try {
      localStorage.setItem('fc_cart', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
    document.querySelectorAll('.cart-count').forEach((el) => {
      el.textContent = String(cart.reduce((sum, item) => sum + (item.qty || 1), 0));
    });
  }

  function parseParams() {
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type') || 'news';
    const id = params.get('id') || '';
    return { type, id };
  }

  function showNotice(container, message, isSuccess = true) {
    let box = container.querySelector('.detail-status-banner');
    if (!box) {
      box = document.createElement('div');
      box.className = 'notice detail-status-banner';
      box.style.marginTop = '20px';
      container.appendChild(box);
    }
    box.innerHTML = `<i class="fas ${isSuccess ? 'fa-check-circle' : 'fa-info-circle'}"></i><p>${message}</p>`;
  }

  function renderCartPage() {
    const cfg = TYPE_CONFIG.cart;
    document.title = "Your Shopping Cart | Freelancer's Colony";

    document.getElementById('detailBreadcrumbs').innerHTML =
      `<a href="../index.html">Home</a> <i class="fas fa-chevron-right"></i> ` +
      `<a href="digital-product-store.html">Store</a> <i class="fas fa-chevron-right"></i> ` +
      `<span>Shopping Cart</span>`;

    document.getElementById('detailMeta').innerHTML =
      `<span class="post-category orange-text">${cfg.label}</span>` +
      `<span class="post-date"><i class="fas fa-shopping-cart"></i> Checkout Summary</span>`;

    document.getElementById('detailTitle').textContent = 'Your Digital Store Cart';
    document.getElementById('detailLead').textContent = 'Review your selected digital products, bundles, and courses below.';
    document.getElementById('detailFeaturedWrap').style.display = 'none';
    const sharingSection = document.getElementById('detailSharingSection');
    if (sharingSection) sharingSection.style.display = 'none';
    const tagsEl = document.getElementById('detailTags');
    if (tagsEl) tagsEl.innerHTML = '';

    const articleBody = document.getElementById('detailBody');
    const cart = getCart();

    if (!cart.length) {
      articleBody.innerHTML = `
        <div class="cta-box">
          <h3>Your Cart Is Currently Empty</h3>
          <p>Explore our digital blueprints, templates, courses, and marketing toolkits to get started.</p>
          <div class="cta-buttons">
            <a href="digital-product-store.html" class="btn">Browse Digital Store</a>
            <a href="resources.html" class="btn btn-outline">Free Resources</a>
          </div>
        </div>`;
    } else {
      let total = 0;
      const rows = cart
        .map((item, idx) => {
          const num = parseFloat(String(item.price || '0').replace(/[^0-9.]/g, '')) || 0;
          const qty = Math.max(1, Number(item.qty) || 1);
          total += num * qty;
          return `
            <div class="tool-card cart-item-row" style="align-items: center; justify-content: space-between; margin: 15px 0;">
              <div class="tool-info">
                <h3 style="margin-top: 0;">${item.title}</h3>
                <div class="tool-meta">
                  <span class="tool-price">${item.price}</span>
                  <span>Subtotal: $${(num * qty).toFixed(2)}</span>
                </div>
              </div>
              <div class="cart-row-controls" style="display:flex; gap:10px; align-items:center; flex-wrap:wrap;">
                <div class="cart-qty-control" role="group" aria-label="Quantity for ${item.title}">
                  <button type="button" class="cart-qty-btn dec-cart-item" data-id="${item.id}" aria-label="Decrease quantity">-</button>
                  <span class="cart-qty-value">${qty}</span>
                  <button type="button" class="cart-qty-btn inc-cart-item" data-id="${item.id}" aria-label="Increase quantity">+</button>
                </div>
                <a href="detail.html?type=product&id=${encodeURIComponent(item.id)}" class="btn btn-small btn-outline">View</a>
                <button type="button" class="btn btn-small remove-cart-item" data-index="${idx}" data-id="${item.id}">Remove</button>
              </div>
            </div>`;
        })
        .join('');

      articleBody.innerHTML = `
        ${rows}
        <div class="conclusion" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:20px;">
          <div>
            <h3 style="margin:0 0 5px;">Estimated Total: <span class="orange-text">$${total.toFixed(2)}</span></h3>
            <p style="margin:0;">Instant digital delivery upon order confirmation. Covered by our <a href="refund-policy.html" class="orange-text">Refund Policy</a>.</p>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn" id="checkoutCartBtn">Complete Order</button>
            <button type="button" class="btn btn-outline" id="clearCartBtn">Clear Cart</button>
          </div>
        </div>
        <div id="cartActionNotice"></div>
      `;

      articleBody.querySelectorAll('.inc-cart-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          if (window.FC_STORE) window.FC_STORE.updateQty(id, 1);
          renderCartPage();
        });
      });

      articleBody.querySelectorAll('.dec-cart-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id');
          if (window.FC_STORE) window.FC_STORE.updateQty(id, -1);
          renderCartPage();
        });
      });

      articleBody.querySelectorAll('.remove-cart-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          const itemId = btn.getAttribute('data-id');
          const idx = Number(btn.getAttribute('data-index'));
          if (window.FC_STORE && itemId) {
            window.FC_STORE.removeItem(itemId);
          } else {
            const updated = getCart().filter((_, i) => i !== idx);
            saveCart(updated);
          }
          renderCartPage();
        });
      });

      document.getElementById('clearCartBtn')?.addEventListener('click', () => {
        saveCart([]);
        renderCartPage();
      });

      document.getElementById('checkoutCartBtn')?.addEventListener('click', () => {
        const noticeWrap = document.getElementById('cartActionNotice');
        saveCart([]);
        showNotice(noticeWrap, 'Order request recorded! Please check your email or <a href="contact.html" class="orange-text">Contact Support</a> if you need invoice assistance.');
      });
    }

    renderRelated('product', '');
  }

  function renderInteractiveTool(toolId, container) {
    if (toolId === 'rate-calculator') {
      const box = document.createElement('div');
      box.className = 'cta-box';
      box.style.textAlign = 'left';
      box.innerHTML = `
        <h3>Interactive Freelance Rate Calculator</h3>
        <div class="form-row" style="margin-top:15px;">
          <div class="form-group">
            <label for="calcTargetIncome">Annual Take-Home Goal ($)</label>
            <input type="number" id="calcTargetIncome" value="60000" min="1000" step="500">
          </div>
          <div class="form-group">
            <label for="calcExpenses">Annual Business Expenses ($)</label>
            <input type="number" id="calcExpenses" value="6000" min="0" step="200">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="calcBillableHours">Billable Hours / Week</label>
            <input type="number" id="calcBillableHours" value="25" min="5" max="60">
          </div>
          <div class="form-group">
            <label for="calcWeeksOff">Weeks Off / Year</label>
            <input type="number" id="calcWeeksOff" value="4" min="0" max="20">
          </div>
        </div>
        <div class="stats-box" id="calcResults"></div>
      `;
      container.appendChild(box);

      const updateCalc = () => {
        const income = Number(document.getElementById('calcTargetIncome').value) || 0;
        const expenses = Number(document.getElementById('calcExpenses').value) || 0;
        const hours = Math.max(1, Number(document.getElementById('calcBillableHours').value) || 25);
        const weeksOff = Math.min(50, Math.max(0, Number(document.getElementById('calcWeeksOff').value) || 0));
        const workingWeeks = 52 - weeksOff;
        const totalRevenue = (income + expenses) * 1.2; // includes 20% tax/buffer
        const hourly = totalRevenue / (workingWeeks * hours);
        const dayRate = hourly * 7;
        const weekly = hourly * hours;

        document.getElementById('calcResults').innerHTML = `
          <div class="stats-item"><h3>$${hourly.toFixed(0)}/hr</h3><p>Suggested Hourly Rate (incl. 20% buffer)</p></div>
          <div class="stats-item"><h3>$${dayRate.toFixed(0)}</h3><p>Suggested Day Rate</p></div>
          <div class="stats-item"><h3>$${weekly.toFixed(0)}</h3><p>Weekly Revenue Target</p></div>
        `;
      };
      box.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', updateCalc));
      updateCalc();
    } else if (toolId === 'timeline-generator') {
      const box = document.createElement('div');
      box.className = 'cta-box';
      box.style.textAlign = 'left';
      const today = new Date().toISOString().split('T')[0];
      box.innerHTML = `
        <h3>Interactive Project Timeline Generator</h3>
        <div class="form-row" style="margin-top:15px;">
          <div class="form-group">
            <label for="tlProjectName">Project Name</label>
            <input type="text" id="tlProjectName" value="Client Website Redesign">
          </div>
          <div class="form-group">
            <label for="tlStartDate">Kickoff Date</label>
            <input type="date" id="tlStartDate" value="${today}">
          </div>
          <div class="form-group">
            <label for="tlWeeks">Duration (Weeks)</label>
            <input type="number" id="tlWeeks" value="4" min="1" max="24">
          </div>
        </div>
        <div id="tlOutput"></div>
      `;
      container.appendChild(box);

      const updateTimeline = () => {
        const name = document.getElementById('tlProjectName').value || 'Client Project';
        const startStr = document.getElementById('tlStartDate').value || today;
        const weeks = Math.max(1, Number(document.getElementById('tlWeeks').value) || 4);
        const start = new Date(startStr + 'T00:00:00');
        const fmt = (days) => {
          const d = new Date(start);
          d.setDate(d.getDate() + days);
          return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        };
        const totalDays = weeks * 7;
        const phases = [
          { title: 'Phase 1: Discovery & Strategy', range: `${fmt(0)} – ${fmt(Math.round(totalDays * 0.2))}` },
          { title: 'Phase 2: Design & Core Build', range: `${fmt(Math.round(totalDays * 0.2) + 1)} – ${fmt(Math.round(totalDays * 0.7))}` },
          { title: 'Phase 3: Client Review & Revisions', range: `${fmt(Math.round(totalDays * 0.7) + 1)} – ${fmt(Math.round(totalDays * 0.9))}` },
          { title: 'Phase 4: QA, Handoff & Launch', range: `${fmt(Math.round(totalDays * 0.9) + 1)} – ${fmt(totalDays)}` }
        ];
        document.getElementById('tlOutput').innerHTML = `
          <p style="font-weight:600; margin-bottom:10px;">Schedule for ${name} (${weeks} weeks):</p>
          <ul>${phases.map((p) => `<li><strong>${p.title}:</strong> ${p.range}</li>`).join('')}</ul>
        `;
      };
      box.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', updateTimeline));
      updateTimeline();
    }
  }

  function renderRelated(currentType, currentKey) {
    const grid = document.getElementById('relatedGrid');
    const allEntries = Object.entries(ITEMS).filter(([k]) => k !== currentKey);
    const sameType = allEntries.filter(([, item]) => item.type === currentType);
    const picks = (sameType.length >= 3 ? sameType : sameType.concat(allEntries.filter(([, item]) => item.type !== currentType))).slice(0, 3);

    grid.innerHTML = picks
      .map(([key, item]) => {
        const [t, id] = key.split(':');
        const cfg = TYPE_CONFIG[t] || TYPE_CONFIG.news;
        return `
          <div class="post-card">
            <img src="${item.image || '../image/20250705_210915.png'}" alt="${item.title}">
            <div class="post-info">
              <span class="post-date orange-text">${cfg.badge}${item.price ? ' • ' + item.price : ''}</span>
              <h3>${item.title}</h3>
              <p>${item.lead.slice(0, 105)}...</p>
              <a href="detail.html?type=${encodeURIComponent(t)}&id=${encodeURIComponent(id)}" class="read-more">View Details <i class="fas fa-arrow-right"></i></a>
            </div>
          </div>`;
      })
      .join('');
  }

  function renderDetail() {
    saveCart(getCart());
    const { type, id } = parseParams();

    if (type === 'cart') {
      renderCartPage();
      return;
    }

    let key = `${type}:${id}`;
    if (!ITEMS[key]) {
      const firstOfType = Object.keys(ITEMS).find((k) => k.startsWith(`${type}:`));
      key = firstOfType || 'news:colony-2-launch';
    }

    const item = ITEMS[key];
    const [resolvedType, resolvedId] = key.split(':');
    const cfg = TYPE_CONFIG[resolvedType] || TYPE_CONFIG.news;

    document.title = `${item.title} | Freelancer's Colony`;

    document.getElementById('detailBreadcrumbs').innerHTML =
      `<a href="../index.html">Home</a> <i class="fas fa-chevron-right"></i> ` +
      `<a href="${cfg.backUrl}">${cfg.backText}</a> <i class="fas fa-chevron-right"></i> ` +
      `<span>${item.title}</span>`;

    const metaParts = [
      `<span class="post-category orange-text">${item.category}</span>`,
      item.date ? `<span class="post-date"><i class="far fa-calendar"></i> ${item.date}</span>` : '',
      item.metaExtra ? `<span class="post-reading-time"><i class="far fa-clock"></i> ${item.metaExtra}</span>` : '',
      item.rating ? `<span class="post-reading-time"><i class="fas fa-star orange-text"></i> ${item.rating}</span>` : ''
    ].filter(Boolean);
    document.getElementById('detailMeta').innerHTML = metaParts.join('');

    document.getElementById('detailTitle').textContent = item.title;
    document.getElementById('detailLead').textContent = item.lead;

    const featuredWrap = document.getElementById('detailFeaturedWrap');
    const featuredImg = document.getElementById('detailImage');
    const featuredCaption = document.getElementById('detailCaption');
    featuredWrap.style.display = 'block';
    featuredImg.src = item.image || '../image/20250705_210915.png';
    featuredImg.alt = item.title;
    featuredCaption.textContent = `${cfg.label} — ${item.title}`;

    const bodyEl = document.getElementById('detailBody');
    let html = '';

    if (item.price) {
      html += `
        <div class="tool-card detail-price-card">
          <div>
            <span class="detail-price-label">Price</span>
            <span class="detail-price-value">${item.price}</span>
            ${item.originalPrice ? `<span class="detail-original-price">${item.originalPrice}</span>` : ''}
            ${item.discount ? `<span class="detail-discount-badge">${item.discount}</span>` : ''}
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn" id="primaryActionBtn">${item.ctaText || 'Get Access'}</button>
            <a href="${cfg.backUrl}" class="btn btn-outline">Back to ${cfg.backText}</a>
          </div>
        </div>`;
    }

    if (item.highlights && item.highlights.length) {
      html += `<div class="stats-box">` +
        item.highlights.map((h) => `<div class="stats-item"><h3>${h.value}</h3><p>${h.label}</p></div>`).join('') +
        `</div>`;
    }

    (item.sections || []).forEach((sec) => {
      if (sec.heading) html += `<h2>${sec.heading}</h2>`;
      (sec.paragraphs || []).forEach((p) => { html += `<p>${p}</p>`; });
      if (sec.bullets && sec.bullets.length) {
        html += `<ul>${sec.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`;
      }
    });

    if (item.quote) {
      html += `<blockquote>"${item.quote.text}"<cite>— ${item.quote.author}</cite></blockquote>`;
    }

    if (item.tip) {
      html += `
        <div class="tip-box">
          <div class="tip-icon"><i class="fas fa-lightbulb"></i></div>
          <div class="tip-content">
            <h3>${item.tip.title}</h3>
            <p style="margin-bottom:0;">${item.tip.text}</p>
          </div>
        </div>`;
    }

    if (!item.price && (item.ctaUrl || item.actionType)) {
      html += `
        <div class="cta-box">
          <h3>Next Step</h3>
          <p>Ready to put "${item.title}" into action?</p>
          <div class="cta-buttons">
            ${item.ctaUrl
              ? `<a href="${item.ctaUrl}" class="btn">${item.ctaText}</a>`
              : `<button type="button" class="btn" id="primaryActionBtn">${item.ctaText || 'Open Now'}</button>`}
            <a href="${cfg.backUrl}" class="btn btn-outline">Back to ${cfg.backText}</a>
          </div>
        </div>`;
    }

    html += `<div id="detailActionStatus"></div>`;
    bodyEl.innerHTML = html;

    if (item.interactiveTool) {
      renderInteractiveTool(item.interactiveTool, bodyEl);
    }

    const actionBtn = document.getElementById('primaryActionBtn');
    if (actionBtn) {
      actionBtn.addEventListener('click', () => {
        const statusEl = document.getElementById('detailActionStatus');
        if (item.actionType === 'cart') {
          const cart = getCart();
          const existing = cart.find((c) => c.id === resolvedId);
          if (existing) {
            existing.qty = (existing.qty || 1) + 1;
          } else {
            cart.push({ id: resolvedId, title: item.title, price: item.price, qty: 1 });
          }
          saveCart(cart);
          showNotice(statusEl, `"${item.title}" was added to your cart. <a href="detail.html?type=cart" class="orange-text" style="font-weight:600;">View Cart & Checkout</a>`);
        } else if (item.actionType === 'enroll') {
          showNotice(statusEl, `You are registered for <strong>${item.title}</strong>! Your syllabus and access link have been queued for delivery.`);
        } else if (item.actionType === 'register') {
          showNotice(statusEl, `Your seat for <strong>${item.title}</strong> is reserved! Check your email for the calendar invite and meeting link.`);
        } else if (item.actionType === 'watch') {
          showNotice(statusEl, `Now streaming <strong>${item.title}</strong> (${item.metaExtra}). Use the chapters above to jump directly to key takeaways.`);
        } else if (item.actionType === 'podcast') {
          showNotice(statusEl, `Audio stream ready for <strong>${item.title}</strong> (${item.metaExtra}). Show notes and key takeaways are listed above.`);
        } else if (item.actionType === 'download') {
          showNotice(statusEl, `Preparing <strong>${item.title}</strong> package (${item.metaExtra}). Covered under our <a href="licensing.html" class="orange-text">Standard Resource License</a>.`);
        }
      });
    }

    // Tags
    const tagsEl = document.getElementById('detailTags');
    tagsEl.innerHTML = `<span>Tags:</span>` + (item.tags || [cfg.badge]).map((t) => `<a href="${cfg.backUrl}">${t}</a>`).join('');

    // Social sharing bar
    setupDetailSharing(item);

    // Author card
    document.getElementById('authorBioName').textContent = AUTHOR.name;
    document.getElementById('authorBioText').textContent = AUTHOR.bio;

    renderRelated(resolvedType, key);
  }

  function copyShareText(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text);
    }
    return new Promise((resolve, reject) => {
      try {
        const helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', 'true');
        helper.style.position = 'fixed';
        helper.style.left = '-9999px';
        document.body.appendChild(helper);
        helper.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(helper);
        if (ok) resolve();
        else reject(new Error('Clipboard copy unsupported'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function setupDetailSharing(item) {
    const sharingSection = document.getElementById('detailSharingSection');
    const linksContainer = document.getElementById('detailShareLinks');
    const feedbackEl = document.getElementById('detailShareFeedback');
    if (!sharingSection || !linksContainer) return;

    sharingSection.style.display = '';
    const shareUrl = window.location.href;
    const shareTitle = `${item.title} | Freelancer's Colony`;
    const shareSummary = item.lead ? `${item.title} — ${item.lead}` : item.title;

    const encodedUrl = encodeURIComponent(shareUrl);
    const encodedTitle = encodeURIComponent(shareTitle);
    const encodedSummary = encodeURIComponent(shareSummary);

    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${shareTitle} ${shareUrl}`)}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
      reddit: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
      pinterest: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedSummary}`,
      email: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(`${shareSummary}\n\nRead full details: ${shareUrl}`)}`
    };

    const setShareFeedback = (msg) => {
      if (!feedbackEl) return;
      feedbackEl.textContent = msg;
      feedbackEl.classList.add('visible');
    };

    Object.entries(shareUrls).forEach(([platform, href]) => {
      const anchor = linksContainer.querySelector(`[data-platform="${platform}"]`);
      if (anchor) anchor.setAttribute('href', href);
    });

    const instagramLink = linksContainer.querySelector('[data-platform="instagram"]');
    if (instagramLink) {
      instagramLink.onclick = () => {
        copyShareText(`${shareTitle}\n${shareUrl}`)
          .then(() => setShareFeedback('Post link copied! Paste it into your Instagram caption, Story link, or Bio.'))
          .catch(() => setShareFeedback('Opening Instagram — copy the page link from your browser bar to share.'));
      };
    }

    const youtubeLink = linksContainer.querySelector('[data-platform="youtube"]');
    if (youtubeLink) {
      youtubeLink.onclick = () => {
        copyShareText(`${shareTitle}\n${shareUrl}`)
          .then(() => setShareFeedback('Post link copied! Paste it into your YouTube Community post or video description.'))
          .catch(() => setShareFeedback('Opening YouTube — copy the page link from your browser bar to share.'));
      };
    }

    const copyBtn = document.getElementById('copyShareLinkBtn');
    if (copyBtn) {
      copyBtn.onclick = () => {
        copyShareText(shareUrl)
          .then(() => setShareFeedback('Post link copied to clipboard!'))
          .catch(() => setShareFeedback('Could not access clipboard automatically. Please copy the URL from your address bar.'));
      };
    }

    const nativeBtn = document.getElementById('nativeShareBtn');
    if (nativeBtn) {
      nativeBtn.onclick = async () => {
        if (typeof navigator.share === 'function') {
          try {
            await navigator.share({
              title: shareTitle,
              text: shareSummary,
              url: shareUrl
            });
            setShareFeedback('Thanks for sharing this post!');
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        copyShareText(shareUrl)
          .then(() => setShareFeedback('Link copied! Share it anywhere you connect with freelancers.'))
          .catch(() => setShareFeedback('Copy the URL from your browser address bar to share anywhere.'));
      };
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    renderDetail();

    window.addEventListener('fc-cart-updated', () => {
      const { type } = parseParams();
      if (type === 'cart') {
        renderCartPage();
      }
    });

    // Comment form handling
    const commentForm = document.getElementById('detailCommentForm');
    const commentsList = document.getElementById('detailCommentsList');
    if (commentsList) {
      commentsList.addEventListener('click', (e) => {
        const btn = e.target.closest('.comment-action-btn');
        if (!btn) return;
        const countEl = btn.querySelector('.like-count');
        const iconEl = btn.querySelector('i');
        const isLiked = btn.getAttribute('aria-pressed') === 'true';
        const current = parseInt(countEl ? countEl.textContent || '0' : '0', 10) || 0;
        btn.setAttribute('aria-pressed', isLiked ? 'false' : 'true');
        btn.classList.toggle('liked', !isLiked);
        if (countEl) countEl.textContent = String(isLiked ? Math.max(0, current - 1) : current + 1);
        if (iconEl) {
          iconEl.classList.toggle('far', isLiked);
          iconEl.classList.toggle('fas', !isLiked);
        }
      });
    }

    if (commentForm && commentsList) {
      commentForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('commentName').value.trim();
        const text = document.getElementById('commentText').value.trim();
        if (!name || !text) return;

        const currentUser = window.FC_FIREBASE && window.FC_FIREBASE.getCurrentUser
          ? window.FC_FIREBASE.getCurrentUser()
          : null;
        const memberHref = window.FC_GET_MEMBER_URL
          ? window.FC_GET_MEMBER_URL(currentUser && currentUser.uid ? currentUser.uid : '', name)
          : `member.html?name=${encodeURIComponent(name)}`;

        const initials = name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0].toUpperCase())
          .join('') || 'FC';

        const commentEl = document.createElement('article');
        commentEl.className = 'comment';
        commentEl.innerHTML = `
          <div class="comment-author">
            <a class="comment-avatar-link" href="#">
              <span class="comment-avatar-badge" aria-hidden="true"></span>
            </a>
            <div class="comment-author-meta">
              <div class="comment-name-row">
                <h4><a class="comment-author-link" href="#"></a></h4>
                <span class="comment-role-pill">Community Member</span>
              </div>
              <span class="comment-date"><i class="far fa-clock" aria-hidden="true"></i> Just now</span>
            </div>
          </div>
          <div class="comment-content"><p></p></div>
          <div class="comment-actions">
            <button type="button" class="comment-action-btn like-link" aria-pressed="false">
              <i class="far fa-thumbs-up" aria-hidden="true"></i>
              <span>Helpful</span>
              <span class="like-count">0</span>
            </button>
          </div>
        `;
        const avLink = commentEl.querySelector('.comment-avatar-link');
        const nameLink = commentEl.querySelector('.comment-author-link');
        if (avLink) {
          avLink.href = memberHref;
          avLink.setAttribute('aria-label', `View ${name}'s portfolio`);
        }
        if (nameLink) {
          nameLink.href = memberHref;
          nameLink.textContent = name;
        }
        commentEl.querySelector('.comment-avatar-badge').textContent = initials;
        commentEl.querySelector('.comment-content p').textContent = text;
        commentsList.prepend(commentEl);
        commentForm.reset();
      });
    }
  });
})();
