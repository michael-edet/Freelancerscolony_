// Apply saved theme immediately to avoid flash between page loads
(function applyInitialTheme() {
  try {
    const saved = localStorage.getItem('fc_theme');
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);
  } catch {
    document.documentElement.setAttribute('data-theme', 'light');
  }
})();

document.addEventListener('DOMContentLoaded', function() {
  // Mobile Menu Display Toggle (#mobileMenu and .mobile-menu)
  const menuIcon = document.getElementById('menuIcon') || document.querySelector('.menu-icon');
  const mobileMenus = Array.from(document.querySelectorAll('#mobileMenu, .mobile-menu'));
  const mobileMenu = document.getElementById('mobileMenu') || mobileMenus[0] || null;
  const MOBILE_BREAKPOINT = 1024;

  function setMobileMenuDisplay(isOpen) {
    mobileMenus.forEach(menu => {
      menu.classList.toggle('active', isOpen);
      menu.style.display = isOpen ? 'block' : 'none';
      menu.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
    });

    if (menuIcon) {
      menuIcon.classList.toggle('active', isOpen);
      menuIcon.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      menuIcon.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      const iconEl = menuIcon.querySelector('i');
      if (iconEl) {
        iconEl.classList.toggle('fa-bars', !isOpen);
        iconEl.classList.toggle('fa-times', isOpen);
      }
    }
  }

  if (menuIcon && mobileMenu && !menuIcon.dataset.mobileMenuBound) {
    menuIcon.dataset.mobileMenuBound = 'true';
    menuIcon.setAttribute('role', 'button');
    menuIcon.setAttribute('tabindex', '0');
    setMobileMenuDisplay(false);

    const toggleMobileMenu = function(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      const isOpen = mobileMenu.classList.contains('active') || mobileMenu.style.display === 'block';
      setMobileMenuDisplay(!isOpen);
    };

    menuIcon.addEventListener('click', toggleMobileMenu);
    menuIcon.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        toggleMobileMenu(e);
      }
    });

    mobileMenus.forEach(menu => {
      menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', function() {
          setMobileMenuDisplay(false);
        });
      });
    });

    document.addEventListener('click', function(e) {
      if (mobileMenu.classList.contains('active') || mobileMenu.style.display === 'block') {
        const clickedInsideMenu = mobileMenus.some(menu => menu.contains(e.target));
        if (!clickedInsideMenu && !menuIcon.contains(e.target)) {
          setMobileMenuDisplay(false);
        }
      }
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && (mobileMenu.classList.contains('active') || mobileMenu.style.display === 'block')) {
        setMobileMenuDisplay(false);
      }
    });

    window.addEventListener('resize', function() {
      if (window.innerWidth > MOBILE_BREAKPOINT) {
        setMobileMenuDisplay(false);
      }
    });
  }

  // Header scroll effect
  const header = document.querySelector('.fixed-header');
  if (header) {
    const updateHeaderScroll = function() {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };
    updateHeaderScroll();
    window.addEventListener('scroll', updateHeaderScroll, { passive: true });
  }

  // Education Hub Tabs (used on index.html)
  const tabBtns = document.querySelectorAll('.education .tab-btn');
  const tabContents = document.querySelectorAll('.education .tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));

      this.classList.add('active');
      const tabId = this.getAttribute('data-tab');
      const target = document.getElementById(tabId);
      if (target) target.classList.add('active');
    });
  });

  // Content Creation Tabs (used on index.html)
  const contentTabBtns = document.querySelectorAll('.content-tab-btn');
  const contentTabContents = document.querySelectorAll('.content-tab-content');

  contentTabBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      contentTabBtns.forEach(b => b.classList.remove('active'));
      contentTabContents.forEach(content => content.classList.remove('active'));

      this.classList.add('active');
      const tabId = this.getAttribute('data-content-tab');
      const target = document.getElementById(tabId);
      if (target) target.classList.add('active');
    });
  });

  // Smooth Scrolling for Anchor Links (guard against bare "#")
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#' || targetId.length < 2) return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });

  // Set current year in footer
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // Sync cart count across pages
  try {
    const cart = JSON.parse(localStorage.getItem('fc_cart') || '[]');
    const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = String(count);
    });
  } catch {
    // ignore storage errors
  }

  // Newsletter Form Submission
  document.querySelectorAll('.newsletter-form').forEach(newsletterForm => {
    newsletterForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const emailInput = this.querySelector('input[type="email"]');
      let msg = this.parentElement.querySelector('.newsletter-feedback');
      if (!msg) {
        msg = document.createElement('p');
        msg.className = 'newsletter-feedback';
        msg.style.marginTop = '12px';
        msg.style.color = '#FF6B00';
        msg.style.fontWeight = '600';
        this.insertAdjacentElement('afterend', msg);
      }
      msg.textContent = 'Thank you for subscribing to our newsletter!';
      if (emailInput) emailInput.value = '';
    });
  });

  // Global Site-Wide Search Functionality
  (function initGlobalSearch() {
    const inHtmlFolder = /\/html\/[^/]*$/i.test(window.location.pathname);
    const toPageUrl = (p) => {
      if (p === 'index.html' || p.startsWith('index.html#')) {
        return inHtmlFolder ? '../' + p : p;
      }
      return (inHtmlFolder ? '' : 'html/') + p;
    };
    const toDetailUrl = (type, id) => (inHtmlFolder ? '' : 'html/') + 'detail.html?type=' + encodeURIComponent(type) + '&id=' + encodeURIComponent(id);

    const SITE_PAGES = [
      { t: "Home — Freelancer's Colony", g: 'Pages & Support', b: 'Page', c: 'Main Landing Page', d: 'Overview of resources, digital store, education hub, content creation, community, and Michael Edet.', k: 'home main index overview stats', url: toPageUrl('index.html') },
      { t: "About — Freelancer's Colony & Michael Edet", g: 'Pages & Support', b: 'Page', c: 'About & Founder Profile', d: 'Learn about Freelancer\'s Colony, our mission, and founder Michael Edet — professional freelancer and instructor.', k: 'about instructor bio founder michael edet mission story', url: toPageUrl('about.html') },
      { t: 'Freelancer Resources Library', g: 'Pages & Support', b: 'Page', c: 'Templates, Guides & Tools', d: 'Free and premium templates, rate calculator, timeline generator, checklists, and eBooks.', k: 'resources library templates guides tools checklists', url: toPageUrl('resources.html') },
      { t: 'Digital Product Store', g: 'Pages & Support', b: 'Page', c: 'eBooks, Systems & Bundles', d: 'Shop digital bundles, systems, toolkits, design packs, and marketing templates.', k: 'store shop digital products buy bundles', url: toPageUrl('digital-product-store.html') },
      { t: 'Shopping Cart & Checkout', g: 'Pages & Support', b: 'Page', c: 'Store Cart', d: 'Review added digital products, update quantities, or clear your cart.', k: 'cart checkout bag order summary', url: toDetailUrl('cart', 'shopping-cart') },
      { t: 'Education Hub', g: 'Pages & Support', b: 'Page', c: 'Courses, Tutorials & Workshops', d: 'Structured courses, step-by-step video tutorials, and interactive live workshops for freelancers.', k: 'education hub learn courses tutorials workshops', url: toPageUrl('education-hubb.html') },
      { t: 'Content Creation Hub', g: 'Pages & Support', b: 'Page', c: 'Blog, Videos & Podcasts', d: 'Read in-depth freelance articles, watch video lessons, and listen to podcast episodes.', k: 'content creation blog articles videos podcasts', url: toPageUrl('content-creationn.html') },
      { t: 'News & Platform Updates', g: 'Pages & Support', b: 'Page', c: 'Announcements & Events', d: 'Latest announcements, product releases, meetups, and community partnerships.', k: 'news updates announcements events', url: toPageUrl('news.html') },
      { t: 'Freelancer Community', g: 'Pages & Support', b: 'Page', c: 'WhatsApp, Discord, Telegram & Social', d: 'Join thousands of freelancers across WhatsApp, Telegram, Discord, LinkedIn, and social platforms.', k: 'community networking whatsapp telegram discord linkedin forum', url: toPageUrl('community.html') },
      { t: 'Frequently Asked Questions (FAQs)', g: 'Pages & Support', b: 'Support', c: 'Support • Answers', d: 'Answers to common questions about memberships, digital downloads, education tracks, and services.', k: 'faqs questions help support answers', url: toPageUrl('faqs.html') },
      { t: 'Help Center', g: 'Pages & Support', b: 'Support', c: 'Support • Guides & Troubleshooting', d: 'Searchable troubleshooting guides for orders, downloads, courses, licensing, and accounts.', k: 'help center troubleshooting support guides', url: toPageUrl('help-center.html') },
      { t: 'Contact Us', g: 'Pages & Support', b: 'Support', c: 'Support • Direct Inquiry', d: 'Send a message to our support team or inquire about Extra Services and agency licensing.', k: 'contact email phone inquiry support message', url: toPageUrl('contact.html') },
      { t: 'Privacy Policy', g: 'Pages & Support', b: 'Support', c: 'Legal & Privacy', d: 'How Freelancer\'s Colony collects, uses, and protects your personal information.', k: 'privacy policy data security cookies legal', url: toPageUrl('privacy-policy.html') },
      { t: 'Terms of Service', g: 'Pages & Support', b: 'Support', c: 'Legal • Terms', d: 'Terms governing use of Freelancer\'s Colony website, courses, digital products, and services.', k: 'terms of service tos agreement rules legal', url: toPageUrl('terms-of-service.html') },
      { t: 'Refund Policy', g: 'Pages & Support', b: 'Support', c: 'Legal • Refunds', d: 'Refund eligibility and timelines for digital products, video courses, workshops, and Extra Services.', k: 'refund policy returns guarantee billing', url: toPageUrl('refund-policy.html') },
      { t: 'Licensing Terms', g: 'Pages & Support', b: 'Support', c: 'Legal • Usage Rights', d: 'Solo Freelancer and Agency Multi-Seat usage rights for templates, bundles, and code packs.', k: 'licensing license commercial client rights legal', url: toPageUrl('licensing.html') }
    ];

    const CATALOG_ITEMS = [
      { t: "Freelancer's Colony 2.0 Platform Launch", g: 'News', b: 'News', c: 'Platform Update', d: "We're excited to announce the launch of our completely redesigned platform with new features, unified navigation, and an improved learning experience for independent professionals worldwide.", k: 'Platform Update Freelancers Colony Release 2.0 Community', type: 'news', id: 'colony-2-launch' },
      { t: 'New Course: Advanced React for Freelancers', g: 'News', b: 'News', c: 'Platform Update', d: 'Our latest course is now available, focusing on React architecture, client-ready delivery workflows, and performance patterns tailored for freelance developers.', k: 'React Web Development Course Launch Freelance Dev', type: 'news', id: 'advanced-react-course' },
      { t: 'Community Meetup Announcement', g: 'News', b: 'News', c: 'Event', d: 'Join us for our next virtual meetup where we discuss freelancing trends, rate benchmarking, and networking strategies with fellow independent professionals.', k: 'Community Meetup Networking Events Freelancers', type: 'news', id: 'community-meetup' },
      { t: 'New Partnership With Tech Giant', g: 'News', b: 'News', c: 'Partnership', d: "Freelancer's Colony partners with a major technology provider to bring discounted cloud tooling, design software perks, and verified learning tracks to our community.", k: 'Partnership Member Perks Tools', type: 'news', id: 'tech-partnership' },
      { t: 'New Pricing Structure for Premium Members', g: 'News', b: 'News', c: 'Announcement', d: "We've updated our pricing to offer more flexible, transparent options for freelancers at every stage of their career—from starter toolkits to full blueprint bundles.", k: 'Pricing Store Announcement', type: 'news', id: 'pricing-structure' },
      { t: 'Mobile App Now Available', g: 'News', b: 'News', c: 'Platform Update', d: "Access Freelancer's Colony on the go with our mobile companion experience, designed for reviewing tutorials, podcast episodes, and community threads anywhere.", k: 'Mobile Platform Update Productivity', type: 'news', id: 'mobile-app-launch' },
      { t: 'Live Q&A Session with Michael Edet', g: 'News', b: 'News', c: 'Event', d: 'Join our founder for an interactive Q&A session covering client acquisition, proposal teardowns, pricing objections, and sustainable solo workflows.', k: 'Live Q&A Michael Edet Mentorship', type: 'news', id: 'live-qa-michael' },
      { t: 'Freelance Business Blueprint', g: 'Products', b: 'Product', c: 'Bestseller • Digital Bundle', d: 'A complete end-to-end operating system for setting up, legalizing, pricing, and scaling your freelance business from your first client to steady retainers.', k: 'Business System Templates Finance Bestseller', type: 'product', id: 'freelance-business-blueprint' },
      { t: 'Client Acquisition System', g: 'Products', b: 'Product', c: 'New • Growth System', d: 'Build a predictable client pipeline without relying solely on race-to-the-bottom bidding platforms.', k: 'Client Acquisition Outreach CRM Marketing', type: 'product', id: 'client-acquisition-system' },
      { t: 'Portfolio Power Pack', g: 'Products', b: 'Product', c: 'Limited • Design & Portfolio', d: 'Showcase your freelance work like a senior studio with battle-tested case study frameworks, testimonial prompts, and responsive portfolio layouts.', k: 'Portfolio Case Studies UI/UX Branding', type: 'product', id: 'portfolio-power-pack' },
      { t: 'Freelance Finance Mastery', g: 'Products', b: 'Product', c: 'Finance & Tax', d: 'Take control of irregular freelance income with clear cash-flow buckets, quarterly tax buffers, and retainer forecasting.', k: 'Finance Bookkeeping Pricing Taxes', type: 'product', id: 'freelance-finance-mastery' },
      { t: "Content Creator's Toolkit", g: 'Products', b: 'Product', c: 'New • Content Creation', d: 'Plan, batch, and publish high-performing content across YouTube, blogs, podcasts, and social channels without creative burnout.', k: 'Content Creation Social Media Video Newsletter', type: 'product', id: 'content-creators-toolkit' },
      { t: 'Time Management System', g: 'Products', b: 'Product', c: 'Productivity', d: 'Manage multiple client deadlines, deep-work sprints, and admin tasks smoothly without working late every night.', k: 'Productivity Time Management Workflow', type: 'product', id: 'time-management-system' },
      { t: 'Social Media Growth Pack', g: 'Products', b: 'Product', c: 'Bestseller • Marketing', d: 'Turn social followers into inbound client leads with repeatable content pillars, engagement routines, and analytics tracking.', k: 'Social Media Growth Personal Brand', type: 'product', id: 'social-media-growth-pack' },
      { t: 'Email Marketing Templates', g: 'Products', b: 'Product', c: 'Marketing & Copywriting', d: 'Ready-to-customize outreach, newsletter welcome sequences, and client re-engagement emails that drive replies and bookings.', k: 'Email Marketing Copywriting Templates', type: 'product', id: 'email-marketing-templates' },
      { t: 'Music Promotion Playbook', g: 'Products', b: 'Product', c: 'New • Music Marketing', d: 'A complete release blueprint for independent artists and music marketers covering playlist pitching, short-form video hooks, and ad targeting.', k: 'Music Promotion Artist Growth Marketing', type: 'product', id: 'music-promotion-playbook' },
      { t: "Freelancer's Starter Kit", g: 'Products', b: 'Product', c: 'Starter Bundle', d: 'Everything a new freelancer needs in week one: contract templates, invoice sheets, portfolio outline, and first-client outreach scripts.', k: 'Starter Kit Templates Freelancing', type: 'product', id: 'freelancers-starter-kit' },
      { t: 'Advanced Web Dev Course', g: 'Products', b: 'Product', c: 'Course Bundle', d: 'Master modern full-stack web development with production client workflows, clean API design, and responsive UI engineering.', k: 'Web Development Course Code', type: 'product', id: 'advanced-web-dev-course' },
      { t: 'UI/UX Design Bundle', g: 'Products', b: 'Product', c: 'Design Bundle', d: 'Speed up your UI/UX client projects with reusable wireframes, component libraries, and usability testing checklists.', k: 'UI/UX Design Figma', type: 'product', id: 'ui-ux-design-bundle' },
      { t: 'Client Pipeline System', g: 'Products', b: 'Product', c: 'Premium Resource', d: 'Everything you need to build a consistent client pipeline, including email templates, outreach scripts, and CRM setup guides.', k: 'Pipeline CRM Outreach', type: 'product', id: 'client-pipeline-system' },
      { t: 'Freelancing Masterclass', g: 'Education', b: 'Course', c: 'Freelancing • Course', d: 'Learn how to build a sustainable, profitable freelancing career from scratch—covering positioning, proposals, pricing, contracts, and repeat clients.', k: 'Freelancing Masterclass Career', type: 'course', id: 'freelancing-masterclass' },
      { t: 'Web Development Bootcamp', g: 'Education', b: 'Course', c: 'Development • Course', d: 'Complete guide to modern web development technologies from semantic HTML5 and responsive CSS to interactive JavaScript and deployment.', k: 'HTML/CSS JavaScript Web Development', type: 'course', id: 'web-dev-bootcamp' },
      { t: 'Content Creation Pro', g: 'Education', b: 'Course', c: 'Content • Course', d: 'Master written, video, and audio content creation for brands and personal channels—from ideation and scripting to distribution and monetization.', k: 'Content Creation Video Copywriting', type: 'course', id: 'content-creation-pro' },
      { t: 'UI/UX Design Fundamentals', g: 'Education', b: 'Course', c: 'Design • Course', d: 'Learn the core principles of user research, wireframing, visual hierarchy, typography, and interactive prototyping for web and mobile products.', k: 'UI/UX Design Prototyping', type: 'course', id: 'ui-ux-fundamentals' },
      { t: 'Digital Marketing Strategy', g: 'Education', b: 'Course', c: 'Marketing • Course', d: 'Develop measurable digital marketing campaigns for freelance clients across search, social, email funnels, and analytics reporting.', k: 'Digital Marketing Analytics Campaigns', type: 'course', id: 'digital-marketing-strategy' },
      { t: 'Freelance Finance Management', g: 'Education', b: 'Course', c: 'Business • Course', d: 'Manage invoicing, taxes, cash flow, and multi-client budgets cleanly as an independent professional.', k: 'Finance Business Tax', type: 'course', id: 'freelance-finance-management' },
      { t: 'Getting Your First Client', g: 'Education', b: 'Tutorial', c: 'Freelancing • Tutorial', d: 'Step-by-step walkthrough of how to turn an initial skill set into your very first paid freelance engagement without underpricing.', k: 'First Client Tutorial Outreach', type: 'tutorial', id: 'first-client' },
      { t: 'Setting Up Your Portfolio', g: 'Education', b: 'Tutorial', c: 'Portfolio • Tutorial', d: 'Structure your portfolio homepage and project pages so prospective clients immediately understand what you do and how to hire you.', k: 'Portfolio Personal Brand Tutorial', type: 'tutorial', id: 'portfolio-setup' },
      { t: 'Pricing Your Services', g: 'Education', b: 'Tutorial', c: 'Business • Tutorial', d: 'Compare hourly billing, fixed-scope project pricing, and value-based retainers so you can quote every opportunity accurately.', k: 'Pricing Proposals Business', type: 'tutorial', id: 'pricing-services' },
      { t: 'Building a Personal Website', g: 'Education', b: 'Tutorial', c: 'Development • Tutorial', d: 'Walk through planning, structuring, and launching a fast, responsive personal website that works as a 24/7 client magnet.', k: 'Web Development Website Portfolio', type: 'tutorial', id: 'personal-website' },
      { t: 'Social Media for Freelancers', g: 'Education', b: 'Tutorial', c: 'Marketing • Tutorial', d: 'Use LinkedIn, X, and Instagram consistently in just 30 minutes a day to attract inbound freelance inquiries.', k: 'Social Media Marketing Lead Gen', type: 'tutorial', id: 'social-media-freelancers' },
      { t: 'Time Management Techniques', g: 'Education', b: 'Tutorial', c: 'Productivity • Tutorial', d: 'Practical time-blocking and batching routines for balancing client deliverables, admin work, and skill development.', k: 'Productivity Time Management', type: 'tutorial', id: 'time-management-techniques' },
      { t: 'Freelancer Finance Workshop', g: 'Education', b: 'Workshop', c: 'Finance • Live Workshop', d: 'A hands-on live session on building a clean freelance bookkeeping routine, tax buffer system, and predictable monthly cash flow.', k: 'Workshop Finance Live Session', type: 'workshop', id: 'finance-workshop' },
      { t: 'Client Communication Mastery', g: 'Education', b: 'Workshop', c: 'Communication • Live Workshop', d: 'Master expectation setting, status updates, revision boundaries, and persuasive project check-ins.', k: 'Communication Clients Workshop', type: 'workshop', id: 'client-communication' },
      { t: 'Productivity for Freelancers', g: 'Education', b: 'Workshop', c: 'Productivity • Live Workshop', d: 'Design your ideal weekly schedule and build friction-free project tracking habits.', k: 'Productivity Focus Workshop', type: 'workshop', id: 'productivity-freelancers' },
      { t: 'Advanced JavaScript Techniques', g: 'Education', b: 'Workshop', c: 'Development • Live Workshop', d: 'Level up your JavaScript craftsmanship with async patterns, clean state architecture, and debugging workflows.', k: 'JavaScript Development Live Coding', type: 'workshop', id: 'advanced-js' },
      { t: 'UI/UX Design Principles', g: 'Education', b: 'Workshop', c: 'Design • Live Workshop', d: 'Practical layout, typography, contrast, and usability heuristics applied to real client interfaces.', k: 'UI/UX Design Workshop', type: 'workshop', id: 'ui-ux-principles' },
      { t: 'Digital Marketing Strategies', g: 'Education', b: 'Workshop', c: 'Marketing • Live Workshop', d: 'Build an actionable digital marketing campaign from audience research to launch metrics.', k: 'Marketing Strategy Workshop', type: 'workshop', id: 'digital-marketing-workshop' },
      { t: '10 Ways to Increase Your Freelance Income', g: 'Content', b: 'Blog', c: 'Freelancing Tips', d: 'Raising your income as a freelancer does not always mean working longer hours. Often it comes down to packaging value better, choosing higher-leverage projects, and building repeat revenue.', k: 'Income Pricing Freelancing Tips Retainers', type: 'blog', id: 'increase-freelance-income' },
      { t: 'Essential Tools for Modern Web Developers', g: 'Content', b: 'Blog', c: 'Web Development', d: 'A curated stack of code editors, browser devtools, design-handoff utilities, and deployment workflows that save freelance developers hours every week.', k: 'Web Development Tools Workflow', type: 'blog', id: 'essential-web-dev-tools' },
      { t: 'Time Management for Freelancers', g: 'Content', b: 'Blog', c: 'Productivity', d: 'Without office structure, freelance days can easily blur into endless context switching. Here is how to structure your week for calm, consistent execution.', k: 'Productivity Time Blocking Focus', type: 'blog', id: 'time-management-freelancers' },
      { t: 'UI/UX Trends to Watch in 2023', g: 'Content', b: 'Blog', c: 'Design', d: 'Clean typographic hierarchy, purposeful micro-interactions, accessible contrast, and modular bento layouts continue to define high-converting digital products.', k: 'UI/UX Design Trends Accessibility', type: 'blog', id: 'ui-ux-trends-2023' },
      { t: 'Building a Personal Brand as a Freelancer', g: 'Content', b: 'Blog', c: 'Marketing', d: 'Establish your unique voice and area of authority so clients come to you pre-sold on your expertise.', k: 'Personal Brand Marketing Positioning', type: 'blog', id: 'personal-brand-freelancer' },
      { t: 'How to Handle Difficult Clients Professionally', g: 'Content', b: 'Blog', c: 'Business', d: 'Practical boundary-setting scripts and process safeguards for scope creep, vague feedback, and late payments—without burning bridges.', k: 'Client Management Boundaries Contracts', type: 'blog', id: 'difficult-clients' },
      { t: 'Freelancer Pricing Strategies', g: 'Content', b: 'Video', c: 'Tutorial • Video', d: 'Learn how to price your services competitively while ensuring you are paid fairly for the value and expertise you bring.', k: 'Pricing Video Strategy', type: 'video', id: 'pricing-strategies' },
      { t: 'Building a Personal Brand', g: 'Content', b: 'Video', c: 'Interview • Video', d: 'Candid discussion with top independent creators on turning everyday client work into compelling proof that attracts inbound leads.', k: 'Personal Brand Interview Marketing', type: 'video', id: 'personal-brand-video' },
      { t: 'Client Onboarding Process', g: 'Content', b: 'Video', c: 'Tutorial • Video', d: 'Step-by-step walkthrough of the first 48 hours after a client signs your proposal—from deposit invoice to kickoff checklist.', k: 'Onboarding Client Experience SOP', type: 'video', id: 'client-onboarding' },
      { t: 'From Side Hustle to Full-Time', g: 'Content', b: 'Video', c: 'Case Study • Video', d: 'Real case study breaking down the savings runway, client pipeline targets, and transition timeline for going full-time safely.', k: 'Case Study Full-Time Transition', type: 'video', id: 'side-hustle-fulltime' },
      { t: 'Freelancer Tax Questions Answered', g: 'Content', b: 'Video', c: 'Q&A • Video', d: 'Answers to the most common questions about deductible business expenses, invoicing records, and setting aside tax reserves.', k: 'Taxes Finance Q&A', type: 'video', id: 'tax-questions' },
      { t: 'Creating a Winning Portfolio', g: 'Content', b: 'Video', c: 'Tutorial • Video', d: 'Practical portfolio layout review showing real before-and-after improvements that double client inquiry rates.', k: 'Portfolio Design Clients', type: 'video', id: 'winning-portfolio' },
      { t: 'Episode 23: Scaling Your Freelance Business', g: 'Content', b: 'Podcast', c: 'Business • Podcast', d: 'In this episode, we discuss practical models for scaling beyond trading individual hours—including retainers, productized services, and trusted subcontractors.', k: 'Podcast Scaling Retainers', type: 'podcast', id: 'ep-23-scaling' },
      { t: 'Episode 22: Work-Life Balance for Freelancers', g: 'Content', b: 'Podcast', c: 'Work-Life Balance • Podcast', d: 'Finding sustainable rhythms between client projects, rest, and personal life when you are your own boss.', k: 'Work-Life Balance Mindset Podcast', type: 'podcast', id: 'ep-22-balance' },
      { t: 'Episode 21: Dealing With Difficult Clients', g: 'Content', b: 'Podcast', c: 'Business • Podcast', d: 'Real stories and calm scripts for handling scope creep, rushed deadlines, and communication breakdowns professionally.', k: 'Clients Communication Podcast', type: 'podcast', id: 'ep-21-clients' },
      { t: 'Episode 20: Freelancing in the Gig Economy', g: 'Content', b: 'Podcast', c: 'Interview • Podcast', d: 'An inside look at global remote opportunities, platform diversification, and standing out in competitive marketplaces.', k: 'Gig Economy Remote Work Interview', type: 'podcast', id: 'ep-20-gig-economy' },
      { t: 'Episode 19: From Failure to Freelance Success', g: 'Content', b: 'Podcast', c: 'Stories • Podcast', d: 'Honest lessons from early rejected pitches, underpriced projects, and how persistence turned mistakes into repeatable systems.', k: 'Success Story Resilience Podcast', type: 'podcast', id: 'ep-19-success' },
      { t: 'Episode 18: Freelancer Legal Questions Answered', g: 'Content', b: 'Podcast', c: 'Q&A • Podcast', d: 'Essential contract clauses every freelancer should understand: IP ownership, payment milestones, kill fees, and revision caps.', k: 'Contracts Legal Podcast', type: 'podcast', id: 'ep-18-legal' },
      { t: 'Freelance Contract Template', g: 'Resources', b: 'Resource', c: 'Template • Free Resource', d: 'Protect your freelance business and clarify project scope, milestones, revision limits, and intellectual property rights with our clean contract template.', k: 'Contract Legal Template', type: 'resource', id: 'freelance-contract-template' },
      { t: 'Invoice Template Pack', g: 'Resources', b: 'Resource', c: 'Template • Free Resource', d: '5 clean, automated invoice spreadsheet templates supporting itemized milestones, discounts, tax rates, and multi-currency formatting.', k: 'Invoices Finance Template', type: 'resource', id: 'invoice-template-pack' },
      { t: "Freelancer's Pricing Guide", g: 'Resources', b: 'Resource', c: 'Guide • Free Resource', d: 'A comprehensive pricing handbook helping you calculate profitable rates, structure tiered proposals, and handle budget conversations smoothly.', k: 'Pricing Guide Proposals', type: 'resource', id: 'pricing-guide' },
      { t: 'Client Acquisition Playbook', g: 'Resources', b: 'Resource', c: 'Guide • Free Resource', d: 'Step-by-step strategies to attract high-quality clients through warm referrals, optimized profiles, and personalized outreach.', k: 'Clients Outreach Playbook', type: 'resource', id: 'client-acquisition-playbook' },
      { t: 'Freelance Rate Calculator', g: 'Resources', b: 'Resource', c: 'Web App Tool • Interactive', d: 'Calculate your recommended hourly rate and minimum project fee based on your annual income goal, monthly expenses, billable hours, and tax buffer.', k: 'Calculator Pricing Tool', type: 'resource', id: 'rate-calculator' },
      { t: 'Project Timeline Generator', g: 'Resources', b: 'Resource', c: 'Web App Tool • Interactive', d: 'Plan client deliverables cleanly by splitting any project into Discovery, Design/Build, Review, and Launch phases with automatic milestone dates.', k: 'Project Management Timeline Tool', type: 'resource', id: 'project-timeline-generator' },
      { t: 'Client Onboarding Checklist', g: 'Resources', b: 'Resource', c: 'Checklist • Free Resource', d: 'A repeatable 18-point checklist to verify signed agreements, deposits, brand assets, kickoff calls, and shared folders before starting work.', k: 'Checklist Onboarding Client Experience', type: 'resource', id: 'client-onboarding-checklist' },
      { t: 'Portfolio Review Checklist', g: 'Resources', b: 'Resource', c: 'Checklist • Free Resource', d: 'Audit your freelance website and case studies against 20 conversion criteria that help visitors become paying clients.', k: 'Portfolio Checklist Audit', type: 'resource', id: 'portfolio-review-checklist' },
      { t: 'Freelancer eBooks Library', g: 'Resources', b: 'Resource', c: 'Library • Free & Premium', d: 'Explore our curated digital library covering client psychology, pricing frameworks, web development habits, and content marketing for independents.', k: 'eBooks Library Guides', type: 'resource', id: 'ebooks-library' },
      { t: 'Music Promotion', g: 'Pages & Support', b: 'Service', c: 'Extra Service • Music Promotion', d: 'Get your music featured on curated playlists across major streaming platforms to expand your listener reach and build sustainable organic streams.', k: 'Music Promotion Playlists Streaming', type: 'service', id: 'music-promotion' },
      { t: 'Targeted Advertising', g: 'Pages & Support', b: 'Service', c: 'Extra Service • Advertising', d: 'High-converting social advertising campaigns tailored to reach listeners and fans who match your genre, aesthetic, and release goals.', k: 'Advertising Social Ads Music Marketing', type: 'service', id: 'targeted-advertising' },
      { t: 'Artist Growth', g: 'Pages & Support', b: 'Service', c: 'Extra Service • Growth Strategy', d: 'End-to-end audience growth plans combining consistent release calendars, fan engagement funnels, and detailed streaming analytics.', k: 'Artist Growth Strategy Analytics', type: 'service', id: 'artist-growth' }
    ].map(item => ({
      t: item.t,
      g: item.g,
      b: item.b,
      c: item.c,
      d: item.d,
      k: item.k,
      url: toDetailUrl(item.type, item.id)
    }));

    const ALL_SEARCH_ITEMS = [...CATALOG_ITEMS, ...SITE_PAGES];

    // Mount theme toggle & search button into navbar (beside search / menu button)
    const navbarEl = document.querySelector('.fixed-header .navbar');
    let navSearchBtn = document.getElementById('navSearchBtn');
    if (navbarEl && !navSearchBtn) {
      navSearchBtn = document.createElement('button');
      navSearchBtn.type = 'button';
      navSearchBtn.id = 'navSearchBtn';
      navSearchBtn.className = 'nav-search-btn';
      navSearchBtn.setAttribute('aria-label', 'Search entire website');
      navSearchBtn.setAttribute('title', 'Search entire website (Ctrl+K)');
      navSearchBtn.innerHTML = '<i class="fas fa-search"></i>';

      const menuIconEl = document.getElementById('menuIcon');
      if (menuIconEl && menuIconEl.parentElement === navbarEl) {
        navbarEl.insertBefore(navSearchBtn, menuIconEl);
      } else {
        navbarEl.appendChild(navSearchBtn);
      }
    }

    let navThemeBtn = document.getElementById('navThemeBtn');
    if (navbarEl && !navThemeBtn) {
      navThemeBtn = document.createElement('button');
      navThemeBtn.type = 'button';
      navThemeBtn.id = 'navThemeBtn';
      navThemeBtn.className = 'nav-theme-btn';
      navThemeBtn.innerHTML = '<i class="fas fa-moon"></i>';

      if (navSearchBtn && navSearchBtn.parentElement === navbarEl) {
        navSearchBtn.insertAdjacentElement('afterend', navThemeBtn);
      } else {
        const menuIconEl = document.getElementById('menuIcon');
        if (menuIconEl && menuIconEl.parentElement === navbarEl) {
          navbarEl.insertBefore(navThemeBtn, menuIconEl);
        } else {
          navbarEl.appendChild(navThemeBtn);
        }
      }
    }

    function syncThemeButton() {
      const currentTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      if (navThemeBtn) {
        const isDark = currentTheme === 'dark';
        navThemeBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
        navThemeBtn.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
        navThemeBtn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
        const icon = navThemeBtn.querySelector('i');
        if (icon) {
          icon.classList.toggle('fa-moon', !isDark);
          icon.classList.toggle('fa-sun', isDark);
        }
      }
    }

    syncThemeButton();
    if (navThemeBtn) {
      navThemeBtn.addEventListener('click', () => {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const nextTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', nextTheme);
        try {
          localStorage.setItem('fc_theme', nextTheme);
        } catch {
          // ignore storage errors
        }
        syncThemeButton();
      });
    }

    const mobileListEl = document.querySelector('#mobileMenu ul, .mobile-menu ul');
    let mobileSearchBtn = document.getElementById('mobileSearchBtn');
    if (mobileListEl && !mobileSearchBtn) {
      const li = document.createElement('li');
      li.className = 'mobile-menu-search-item';
      mobileSearchBtn = document.createElement('button');
      mobileSearchBtn.type = 'button';
      mobileSearchBtn.id = 'mobileSearchBtn';
      mobileSearchBtn.className = 'mobile-search-btn';
      mobileSearchBtn.innerHTML = '<i class="fas fa-search"></i> Search Entire Website';
      li.appendChild(mobileSearchBtn);
      mobileListEl.insertBefore(li, mobileListEl.firstChild);
    }

    // Create Global Search Modal
    let modal = document.getElementById('siteSearchModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'siteSearchModal';
      modal.className = 'site-search-modal';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-label', "Search Freelancer's Colony");
      modal.innerHTML = `
        <div class="site-search-dialog">
          <div class="site-search-header">
            <i class="fas fa-search"></i>
            <input type="search" id="siteSearchInput" placeholder="Search courses, products, resources, blogs, news, FAQs..." aria-label="Search entire website" autocomplete="off">
            <button type="button" id="siteSearchClear" class="site-search-clear" aria-label="Clear search">Clear</button>
            <button type="button" id="siteSearchClose" class="site-search-close" aria-label="Close search"><i class="fas fa-times"></i></button>
          </div>
          <div class="site-search-filters" id="siteSearchFilters" role="tablist" aria-label="Filter search results">
            <button type="button" class="site-search-filter active" data-group="All">All</button>
            <button type="button" class="site-search-filter" data-group="Products">Products</button>
            <button type="button" class="site-search-filter" data-group="Education">Education</button>
            <button type="button" class="site-search-filter" data-group="Content">Content</button>
            <button type="button" class="site-search-filter" data-group="Resources">Resources</button>
            <button type="button" class="site-search-filter" data-group="News">News</button>
            <button type="button" class="site-search-filter" data-group="Pages & Support">Pages &amp; Support</button>
          </div>
          <div class="site-search-meta">
            <span id="siteSearchCount">Explore all sections</span>
            <span class="site-search-hint">Arrow keys to navigate • Enter to open • Esc to close</span>
          </div>
          <div class="site-search-results" id="siteSearchResults"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    const searchInput = document.getElementById('siteSearchInput');
    const clearBtn = document.getElementById('siteSearchClear');
    const closeBtn = document.getElementById('siteSearchClose');
    const filtersWrap = document.getElementById('siteSearchFilters');
    const countEl = document.getElementById('siteSearchCount');
    const resultsEl = document.getElementById('siteSearchResults');

    let activeGroup = 'All';
    let selectedIndex = -1;

    function appendHighlightedText(parent, text, tokens) {
      if (!tokens.length) {
        parent.appendChild(document.createTextNode(text));
        return;
      }
      const escaped = tokens.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const regex = new RegExp('(' + escaped.join('|') + ')', 'gi');
      let lastIndex = 0;
      let match;
      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
          parent.appendChild(document.createTextNode(text.slice(lastIndex, match.index)));
        }
        const mark = document.createElement('mark');
        mark.textContent = match[0];
        parent.appendChild(mark);
        lastIndex = regex.lastIndex;
      }
      if (lastIndex < text.length) {
        parent.appendChild(document.createTextNode(text.slice(lastIndex)));
      }
    }

    function scoreItem(item, query, tokens) {
      if (!tokens.length) return 1;
      const titleLower = item.t.toLowerCase();
      const catLower = (item.c + ' ' + item.b).toLowerCase();
      const bodyLower = (item.d + ' ' + item.k).toLowerCase();
      const combined = titleLower + ' ' + catLower + ' ' + bodyLower;

      for (const tok of tokens) {
        if (!combined.includes(tok)) return 0;
      }

      let score = 1;
      if (titleLower === query) score += 100;
      else if (titleLower.startsWith(query)) score += 60;
      else if (titleLower.includes(query)) score += 40;
      if (catLower.includes(query)) score += 20;
      tokens.forEach(tok => {
        if (titleLower.includes(tok)) score += 15;
        if (catLower.includes(tok)) score += 6;
      });
      return score;
    }

    function renderSearchResults() {
      const raw = (searchInput ? searchInput.value : '').trim();
      const query = raw.toLowerCase();
      const tokens = query ? query.split(/\s+/).filter(Boolean) : [];

      if (clearBtn) {
        clearBtn.classList.toggle('visible', raw.length > 0);
      }

      const pool = activeGroup === 'All'
        ? ALL_SEARCH_ITEMS
        : ALL_SEARCH_ITEMS.filter(item => item.g === activeGroup);

      let matches;
      if (!tokens.length) {
        matches = activeGroup === 'All'
          ? [
              ...SITE_PAGES.slice(0, 8),
              ...CATALOG_ITEMS.filter(i => i.g === 'Products').slice(0, 3),
              ...CATALOG_ITEMS.filter(i => i.g === 'Education').slice(0, 3),
              ...CATALOG_ITEMS.filter(i => i.g === 'Resources').slice(0, 3),
              ...CATALOG_ITEMS.filter(i => i.g === 'News').slice(0, 2)
            ]
          : pool;
      } else {
        matches = pool
          .map(item => ({ item, score: scoreItem(item, query, tokens) }))
          .filter(entry => entry.score > 0)
          .sort((a, b) => b.score - a.score)
          .map(entry => entry.item);
      }

      selectedIndex = matches.length ? 0 : -1;

      if (countEl) {
        if (!tokens.length) {
          countEl.textContent = activeGroup === 'All'
            ? `Quick Access & Popular (${ALL_SEARCH_ITEMS.length} searchable items across the site)`
            : `${matches.length} items in ${activeGroup}`;
        } else {
          countEl.textContent = `${matches.length} result${matches.length === 1 ? '' : 's'} for "${raw}"${activeGroup === 'All' ? '' : ' in ' + activeGroup}`;
        }
      }

      resultsEl.innerHTML = '';

      if (!matches.length) {
        const empty = document.createElement('div');
        empty.className = 'site-search-empty';

        const icon = document.createElement('i');
        icon.className = 'fas fa-search';
        empty.appendChild(icon);

        const msg = document.createElement('p');
        msg.textContent = `No results found for "${raw}"${activeGroup === 'All' ? '' : ' in ' + activeGroup}.`;
        empty.appendChild(msg);

        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'btn btn-small btn-outline';
        resetBtn.textContent = activeGroup !== 'All' ? 'Search All Sections' : 'Clear Search';
        resetBtn.addEventListener('click', () => {
          if (activeGroup !== 'All') {
            activeGroup = 'All';
            filtersWrap.querySelectorAll('.site-search-filter').forEach(btn => {
              btn.classList.toggle('active', btn.getAttribute('data-group') === 'All');
            });
          } else if (searchInput) {
            searchInput.value = '';
          }
          renderSearchResults();
          if (searchInput) searchInput.focus();
        });
        empty.appendChild(resetBtn);
        resultsEl.appendChild(empty);
        return;
      }

      matches.slice(0, 40).forEach((item, idx) => {
        const link = document.createElement('a');
        link.href = item.url;
        link.className = 'site-search-item' + (idx === 0 ? ' selected' : '');

        const main = document.createElement('div');
        main.className = 'site-search-item-main';

        const top = document.createElement('div');
        top.className = 'site-search-item-top';

        const badge = document.createElement('span');
        badge.className = 'site-search-badge' + (['Product', 'Resource', 'Course', 'Service'].includes(item.b) ? ' orange' : '');
        badge.textContent = item.b;
        top.appendChild(badge);

        const cat = document.createElement('span');
        cat.className = 'site-search-cat';
        appendHighlightedText(cat, item.c, tokens);
        top.appendChild(cat);

        const titleEl = document.createElement('h4');
        appendHighlightedText(titleEl, item.t, tokens);

        const descEl = document.createElement('p');
        appendHighlightedText(descEl, item.d, tokens);

        main.appendChild(top);
        main.appendChild(titleEl);
        main.appendChild(descEl);

        const arrow = document.createElement('span');
        arrow.className = 'site-search-arrow';
        arrow.innerHTML = '<i class="fas fa-arrow-right"></i>';

        link.appendChild(main);
        link.appendChild(arrow);
        link.addEventListener('click', () => {
          closeSearchModal();
        });
        resultsEl.appendChild(link);
      });
    }

    function updateSelectedResult(newIdx) {
      const items = Array.from(resultsEl.querySelectorAll('.site-search-item'));
      if (!items.length) return;
      selectedIndex = ((newIdx % items.length) + items.length) % items.length;
      items.forEach((el, i) => {
        el.classList.toggle('selected', i === selectedIndex);
      });
      items[selectedIndex].scrollIntoView({ block: 'nearest' });
    }

    function openSearchModal(initialText) {
      if (typeof setMobileMenuDisplay === 'function') {
        setMobileMenuDisplay(false);
      }
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
      if (typeof initialText === 'string' && searchInput) {
        searchInput.value = initialText;
      }
      renderSearchResults();
      setTimeout(() => {
        if (searchInput) searchInput.focus();
      }, 30);
    }

    function closeSearchModal() {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }

    window.FC_OPEN_SEARCH = openSearchModal;

    if (navSearchBtn) {
      navSearchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openSearchModal();
      });
    }

    if (mobileSearchBtn) {
      mobileSearchBtn.addEventListener('click', (e) => {
        e.preventDefault();
        openSearchModal();
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener('click', closeSearchModal);
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        renderSearchResults();
        searchInput.focus();
      });
    }

    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeSearchModal();
    });

    if (filtersWrap) {
      filtersWrap.querySelectorAll('.site-search-filter').forEach(btn => {
        btn.addEventListener('click', () => {
          activeGroup = btn.getAttribute('data-group') || 'All';
          filtersWrap.querySelectorAll('.site-search-filter').forEach(b => b.classList.toggle('active', b === btn));
          renderSearchResults();
          if (searchInput) searchInput.focus();
        });
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', renderSearchResults);
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          updateSelectedResult(selectedIndex + 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          updateSelectedResult(selectedIndex - 1);
        } else if (e.key === 'Enter') {
          const activeItem = resultsEl.querySelector('.site-search-item.selected');
          if (activeItem) {
            e.preventDefault();
            closeSearchModal();
            window.location.href = activeItem.href;
          }
        }
      });
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (modal.classList.contains('active')) closeSearchModal();
        else openSearchModal();
      } else if (e.key === '/' && !modal.classList.contains('active')) {
        const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
        if (tag !== 'input' && tag !== 'textarea' && tag !== 'select' && !document.activeElement?.isContentEditable) {
          e.preventDefault();
          openSearchModal();
        }
      } else if (e.key === 'Escape' && modal.classList.contains('active')) {
        e.preventDefault();
        closeSearchModal();
      }
    });
  })();

  // Global Multi-Turn Gemini Chatbot Assistant
  (function initGeminiChatbot() {
    if (document.getElementById('fcChatbotRoot')) return;

    const STORAGE_KEY = 'fc_chat_state_v1';
    const ROLE_OPTIONS = [
      { id: 'assistant', label: 'Colony Guide', hint: 'Site navigation, resources & workflows' },
      { id: 'strategist', label: 'Freelance Strategist', hint: 'Pricing, client pitches & scope advice' },
      { id: 'quick', label: 'Quick Helper', hint: 'Fast, bite-sized answers & checklists' },
      { id: 'coach', label: 'Learning & Content Coach', hint: 'Coding lessons, tutorials & creator scripts' }
    ];

    const STARTER_PROMPTS = [
      'How should I price a freelance web project?',
      'Which templates or courses fit a mobile freelancer?',
      'Help me draft a cold client outreach message'
    ];

    let state = {
      role: 'assistant',
      messages: []
    };

    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && typeof saved === 'object') {
        if (typeof saved.role === 'string' && ROLE_OPTIONS.some(r => r.id === saved.role)) {
          state.role = saved.role;
        }
        if (Array.isArray(saved.messages)) {
          state.messages = saved.messages
            .filter(m => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
            .slice(-30);
        }
      }
    } catch {
      // ignore storage read errors
    }

    function saveState() {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
          role: state.role,
          messages: state.messages.slice(-30)
        }));
      } catch {
        // ignore storage quota errors
      }
    }

    const root = document.createElement('div');
    root.id = 'fcChatbotRoot';
    root.className = 'fc-chatbot-root';

    const fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'fcChatbotFab';
    fab.className = 'fc-chatbot-fab';
    fab.setAttribute('aria-label', 'Open Freelancer Colony AI Chat');
    fab.setAttribute('aria-expanded', 'false');
    fab.innerHTML = '<i class="fas fa-comments" aria-hidden="true"></i>';

    const panel = document.createElement('section');
    panel.id = 'fcChatbotPanel';
    panel.className = 'fc-chatbot-panel';
    panel.setAttribute('aria-label', 'Freelancer Colony Assistant');
    panel.setAttribute('aria-hidden', 'true');

    const header = document.createElement('div');
    header.className = 'fc-chatbot-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'fc-chatbot-title-wrap';
    titleWrap.innerHTML = '<span class="fc-chatbot-avatar"><i class="fas fa-sparkles" aria-hidden="true"></i></span>';

    const titleText = document.createElement('div');
    const titleH = document.createElement('h3');
    titleH.textContent = "Colony Assistant";
    const roleSubtitle = document.createElement('p');
    roleSubtitle.id = 'fcChatRoleSubtitle';
    titleText.appendChild(titleH);
    titleText.appendChild(roleSubtitle);
    titleWrap.appendChild(titleText);

    const headerActions = document.createElement('div');
    headerActions.className = 'fc-chatbot-header-actions';

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'fc-chatbot-icon-btn';
    clearBtn.title = 'Start new chat';
    clearBtn.setAttribute('aria-label', 'Start new chat');
    clearBtn.innerHTML = '<i class="fas fa-rotate-left" aria-hidden="true"></i>';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'fc-chatbot-icon-btn';
    closeBtn.title = 'Close chat';
    closeBtn.setAttribute('aria-label', 'Close chat');
    closeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';

    headerActions.appendChild(clearBtn);
    headerActions.appendChild(closeBtn);
    header.appendChild(titleWrap);
    header.appendChild(headerActions);

    const roleBar = document.createElement('div');
    roleBar.className = 'fc-chatbot-role-bar';
    const roleLabel = document.createElement('label');
    roleLabel.setAttribute('for', 'fcChatRoleSelect');
    roleLabel.textContent = 'Role:';
    const roleSelect = document.createElement('select');
    roleSelect.id = 'fcChatRoleSelect';
    ROLE_OPTIONS.forEach(opt => {
      const option = document.createElement('option');
      option.value = opt.id;
      option.textContent = opt.label;
      if (opt.id === state.role) option.selected = true;
      roleSelect.appendChild(option);
    });
    roleBar.appendChild(roleLabel);
    roleBar.appendChild(roleSelect);

    const messagesWrap = document.createElement('div');
    messagesWrap.id = 'fcChatbotMessages';
    messagesWrap.className = 'fc-chatbot-messages';
    messagesWrap.setAttribute('role', 'log');
    messagesWrap.setAttribute('aria-live', 'polite');

    const errorBanner = document.createElement('div');
    errorBanner.id = 'fcChatbotError';
    errorBanner.className = 'fc-chatbot-error';
    errorBanner.setAttribute('role', 'alert');

    const form = document.createElement('form');
    form.id = 'fcChatbotForm';
    form.className = 'fc-chatbot-form';

    const input = document.createElement('textarea');
    input.id = 'fcChatbotInput';
    input.rows = 1;
    input.maxLength = 4000;
    input.placeholder = 'Ask about pricing, templates, courses, or coding...';
    input.setAttribute('aria-label', 'Message Freelancer Colony Assistant');

    const sendBtn = document.createElement('button');
    sendBtn.type = 'submit';
    sendBtn.id = 'fcChatbotSendBtn';
    sendBtn.className = 'fc-chatbot-send';
    sendBtn.setAttribute('aria-label', 'Send message');
    sendBtn.innerHTML = '<i class="fas fa-paper-plane" aria-hidden="true"></i>';

    form.appendChild(input);
    form.appendChild(sendBtn);

    panel.appendChild(header);
    panel.appendChild(roleBar);
    panel.appendChild(messagesWrap);
    panel.appendChild(errorBanner);
    panel.appendChild(form);

    root.appendChild(panel);
    root.appendChild(fab);
    document.body.appendChild(root);

    let isLoading = false;

    function updateRoleSubtitle() {
      const current = ROLE_OPTIONS.find(r => r.id === state.role) || ROLE_OPTIONS[0];
      roleSubtitle.textContent = current.hint;
    }

    function appendFormattedText(container, text) {
      const blocks = String(text || '').split(/\n{2,}/);
      blocks.forEach((block, blockIdx) => {
        const lines = block.split('\n');
        const allBullets = lines.every(line => /^\s*[-*•]\s+/.test(line));
        if (allBullets && lines.length > 0) {
          const ul = document.createElement('ul');
          lines.forEach(line => {
            const li = document.createElement('li');
            li.textContent = line.replace(/^\s*[-*•]\s+/, '');
            ul.appendChild(li);
          });
          container.appendChild(ul);
        } else {
          const p = document.createElement('p');
          lines.forEach((line, i) => {
            if (i > 0) p.appendChild(document.createElement('br'));
            p.appendChild(document.createTextNode(line));
          });
          container.appendChild(p);
        }
        if (blockIdx === blocks.length - 1) return;
      });
    }

    function renderMessages() {
      messagesWrap.innerHTML = '';

      if (!state.messages.length && !isLoading) {
        const welcome = document.createElement('div');
        welcome.className = 'fc-chatbot-welcome';

        const intro = document.createElement('p');
        intro.textContent = "Hi! Choose a role above and ask anything about freelancing, pricing, digital kits, courses, or content creation.";
        welcome.appendChild(intro);

        const starters = document.createElement('div');
        starters.className = 'fc-chatbot-starters';
        STARTER_PROMPTS.forEach(promptText => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'fc-chatbot-starter';
          btn.textContent = promptText;
          btn.addEventListener('click', () => {
            sendChatMessage(promptText);
          });
          starters.appendChild(btn);
        });
        welcome.appendChild(starters);
        messagesWrap.appendChild(welcome);
        return;
      }

      state.messages.forEach(msg => {
        const row = document.createElement('div');
        row.className = 'fc-chatbot-msg ' + (msg.role === 'user' ? 'user' : 'model');

        const bubble = document.createElement('div');
        bubble.className = 'fc-chatbot-bubble';
        appendFormattedText(bubble, msg.text);

        if (msg.role === 'model' && msg.roleLabel) {
          const badge = document.createElement('span');
          badge.className = 'fc-chatbot-msg-role';
          badge.textContent = msg.roleLabel;
          row.appendChild(badge);
        }

        row.appendChild(bubble);
        messagesWrap.appendChild(row);
      });

      if (isLoading) {
        const loadingRow = document.createElement('div');
        loadingRow.className = 'fc-chatbot-msg model';
        const bubble = document.createElement('div');
        bubble.className = 'fc-chatbot-bubble fc-chatbot-typing';
        bubble.innerHTML = '<span></span><span></span><span></span>';
        loadingRow.appendChild(bubble);
        messagesWrap.appendChild(loadingRow);
      }

      messagesWrap.scrollTop = messagesWrap.scrollHeight;
    }

    function showChatError(msg) {
      if (!msg) {
        errorBanner.textContent = '';
        errorBanner.classList.remove('visible');
      } else {
        errorBanner.textContent = msg;
        errorBanner.classList.add('visible');
      }
    }

    function setPanelOpen(open) {
      panel.classList.toggle('open', open);
      panel.setAttribute('aria-hidden', open ? 'false' : 'true');
      fab.classList.toggle('open', open);
      fab.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        setTimeout(() => input.focus(), 40);
      }
    }

    async function sendChatMessage(rawText) {
      const text = String(rawText || '').trim();
      if (!text || isLoading) return;

      showChatError('');
      const historyToSend = state.messages.map(m => ({ role: m.role, text: m.text }));
      state.messages.push({ role: 'user', text });
      saveState();

      input.value = '';
      input.style.height = 'auto';
      isLoading = true;
      sendBtn.disabled = true;
      renderMessages();

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: historyToSend,
            role: state.role,
            pageContext: {
              title: document.title,
              path: window.location.pathname
            }
          })
        });

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Request failed (${res.status}).`);
        }
        if (!data.reply) {
          throw new Error('The assistant returned an empty reply.');
        }

        state.messages.push({
          role: 'model',
          text: data.reply,
          roleLabel: data.roleLabel || 'Colony Assistant'
        });
        saveState();
      } catch (err) {
        state.messages.pop();
        saveState();
        input.value = text;
        showChatError(err && err.message ? err.message : 'Unable to reach the assistant right now.');
      } finally {
        isLoading = false;
        sendBtn.disabled = false;
        renderMessages();
      }
    }

    fab.addEventListener('click', () => {
      setPanelOpen(!panel.classList.contains('open'));
    });

    closeBtn.addEventListener('click', () => {
      setPanelOpen(false);
    });

    clearBtn.addEventListener('click', () => {
      if (isLoading) return;
      state.messages = [];
      saveState();
      showChatError('');
      renderMessages();
    });

    roleSelect.addEventListener('change', () => {
      state.role = roleSelect.value;
      saveState();
      updateRoleSubtitle();
    });

    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 110) + 'px';
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        form.requestSubmit();
      }
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      sendChatMessage(input.value);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('open')) {
        setPanelOpen(false);
      }
    });

    updateRoleSubtitle();
    renderMessages();
  })();
});