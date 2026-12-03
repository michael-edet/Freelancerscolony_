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

// Branded Page Loader (matches Planet Play loader structure & timing, themed for light/dark)
(function initPageLoader() {
  if (document.querySelector('.fc-page-loader')) return;

  const isHtmlSubpage = /\/html\/[^/]*$/i.test(window.location.pathname);
  const LOGO_PATH = isHtmlSubpage ? '../image/20250705_210026.png' : 'image/20250705_210026.png';
  const MIN_DISPLAY_TIME = 2000;
  const MAX_DISPLAY_TIME = 5000;

  const loader = document.createElement('div');
  loader.className = 'fc-page-loader';
  loader.setAttribute('role', 'status');
  loader.setAttribute('aria-live', 'polite');
  loader.setAttribute('aria-label', "Loading Freelancer's Colony");

  const content = document.createElement('div');
  content.className = 'fc-loader-content';

  const logoContainer = document.createElement('div');
  logoContainer.className = 'fc-loader-logo-container';

  const logoImg = document.createElement('img');
  logoImg.src = LOGO_PATH;
  logoImg.alt = "Freelancer's Colony";
  logoImg.className = 'fc-loader-logo-image';
  logoContainer.appendChild(logoImg);

  const dotsWrap = document.createElement('div');
  dotsWrap.className = 'fc-loader-dots';
  for (let i = 0; i < 4; i++) {
    const dot = document.createElement('div');
    dot.className = 'fc-loader-dot';
    dotsWrap.appendChild(dot);
  }

  const loadingText = document.createElement('div');
  loadingText.className = 'fc-loader-text';
  loadingText.textContent = 'LOADING';

  content.appendChild(logoContainer);
  content.appendChild(dotsWrap);
  content.appendChild(loadingText);
  loader.appendChild(content);

  const mountLoader = () => {
    if (document.body && !loader.parentNode) {
      document.body.prepend(loader);
    }
  };

  if (document.body) {
    mountLoader();
  } else {
    document.addEventListener('DOMContentLoaded', mountLoader, { once: true });
  }

  const startTime = Date.now();
  let loaderHidden = false;

  function hideLoader() {
    if (loaderHidden) return;

    const elapsed = Date.now() - startTime;
    const remaining = MIN_DISPLAY_TIME - elapsed;

    if (remaining > 0) {
      setTimeout(hideLoader, remaining);
      return;
    }

    loaderHidden = true;
    loader.classList.add('hidden');

    setTimeout(() => {
      if (loader.parentNode) {
        loader.parentNode.removeChild(loader);
      }
    }, 500);
  }

  if (document.readyState === 'complete') {
    hideLoader();
  } else {
    window.addEventListener('load', hideLoader, { once: true });
  }

  setTimeout(hideLoader, MAX_DISPLAY_TIME);
})();

document.addEventListener('DOMContentLoaded', function() {
  // Mobile Menu Display Toggle (#mobileMenu and .mobile-menu)
  const menuIcon = document.getElementById('menuIcon') || document.querySelector('.menu-icon');
  const mobileMenus = Array.from(document.querySelectorAll('#mobileMenu, .mobile-menu'));
  const mobileMenu = document.getElementById('mobileMenu') || mobileMenus[0] || null;
  const MOBILE_BREAKPOINT = 1220;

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

  // Ensure Firebase bundle loads on every page
  const inHtmlDir = /\/html\/[^/]*$/i.test(window.location.pathname);
  const toRelativePage = (p) => {
    if (p === 'index.html' || p.startsWith('index.html#')) {
      return inHtmlDir ? '../' + p : p;
    }
    return (inHtmlDir ? '' : 'html/') + p;
  };
  window.FC_GET_MEMBER_URL = function (uid, name) {
    const cleanUid = String(uid || '').trim();
    const cleanName = String(name || '').trim();
    const qs = cleanUid
      ? 'uid=' + encodeURIComponent(cleanUid)
      : 'name=' + encodeURIComponent(cleanName || 'Michael Edet');
    return toRelativePage('member.html') + '?' + qs;
  };
  if (!window.FC_FIREBASE && !document.querySelector('script[src*="fc-firebase.js"]')) {
    const fbScript = document.createElement('script');
    fbScript.src = inHtmlDir ? '../js/fc-firebase.js' : 'js/fc-firebase.js';
    fbScript.async = true;
    document.head.appendChild(fbScript);
  }

  // Accurate Persistent Cart Store (localStorage + Firestore cloud sync)
  const CART_STORAGE_KEY = 'fc_cart';
  const CART_UID_KEY = 'fc_cart_uid';
  const CART_CLEARED_KEY = 'fc_cart_cleared_uid';

  function normalizeCartItem(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const id = String(raw.id || raw.productId || '')
      .trim()
      .replace(/[^a-zA-Z0-9_\-]/g, '-')
      .slice(0, 128);
    const title = String(raw.title || '').trim().slice(0, 200);
    const price = String(raw.price || '$0.00').trim().slice(0, 40) || '$0.00';
    const qtyNum = Math.round(Number(raw.qty) || 1);
    const qty = Math.min(99, Math.max(1, qtyNum));
    if (!id || !title) return null;
    const item = { id, title, price, qty };
    if (typeof raw.image === 'string' && raw.image.trim()) {
      item.image = raw.image.trim().slice(0, 300);
    }
    return item;
  }

  function normalizeCartArray(list) {
    const map = new Map();
    (Array.isArray(list) ? list : []).forEach(raw => {
      const clean = normalizeCartItem(raw);
      if (!clean) return;
      const existing = map.get(clean.id);
      if (existing) {
        existing.qty = Math.min(99, existing.qty + clean.qty);
        if (!existing.image && clean.image) existing.image = clean.image;
      } else {
        map.set(clean.id, clean);
      }
    });
    return Array.from(map.values());
  }

  function updateCartBadges(cart) {
    const count = (Array.isArray(cart) ? cart : []).reduce((sum, item) => sum + (Number(item.qty) || 1), 0);
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = String(count);
    });
  }

  let cartCloudSyncTimer = null;
  function scheduleCartCloudSync(cart) {
    if (cartCloudSyncTimer) clearTimeout(cartCloudSyncTimer);
    cartCloudSyncTimer = setTimeout(() => {
      const fb = window.FC_FIREBASE;
      const u = fb && fb.getCurrentUser ? fb.getCurrentUser() : null;
      if (fb && u && u.emailVerified && typeof fb.syncCartToCloud === 'function') {
        fb.syncCartToCloud(cart).catch(err => console.error('Cloud cart sync failed:', err));
      }
    }, 150);
  }

  const FC_STORE = {
    getCart() {
      try {
        const parsed = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || '[]');
        return normalizeCartArray(parsed);
      } catch {
        return [];
      }
    },
    saveCart(cart, opts = {}) {
      const normalized = normalizeCartArray(cart);
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(normalized));
        const u = window.FC_FIREBASE && window.FC_FIREBASE.getCurrentUser ? window.FC_FIREBASE.getCurrentUser() : null;
        if (u && u.emailVerified) {
          localStorage.setItem(CART_UID_KEY, u.uid);
          if (normalized.length === 0) localStorage.setItem(CART_CLEARED_KEY, u.uid);
          else localStorage.removeItem(CART_CLEARED_KEY);
        }
      } catch {
        // ignore storage errors
      }
      updateCartBadges(normalized);
      window.dispatchEvent(new CustomEvent('fc-cart-updated', { detail: { cart: normalized } }));
      if (!opts.skipCloud) {
        scheduleCartCloudSync(normalized);
      }
      return normalized;
    },
    addToCart(rawItem) {
      const clean = normalizeCartItem(rawItem);
      if (!clean) return this.getCart();
      const cart = this.getCart();
      const existing = cart.find(c => c.id === clean.id);
      if (existing) {
        existing.qty = Math.min(99, (existing.qty || 1) + (clean.qty || 1));
        if (!existing.title) existing.title = clean.title;
        if (!existing.price) existing.price = clean.price;
      } else {
        cart.push(clean);
      }
      return this.saveCart(cart);
    },
    updateQty(id, delta) {
      const cart = this.getCart();
      const idx = cart.findIndex(c => c.id === id);
      if (idx === -1) return cart;
      const nextQty = (cart[idx].qty || 1) + Number(delta || 0);
      if (nextQty <= 0) {
        cart.splice(idx, 1);
      } else {
        cart[idx].qty = Math.min(99, nextQty);
      }
      return this.saveCart(cart);
    },
    removeItem(id) {
      const cart = this.getCart().filter(c => c.id !== id);
      return this.saveCart(cart);
    },
    clearCart() {
      return this.saveCart([]);
    },
    getTotalPrice(cartOverride) {
      const list = Array.isArray(cartOverride) ? cartOverride : this.getCart();
      return list.reduce((sum, item) => {
        const unit = parseFloat(String(item.price || '0').replace(/[^0-9.]/g, '')) || 0;
        return sum + unit * (Number(item.qty) || 1);
      }, 0);
    }
  };

  window.FC_STORE = FC_STORE;
  updateCartBadges(FC_STORE.getCart());

  window.addEventListener('storage', (e) => {
    if (e.key === CART_STORAGE_KEY) {
      const updated = FC_STORE.getCart();
      updateCartBadges(updated);
      window.dispatchEvent(new CustomEvent('fc-cart-updated', { detail: { cart: updated } }));
    }
  });

  async function reconcileCartWithCloud(user) {
    if (!user || !user.emailVerified || !window.FC_FIREBASE) return;
    try {
      const cloudItems = normalizeCartArray(await window.FC_FIREBASE.loadCloudCart());
      const localItems = FC_STORE.getCart();
      const lastUid = localStorage.getItem(CART_UID_KEY) || '';
      const clearedUid = localStorage.getItem(CART_CLEARED_KEY) || '';

      if (localItems.length === 0 && cloudItems.length > 0 && clearedUid !== user.uid) {
        FC_STORE.saveCart(cloudItems, { skipCloud: true });
      } else if (localItems.length > 0 && lastUid !== user.uid) {
        // Merge guest cart items into cloud account cart on sign-in
        const merged = new Map();
        cloudItems.forEach(item => merged.set(item.id, { ...item }));
        localItems.forEach(item => {
          const prev = merged.get(item.id);
          if (prev) {
            merged.set(item.id, { ...prev, qty: Math.min(99, Math.max(prev.qty, item.qty)) });
          } else {
            merged.set(item.id, { ...item });
          }
        });
        const mergedList = Array.from(merged.values());
        FC_STORE.saveCart(mergedList, { skipCloud: true });
        await window.FC_FIREBASE.syncCartToCloud(mergedList);
      }
      localStorage.setItem(CART_UID_KEY, user.uid);
    } catch (err) {
      console.error('Cart cloud reconciliation failed:', err);
    }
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
      { t: 'Licensing Terms', g: 'Pages & Support', b: 'Support', c: 'Legal • Usage Rights', d: 'Solo Freelancer and Agency Multi-Seat usage rights for templates, bundles, and code packs.', k: 'licensing license commercial client rights legal', url: toPageUrl('licensing.html') },
      { t: 'Login / Sign Up Account', g: 'Pages & Support', b: 'Account', c: 'Member Authentication', d: 'Sign in or create a Freelancer\'s Colony account to sync your cart, AI chat history, and profile dashboard.', k: 'login sign in sign up register account google auth client freelancer', url: toPageUrl('auth.html') },
      { t: 'User Profile & Tools Dashboard', g: 'Pages & Support', b: 'Account', c: 'Profile • Tools & Saved Data', d: 'Manage your client or freelancer profile, weekly capacity, launch calculators & project tools, inspect your cart, and revisit saved AI chat sessions.', k: 'profile dashboard account tools rate calculator invoice chat history cart capacity', url: toPageUrl('profile.html') },
      { t: 'Jobs & Capacity Marketplace', g: 'Pages & Support', b: 'Page', c: 'Client Jobs • Freelancer Capacity • Directory', d: 'Post client job requests, advertise weekly freelancer capacity, submit proposals, and browse star-rated member portfolios.', k: 'marketplace jobs client requests freelancer capacity proposals hire talent directory', url: toPageUrl('marketplace.html') },
      { t: 'Direct Messages & Group Chats', g: 'Pages & Support', b: 'Page', c: '1-on-1 DMs • Role-Managed Groups', d: 'Private 1-on-1 direct threads and multi-user group rooms with admin, editor, moderator, contributor, and member roles.', k: 'messages chat dm direct group rbac roles admin editor moderator member collaboration', url: toPageUrl('messages.html') },
      { t: 'Michael Edet — Public Member Dossier & Portfolio', g: 'Pages & Support', b: 'Member', c: 'Public Portfolio • Career & Rates', d: 'Explore founder Michael Edet\'s career trajectory, shipped projects, star reviews, engineering rates, and hiring details.', k: 'member portfolio dossier career projects rate hire michael edet reviews stars', url: toPageUrl('member.html?uid=colony-team') }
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

    // Ensure Marketplace & Messages links are present in header and mobile nav across all pages
    (function ensureEcosystemNavLinks() {
      const injectLink = (listEl, label, targetPage, isActivePage) => {
        if (!listEl) return;
        const expectedHref = toRelativePage(targetPage);
        const already = Array.from(listEl.querySelectorAll('a')).some((a) => {
          const href = a.getAttribute('href') || '';
          return href.includes(targetPage);
        });
        if (already) return;

        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = expectedHref;
        link.textContent = label;
        if (isActivePage) link.className = 'active';
        li.appendChild(link);

        const communityAnchor = listEl.querySelector('a[href*="community.html"]');
        if (communityAnchor && communityAnchor.parentElement && communityAnchor.parentElement.parentElement === listEl) {
          listEl.insertBefore(li, communityAnchor.parentElement);
        } else {
          listEl.appendChild(li);
        }
      };

      const isMarketplace = /\/marketplace\.html$/i.test(window.location.pathname);
      const isMessages = /\/messages\.html$/i.test(window.location.pathname);
      const navList = document.querySelector('.fixed-header .nav-links');

      injectLink(navList, 'Marketplace', 'marketplace.html', isMarketplace);
      injectLink(navList, 'Messages', 'messages.html', isMessages);
      injectLink(mobileListEl, 'Marketplace', 'marketplace.html', isMarketplace);
      injectLink(mobileListEl, 'Messages', 'messages.html', isMessages);
    })();

    // Navbar & Mobile Menu Auth Actions (Login / Sign Up or Profile / Sign Out)
    let navAuthActions = document.getElementById('navAuthActions');
    if (navbarEl && !navAuthActions) {
      navAuthActions = document.createElement('div');
      navAuthActions.id = 'navAuthActions';
      navAuthActions.className = 'nav-auth-actions';
      const menuIconEl = document.getElementById('menuIcon');
      if (menuIconEl && menuIconEl.parentElement === navbarEl) {
        navbarEl.insertBefore(navAuthActions, menuIconEl);
      } else {
        navbarEl.appendChild(navAuthActions);
      }
    }

    let mobileAuthActions = document.getElementById('mobileAuthActions');
    if (mobileListEl && !mobileAuthActions) {
      mobileAuthActions = document.createElement('li');
      mobileAuthActions.id = 'mobileAuthActions';
      mobileAuthActions.className = 'mobile-menu-auth-item';
      mobileListEl.appendChild(mobileAuthActions);
    }

    function getUserInitials(user) {
      const name = (user && (user.displayName || user.email)) || 'FC';
      return name
        .split(/[\s@._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(p => p[0].toUpperCase())
        .join('') || 'FC';
    }

    function safeNavPhotoUrl(raw) {
      const val = String(raw || '').trim();
      if (!val) return '';
      if (
        val.startsWith('https://') ||
        val.startsWith('http://') ||
        val.startsWith('/uploads/') ||
        val.startsWith('/src/assets/') ||
        val.startsWith('/image/')
      ) {
        return val;
      }
      return '';
    }

    function renderNavbarAuth(user) {
      const isProfilePage = /\/profile\.html$/i.test(window.location.pathname);
      const isAuthPage = /\/auth\.html$/i.test(window.location.pathname);

      if (navAuthActions) {
        navAuthActions.innerHTML = '';
        if (user) {
          const profileLink = document.createElement('a');
          profileLink.href = toRelativePage('profile.html');
          profileLink.className = 'nav-profile-pill' + (isProfilePage ? ' active' : '');
          profileLink.title = 'Open Profile & Tools Dashboard';

          const avatar = document.createElement('span');
          avatar.className = 'nav-avatar-initials';
          const cleanPhoto = safeNavPhotoUrl(user.photoURL);
          if (cleanPhoto) {
            const img = document.createElement('img');
            img.src = cleanPhoto;
            img.alt = user.displayName || 'Member avatar';
            img.onerror = function () {
              avatar.textContent = getUserInitials(user);
            };
            avatar.appendChild(img);
          } else {
            avatar.textContent = getUserInitials(user);
          }

          const label = document.createElement('span');
          label.className = 'nav-profile-name';
          const firstName = (user.displayName || user.email || 'Profile').split(/\s|@/)[0];
          label.textContent = firstName.slice(0, 14);

          profileLink.appendChild(avatar);
          profileLink.appendChild(label);

          const portfolioBtn = document.createElement('a');
          portfolioBtn.href = window.FC_GET_MEMBER_URL(user.uid, user.displayName || '');
          portfolioBtn.className = 'nav-auth-btn nav-auth-outline';
          portfolioBtn.title = 'View Public Portfolio';
          portfolioBtn.setAttribute('aria-label', 'View Public Portfolio');
          portfolioBtn.innerHTML = '<i class="fas fa-id-badge" aria-hidden="true"></i>';

          const signOutBtn = document.createElement('button');
          signOutBtn.type = 'button';
          signOutBtn.className = 'nav-auth-btn nav-auth-outline';
          signOutBtn.setAttribute('aria-label', 'Sign out');
          signOutBtn.innerHTML = '<i class="fas fa-sign-out-alt" aria-hidden="true"></i> <span>Sign Out</span>';
          signOutBtn.addEventListener('click', () => {
            window.FC_FIREBASE?.signOut().catch(() => {});
          });

          navAuthActions.appendChild(profileLink);
          navAuthActions.appendChild(portfolioBtn);
          navAuthActions.appendChild(signOutBtn);
        } else {
          const loginLink = document.createElement('a');
          loginLink.href = toRelativePage('auth.html?mode=login');
          loginLink.className = 'nav-auth-btn nav-auth-outline' + (isAuthPage && !window.location.search.includes('signup') ? ' active' : '');
          loginLink.textContent = 'Login';

          const signupLink = document.createElement('a');
          signupLink.href = toRelativePage('auth.html?mode=signup');
          signupLink.className = 'nav-auth-btn nav-auth-primary';
          signupLink.textContent = 'Sign Up';

          navAuthActions.appendChild(loginLink);
          navAuthActions.appendChild(signupLink);
        }
      }

      if (mobileAuthActions) {
        mobileAuthActions.innerHTML = '';
        const wrap = document.createElement('div');
        wrap.className = 'mobile-auth-wrap';
        if (user) {
          const profileLink = document.createElement('a');
          profileLink.href = toRelativePage('profile.html');
          profileLink.className = 'btn btn-small';
          profileLink.innerHTML = '<i class="fas fa-user-circle"></i> Dashboard & Tools';

          const portfolioLink = document.createElement('a');
          portfolioLink.href = window.FC_GET_MEMBER_URL(user.uid, user.displayName || '');
          portfolioLink.className = 'btn btn-small btn-outline';
          portfolioLink.innerHTML = '<i class="fas fa-id-badge"></i> Public Portfolio';

          const signOutBtn = document.createElement('button');
          signOutBtn.type = 'button';
          signOutBtn.className = 'btn btn-small btn-outline';
          signOutBtn.textContent = 'Sign Out';
          signOutBtn.addEventListener('click', () => {
            window.FC_FIREBASE?.signOut().catch(() => {});
          });

          wrap.appendChild(profileLink);
          wrap.appendChild(portfolioLink);
          wrap.appendChild(signOutBtn);
        } else {
          const loginLink = document.createElement('a');
          loginLink.href = toRelativePage('auth.html?mode=login');
          loginLink.className = 'btn btn-small btn-outline';
          loginLink.textContent = 'Login';

          const signupLink = document.createElement('a');
          signupLink.href = toRelativePage('auth.html?mode=signup');
          signupLink.className = 'btn btn-small';
          signupLink.textContent = 'Sign Up';

          wrap.appendChild(loginLink);
          wrap.appendChild(signupLink);
        }
        mobileAuthActions.appendChild(wrap);
      }
    }

    renderNavbarAuth(window.FC_FIREBASE && window.FC_FIREBASE.getCurrentUser ? window.FC_FIREBASE.getCurrentUser() : null);
    window.addEventListener('fc-auth-changed', (e) => {
      const user = e && e.detail ? e.detail.user : null;
      renderNavbarAuth(user);
      if (user && user.emailVerified) {
        reconcileCartWithCloud(user);
      }
    });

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

  // Global Multi-Turn Gemini Chatbot Assistant with Multi-Session History
  (function initGeminiChatbot() {
    if (document.getElementById('fcChatbotRoot')) return;

    const SESSIONS_STORAGE_KEY = 'fc_chat_sessions_v1';
    const LEGACY_SESSION_KEY = 'fc_chat_state_v1';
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

    function makeSessionId() {
      return 'chat-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7);
    }

    function deriveTitle(messages, fallbackTitle) {
      const firstUser = (messages || []).find(m => m && m.role === 'user' && m.text);
      if (firstUser) {
        const cleaned = firstUser.text.replace(/\s+/g, ' ').trim();
        return cleaned.length > 52 ? cleaned.slice(0, 52) + '...' : cleaned;
      }
      return fallbackTitle || 'New Conversation';
    }

    function createEmptySession(role = 'assistant') {
      const safeRole = ROLE_OPTIONS.some(r => r.id === role) ? role : 'assistant';
      const now = Date.now();
      return {
        id: makeSessionId(),
        title: 'New Conversation',
        role: safeRole,
        messages: [],
        createdAt: now,
        updatedAt: now
      };
    }

    function normalizeSession(raw) {
      if (!raw || typeof raw !== 'object') return null;
      const id = String(raw.id || makeSessionId()).replace(/[^a-zA-Z0-9_\-]/g, '-').slice(0, 128);
      if (!id) return null;
      const role = ROLE_OPTIONS.some(r => r.id === raw.role) ? raw.role : 'assistant';
      const messages = Array.isArray(raw.messages)
        ? raw.messages
            .filter(m => m && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim())
            .map(m => ({
              role: m.role,
              text: m.text.trim().slice(0, 4000),
              ...(m.role === 'model' && typeof m.roleLabel === 'string' ? { roleLabel: m.roleLabel.slice(0, 60) } : {})
            }))
            .slice(-60)
        : [];
      const createdAt = Number(raw.createdAt) || Date.now();
      const updatedAt = Number(raw.updatedAt) || createdAt;
      const rawTitle = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim().slice(0, 160) : '';
      const title = rawTitle && rawTitle !== 'New Conversation' ? rawTitle : deriveTitle(messages, 'New Conversation');
      return { id, title, role, messages, createdAt, updatedAt };
    }

    let store = {
      activeSessionId: '',
      sessions: []
    };

    function loadSessionsStore() {
      let parsed = null;
      try {
        parsed = JSON.parse(localStorage.getItem(SESSIONS_STORAGE_KEY) || 'null');
      } catch {
        parsed = null;
      }

      if (parsed && Array.isArray(parsed.sessions) && parsed.sessions.length > 0) {
        const cleaned = parsed.sessions.map(normalizeSession).filter(Boolean).slice(0, 40);
        if (cleaned.length > 0) {
          store.sessions = cleaned;
          store.activeSessionId = cleaned.some(s => s.id === parsed.activeSessionId)
            ? parsed.activeSessionId
            : cleaned[0].id;
          return;
        }
      }

      // Migrate any legacy sessionStorage state cleanly
      try {
        const legacy = JSON.parse(sessionStorage.getItem(LEGACY_SESSION_KEY) || 'null');
        if (legacy && Array.isArray(legacy.messages) && legacy.messages.length > 0) {
          const migrated = normalizeSession({
            id: makeSessionId(),
            role: legacy.role,
            messages: legacy.messages,
            createdAt: Date.now(),
            updatedAt: Date.now()
          });
          if (migrated) {
            store.sessions = [migrated];
            store.activeSessionId = migrated.id;
            saveStoreToLocal();
            return;
          }
        }
      } catch {
        // ignore migration read errors
      }

      const fresh = createEmptySession('assistant');
      store.sessions = [fresh];
      store.activeSessionId = fresh.id;
    }

    function getActiveSession() {
      let current = store.sessions.find(s => s.id === store.activeSessionId);
      if (!current) {
        if (!store.sessions.length) {
          current = createEmptySession('assistant');
          store.sessions.unshift(current);
        } else {
          current = store.sessions[0];
        }
        store.activeSessionId = current.id;
      }
      return current;
    }

    const sessionSubscribers = new Set();
    function notifySessionSubscribers() {
      sessionSubscribers.forEach(cb => {
        try {
          cb(store.sessions);
        } catch {
          // ignore subscriber errors
        }
      });
      window.dispatchEvent(new CustomEvent('fc-chat-sessions-updated', { detail: { sessions: store.sessions } }));
    }

    function saveStoreToLocal() {
      try {
        // Keep newest first, cap at 40 sessions in localStorage
        const sorted = [...store.sessions]
          .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))
          .slice(0, 40);
        store.sessions = sorted;
        localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify({
          activeSessionId: store.activeSessionId,
          sessions: sorted
        }));
      } catch {
        // ignore storage quota errors
      }
      notifySessionSubscribers();
    }

    function syncSessionToCloud(session) {
      const fb = window.FC_FIREBASE;
      const u = fb && fb.getCurrentUser ? fb.getCurrentUser() : null;
      if (!fb || !u || !u.emailVerified || !session || !session.messages.length) return;
      fb.syncChatSessionToCloud(session).catch(err => console.error('Cloud chat sync failed:', err));
    }

    loadSessionsStore();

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
    titleH.textContent = 'Colony Assistant';
    const roleSubtitle = document.createElement('p');
    roleSubtitle.id = 'fcChatRoleSubtitle';
    titleText.appendChild(titleH);
    titleText.appendChild(roleSubtitle);
    titleWrap.appendChild(titleText);

    const headerActions = document.createElement('div');
    headerActions.className = 'fc-chatbot-header-actions';

    const historyBtn = document.createElement('button');
    historyBtn.type = 'button';
    historyBtn.id = 'fcChatHistoryBtn';
    historyBtn.className = 'fc-chatbot-history-btn';
    historyBtn.title = 'Toggle chat history';
    historyBtn.setAttribute('aria-label', 'Toggle chat history');
    historyBtn.setAttribute('aria-pressed', 'false');
    historyBtn.innerHTML = '<i class="fas fa-history" aria-hidden="true"></i><span>History</span>';

    const newChatBtn = document.createElement('button');
    newChatBtn.type = 'button';
    newChatBtn.id = 'fcChatNewBtn';
    newChatBtn.className = 'fc-chatbot-icon-btn';
    newChatBtn.title = 'Start new chat';
    newChatBtn.setAttribute('aria-label', 'Start new chat');
    newChatBtn.innerHTML = '<i class="fas fa-plus" aria-hidden="true"></i>';

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'fc-chatbot-icon-btn';
    closeBtn.title = 'Close chat';
    closeBtn.setAttribute('aria-label', 'Close chat');
    closeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';

    headerActions.appendChild(historyBtn);
    headerActions.appendChild(newChatBtn);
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
      roleSelect.appendChild(option);
    });
    roleBar.appendChild(roleLabel);
    roleBar.appendChild(roleSelect);

    const messagesWrap = document.createElement('div');
    messagesWrap.id = 'fcChatbotMessages';
    messagesWrap.className = 'fc-chatbot-messages';
    messagesWrap.setAttribute('role', 'log');
    messagesWrap.setAttribute('aria-live', 'polite');

    const historyView = document.createElement('div');
    historyView.id = 'fcChatbotHistoryView';
    historyView.className = 'fc-chatbot-history-view';
    historyView.setAttribute('aria-hidden', 'true');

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
    panel.appendChild(historyView);
    panel.appendChild(errorBanner);
    panel.appendChild(form);

    root.appendChild(panel);
    root.appendChild(fab);
    document.body.appendChild(root);

    let isLoading = false;
    let isHistoryView = false;

    function formatSessionTime(ts) {
      if (!ts) return 'Recently';
      const d = new Date(ts);
      const now = new Date();
      const sameDay = d.toDateString() === now.toDateString();
      return sameDay
        ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
        : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }

    function updateRoleUI() {
      const session = getActiveSession();
      const current = ROLE_OPTIONS.find(r => r.id === session.role) || ROLE_OPTIONS[0];
      roleSelect.value = current.id;
      roleSubtitle.textContent = isHistoryView ? 'Saved conversations & previous sessions' : current.hint;
    }

    function setHistoryView(showHistory) {
      isHistoryView = Boolean(showHistory);
      historyBtn.classList.toggle('active', isHistoryView);
      historyBtn.setAttribute('aria-pressed', isHistoryView ? 'true' : 'false');
      const btnText = historyBtn.querySelector('span');
      if (btnText) btnText.textContent = isHistoryView ? 'Active Chat' : 'History';

      roleBar.style.display = isHistoryView ? 'none' : '';
      messagesWrap.style.display = isHistoryView ? 'none' : '';
      form.style.display = isHistoryView ? 'none' : '';
      if (isHistoryView) {
        errorBanner.classList.remove('visible');
      }
      historyView.classList.toggle('open', isHistoryView);
      historyView.setAttribute('aria-hidden', isHistoryView ? 'false' : 'true');
      updateRoleUI();

      if (isHistoryView) {
        renderHistoryList();
      } else {
        renderMessages();
        setTimeout(() => input.focus(), 40);
      }
    }

    function renderHistoryList() {
      historyView.innerHTML = '';

      const topBar = document.createElement('div');
      topBar.className = 'fc-history-topbar';

      const savedWithMessages = store.sessions.filter(s => s.messages.length > 0);
      const countLabel = document.createElement('span');
      countLabel.className = 'fc-history-count';
      countLabel.textContent = `${savedWithMessages.length} Saved Session${savedWithMessages.length === 1 ? '' : 's'}`;

      const startBtn = document.createElement('button');
      startBtn.type = 'button';
      startBtn.className = 'fc-history-new-btn';
      startBtn.innerHTML = '<i class="fas fa-plus" aria-hidden="true"></i> New Chat';
      startBtn.addEventListener('click', () => {
        if (isLoading) return;
        startFreshSession();
        setHistoryView(false);
      });

      topBar.appendChild(countLabel);
      topBar.appendChild(startBtn);
      historyView.appendChild(topBar);

      if (!savedWithMessages.length) {
        const empty = document.createElement('div');
        empty.className = 'fc-history-empty';
        empty.innerHTML = `
          <i class="fas fa-comments" aria-hidden="true"></i>
          <h4>No Previous Chats Yet</h4>
          <p>Start a conversation with Colony Assistant and your chat sessions will automatically be saved here across visits.</p>
        `;
        const goChatBtn = document.createElement('button');
        goChatBtn.type = 'button';
        goChatBtn.className = 'btn btn-small';
        goChatBtn.textContent = 'Start Chatting';
        goChatBtn.addEventListener('click', () => setHistoryView(false));
        empty.appendChild(goChatBtn);
        historyView.appendChild(empty);
        return;
      }

      const list = document.createElement('div');
      list.className = 'fc-history-list';

      savedWithMessages.forEach(session => {
        const isActive = session.id === store.activeSessionId;
        const roleMeta = ROLE_OPTIONS.find(r => r.id === session.role) || ROLE_OPTIONS[0];
        const card = document.createElement('div');
        card.className = 'fc-history-item' + (isActive ? ' active' : '');

        const selectBtn = document.createElement('button');
        selectBtn.type = 'button';
        selectBtn.className = 'fc-history-item-main';
        selectBtn.addEventListener('click', () => {
          if (isLoading) return;
          store.activeSessionId = session.id;
          saveStoreToLocal();
          setHistoryView(false);
        });

        const titleEl = document.createElement('div');
        titleEl.className = 'fc-history-item-title';
        titleEl.textContent = session.title || deriveTitle(session.messages, 'Saved Chat');

        const lastMsg = session.messages[session.messages.length - 1];
        const previewEl = document.createElement('div');
        previewEl.className = 'fc-history-item-preview';
        previewEl.textContent = lastMsg ? lastMsg.text.replace(/\s+/g, ' ').slice(0, 72) : '';

        const metaEl = document.createElement('div');
        metaEl.className = 'fc-history-item-meta';

        const roleSpan = document.createElement('span');
        roleSpan.className = 'fc-history-role-tag';
        roleSpan.textContent = roleMeta.label;

        const msgCountSpan = document.createElement('span');
        msgCountSpan.textContent = `${session.messages.length} msg${session.messages.length === 1 ? '' : 's'} • ${formatSessionTime(session.updatedAt)}`;

        metaEl.appendChild(roleSpan);
        metaEl.appendChild(msgCountSpan);
        if (isActive) {
          const activeTag = document.createElement('span');
          activeTag.className = 'fc-history-active-tag';
          activeTag.textContent = 'Current';
          metaEl.appendChild(activeTag);
        }

        selectBtn.appendChild(titleEl);
        if (previewEl.textContent) selectBtn.appendChild(previewEl);
        selectBtn.appendChild(metaEl);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'fc-history-delete-btn';
        delBtn.title = 'Delete conversation';
        delBtn.setAttribute('aria-label', 'Delete conversation');
        delBtn.innerHTML = '<i class="fas fa-trash-alt" aria-hidden="true"></i>';
        delBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          deleteSessionById(session.id);
        });

        card.appendChild(selectBtn);
        card.appendChild(delBtn);
        list.appendChild(card);
      });

      historyView.appendChild(list);
    }

    function deleteSessionById(sessionId) {
      store.sessions = store.sessions.filter(s => s.id !== sessionId);
      if (store.activeSessionId === sessionId || !store.sessions.length) {
        const nextWithMsgs = store.sessions[0];
        if (nextWithMsgs) {
          store.activeSessionId = nextWithMsgs.id;
        } else {
          const fresh = createEmptySession(roleSelect.value || 'assistant');
          store.sessions = [fresh];
          store.activeSessionId = fresh.id;
        }
      }
      saveStoreToLocal();
      const fb = window.FC_FIREBASE;
      const u = fb && fb.getCurrentUser ? fb.getCurrentUser() : null;
      if (fb && u && u.emailVerified) {
        fb.deleteCloudChatSession(sessionId).catch(err => console.error('Cloud session delete failed:', err));
      }
      if (isHistoryView) renderHistoryList();
      renderMessages();
      updateRoleUI();
    }

    function startFreshSession(preferredRole) {
      const current = getActiveSession();
      const roleToUse = ROLE_OPTIONS.some(r => r.id === preferredRole) ? preferredRole : (current.role || 'assistant');
      if (current.messages.length === 0) {
        current.role = roleToUse;
        current.updatedAt = Date.now();
        saveStoreToLocal();
        updateRoleUI();
        renderMessages();
        return;
      }
      // Reuse any empty draft if one exists
      const emptyExisting = store.sessions.find(s => s.messages.length === 0);
      if (emptyExisting) {
        emptyExisting.role = roleToUse;
        emptyExisting.updatedAt = Date.now();
        store.activeSessionId = emptyExisting.id;
      } else {
        const fresh = createEmptySession(roleToUse);
        store.sessions.unshift(fresh);
        store.activeSessionId = fresh.id;
      }
      saveStoreToLocal();
      showChatError('');
      updateRoleUI();
      renderMessages();
    }

    function isSafeChatLink(url) {
      const trimmed = String(url || '').trim();
      if (!trimmed) return false;
      const lower = trimmed.toLowerCase();
      if (lower.startsWith('javascript:') || lower.startsWith('data:') || lower.startsWith('vbscript:')) {
        return false;
      }
      return /^(https?:\/\/[^\s]+|\/[^\s]*|\.?\.?\/[a-zA-Z0-9_\-./]+(\?[a-zA-Z0-9_\-=&%]+)?|[a-zA-Z0-9_\-]+\.html(\?[a-zA-Z0-9_\-=&%]+)?)$/i.test(trimmed);
    }

    function appendInlineMarkdown(parent, rawText) {
      const str = String(rawText || '');
      const pattern = /(\*\*[^*]+?\*\*|`[^`]+?`|\[[^\]]+?\]\([^)]+?\)|\*[^*\s][^*]*?\*)/g;
      let lastIndex = 0;
      let match;

      while ((match = pattern.exec(str)) !== null) {
        if (match.index > lastIndex) {
          parent.appendChild(document.createTextNode(str.slice(lastIndex, match.index)));
        }
        const token = match[0];
        if (token.startsWith('**') && token.endsWith('**')) {
          const strong = document.createElement('strong');
          strong.textContent = token.slice(2, -2);
          parent.appendChild(strong);
        } else if (token.startsWith('`') && token.endsWith('`')) {
          const code = document.createElement('code');
          code.className = 'fc-md-inlinecode';
          code.textContent = token.slice(1, -1);
          parent.appendChild(code);
        } else if (token.startsWith('[') && token.includes('](') && token.endsWith(')')) {
          const splitIdx = token.indexOf('](');
          const label = token.slice(1, splitIdx);
          const href = token.slice(splitIdx + 2, -1).trim();
          if (isSafeChatLink(href)) {
            const a = document.createElement('a');
            a.className = 'fc-md-link';
            a.href = href;
            a.textContent = label;
            if (/^https?:\/\//i.test(href)) {
              a.target = '_blank';
              a.rel = 'noopener noreferrer';
            }
            parent.appendChild(a);
          } else {
            parent.appendChild(document.createTextNode(label));
          }
        } else if (token.startsWith('*') && token.endsWith('*')) {
          const em = document.createElement('em');
          em.textContent = token.slice(1, -1);
          parent.appendChild(em);
        } else {
          parent.appendChild(document.createTextNode(token));
        }
        lastIndex = pattern.lastIndex;
      }

      if (lastIndex < str.length) {
        parent.appendChild(document.createTextNode(str.slice(lastIndex)));
      }
    }

    function copyTextToClipboard(text, btnEl, defaultHtml) {
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        return;
      }
      navigator.clipboard.writeText(text).then(() => {
        if (!btnEl) return;
        btnEl.classList.add('copied');
        btnEl.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i><span>Copied</span>';
        setTimeout(() => {
          btnEl.classList.remove('copied');
          btnEl.innerHTML = defaultHtml;
        }, 1600);
      }).catch(() => {});
    }

    function parsePipeCells(rowLine) {
      return rowLine
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map(cell => cell.trim());
    }

    function appendFormattedText(container, text) {
      const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
      let i = 0;

      const isBlockBoundary = (line) => {
        const trimmed = line.trim();
        if (!trimmed) return true;
        if (/^```/.test(trimmed)) return true;
        if (/^(#{1,4})\s+/.test(trimmed)) return true;
        if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) return true;
        if (/^>\s?/.test(trimmed)) return true;
        if (/^\s*[-*•]\s+/.test(line)) return true;
        if (/^\s*\d+[.)]\s+/.test(line)) return true;
        if (/^\|.+\|$/.test(trimmed)) return true;
        return false;
      };

      while (i < lines.length) {
        const rawLine = lines[i];
        const trimmed = rawLine.trim();

        if (!trimmed) {
          i += 1;
          continue;
        }

        // 1. Fenced code block
        const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_+-]*)/);
        if (fenceMatch) {
          const lang = (fenceMatch[1] || 'text').toLowerCase();
          const codeLines = [];
          i += 1;
          while (i < lines.length && !/^```/.test(lines[i].trim())) {
            codeLines.push(lines[i]);
            i += 1;
          }
          if (i < lines.length) i += 1;

          const codeText = codeLines.join('\n');
          const wrap = document.createElement('div');
          wrap.className = 'fc-md-codewrap';

          const head = document.createElement('div');
          head.className = 'fc-md-codehead';
          const langSpan = document.createElement('span');
          langSpan.textContent = lang;
          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'fc-md-codecopy';
          const defaultCopyHtml = '<i class="far fa-copy" aria-hidden="true"></i><span>Copy</span>';
          copyBtn.innerHTML = defaultCopyHtml;
          copyBtn.addEventListener('click', () => copyTextToClipboard(codeText, copyBtn, defaultCopyHtml));
          head.appendChild(langSpan);
          head.appendChild(copyBtn);

          const pre = document.createElement('pre');
          const codeEl = document.createElement('code');
          codeEl.textContent = codeText;
          pre.appendChild(codeEl);

          wrap.appendChild(head);
          wrap.appendChild(pre);
          container.appendChild(wrap);
          continue;
        }

        // 2. Horizontal rule
        if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
          const hr = document.createElement('hr');
          hr.className = 'fc-md-hr';
          container.appendChild(hr);
          i += 1;
          continue;
        }

        // 3. Heading (# .. ####)
        const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
        if (headingMatch) {
          const level = headingMatch[1].length;
          const h = document.createElement(`h${Math.min(6, level + 2)}`);
          h.className = `fc-md-heading fc-md-h${level}`;
          appendInlineMarkdown(h, headingMatch[2]);
          container.appendChild(h);
          i += 1;
          continue;
        }

        // 4. Markdown Table
        if (/^\|.+\|$/.test(trimmed)) {
          const tableRows = [];
          while (i < lines.length && /^\|.+\|$/.test(lines[i].trim())) {
            tableRows.push(lines[i].trim());
            i += 1;
          }
          if (tableRows.length >= 2 && /^\|[\s:-]+(\|[\s:-]+)+\|?$/.test(tableRows[1])) {
            const tableWrap = document.createElement('div');
            tableWrap.className = 'fc-md-tablewrap';
            const table = document.createElement('table');
            table.className = 'fc-md-table';

            const thead = document.createElement('thead');
            const headTr = document.createElement('tr');
            parsePipeCells(tableRows[0]).forEach(cell => {
              const th = document.createElement('th');
              appendInlineMarkdown(th, cell);
              headTr.appendChild(th);
            });
            thead.appendChild(headTr);
            table.appendChild(thead);

            const tbody = document.createElement('tbody');
            for (let r = 2; r < tableRows.length; r++) {
              const tr = document.createElement('tr');
              parsePipeCells(tableRows[r]).forEach(cell => {
                const td = document.createElement('td');
                appendInlineMarkdown(td, cell);
                tr.appendChild(td);
              });
              tbody.appendChild(tr);
            }
            table.appendChild(tbody);
            tableWrap.appendChild(table);
            container.appendChild(tableWrap);
            continue;
          } else {
            // Treat as paragraphs if not a valid table
            tableRows.forEach(rLine => {
              const p = document.createElement('p');
              p.className = 'fc-md-p';
              appendInlineMarkdown(p, rLine);
              container.appendChild(p);
            });
            continue;
          }
        }

        // 5. Blockquote
        if (/^>\s?/.test(trimmed)) {
          const quoteLines = [];
          while (i < lines.length && /^>\s?/.test(lines[i].trim())) {
            quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
            i += 1;
          }
          const bq = document.createElement('blockquote');
          bq.className = 'fc-md-quote';
          quoteLines.forEach((ql, qIdx) => {
            if (qIdx > 0) bq.appendChild(document.createElement('br'));
            appendInlineMarkdown(bq, ql);
          });
          container.appendChild(bq);
          continue;
        }

        // 6. Unordered or Ordered Lists
        const isUnordered = /^\s*[-*•]\s+/.test(rawLine);
        const isOrdered = /^\s*\d+[.)]\s+/.test(rawLine);
        if (isUnordered || isOrdered) {
          const listTag = isOrdered ? 'ol' : 'ul';
          const listEl = document.createElement(listTag);
          listEl.className = isOrdered ? 'fc-md-ol' : 'fc-md-ul';
          let lastTopLi = null;

          while (i < lines.length) {
            const cur = lines[i];
            const ulMatch = cur.match(/^(\s*)[-*•]\s+(.+)$/);
            const olMatch = cur.match(/^(\s*)\d+[.)]\s+(.+)$/);
            if (isOrdered && olMatch) {
              const indent = olMatch[1].length;
              if (indent >= 2 && lastTopLi) {
                let sub = lastTopLi.querySelector(':scope > ol.fc-md-sublist');
                if (!sub) {
                  sub = document.createElement('ol');
                  sub.className = 'fc-md-ol fc-md-sublist';
                  lastTopLi.appendChild(sub);
                }
                const subLi = document.createElement('li');
                appendInlineMarkdown(subLi, olMatch[2]);
                sub.appendChild(subLi);
              } else {
                const li = document.createElement('li');
                appendInlineMarkdown(li, olMatch[2]);
                listEl.appendChild(li);
                lastTopLi = li;
              }
              i += 1;
            } else if (!isOrdered && ulMatch) {
              const indent = ulMatch[1].length;
              if (indent >= 2 && lastTopLi) {
                let sub = lastTopLi.querySelector(':scope > ul.fc-md-sublist');
                if (!sub) {
                  sub = document.createElement('ul');
                  sub.className = 'fc-md-ul fc-md-sublist';
                  lastTopLi.appendChild(sub);
                }
                const subLi = document.createElement('li');
                appendInlineMarkdown(subLi, ulMatch[2]);
                sub.appendChild(subLi);
              } else {
                const li = document.createElement('li');
                appendInlineMarkdown(li, ulMatch[2]);
                listEl.appendChild(li);
                lastTopLi = li;
              }
              i += 1;
            } else if (ulMatch && isOrdered && lastTopLi) {
              // Sub-bullets inside a numbered step
              let sub = lastTopLi.querySelector(':scope > ul.fc-md-sublist');
              if (!sub) {
                sub = document.createElement('ul');
                sub.className = 'fc-md-ul fc-md-sublist';
                lastTopLi.appendChild(sub);
              }
              const subLi = document.createElement('li');
              appendInlineMarkdown(subLi, ulMatch[2]);
              sub.appendChild(subLi);
              i += 1;
            } else {
              break;
            }
          }

          container.appendChild(listEl);
          continue;
        }

        // 7. Standard Paragraph
        const paraLines = [];
        while (i < lines.length && !isBlockBoundary(lines[i])) {
          paraLines.push(lines[i]);
          i += 1;
        }
        const p = document.createElement('p');
        p.className = 'fc-md-p';
        paraLines.forEach((pLine, pIdx) => {
          if (pIdx > 0) p.appendChild(document.createElement('br'));
          appendInlineMarkdown(p, pLine);
        });
        container.appendChild(p);
      }
    }

    function renderMessages() {
      const session = getActiveSession();
      messagesWrap.innerHTML = '';

      if (!session.messages.length && !isLoading) {
        const welcome = document.createElement('div');
        welcome.className = 'fc-chatbot-welcome';

        const intro = document.createElement('p');
        intro.textContent = 'Hi! Choose a role above and ask anything about freelancing, pricing, digital kits, courses, or content creation.';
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

      session.messages.forEach(msg => {
        const row = document.createElement('div');
        row.className = 'fc-chatbot-msg ' + (msg.role === 'user' ? 'user' : 'model');

        if (msg.role === 'model') {
          const metaRow = document.createElement('div');
          metaRow.className = 'fc-chatbot-msg-meta';

          const badge = document.createElement('span');
          badge.className = 'fc-chatbot-msg-role';
          badge.textContent = msg.roleLabel || 'Colony Assistant';
          metaRow.appendChild(badge);

          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'fc-chatbot-copy-btn';
          const copyHtml = '<i class="far fa-copy" aria-hidden="true"></i><span>Copy</span>';
          copyBtn.innerHTML = copyHtml;
          copyBtn.setAttribute('aria-label', 'Copy response');
          copyBtn.addEventListener('click', () => copyTextToClipboard(msg.text, copyBtn, copyHtml));
          metaRow.appendChild(copyBtn);

          row.appendChild(metaRow);
        }

        const bubble = document.createElement('div');
        bubble.className = 'fc-chatbot-bubble';
        appendFormattedText(bubble, msg.text);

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
      if (open && !isHistoryView) {
        setTimeout(() => input.focus(), 40);
      }
    }

    async function sendChatMessage(rawText) {
      const text = String(rawText || '').trim();
      if (!text || isLoading) return;

      const session = getActiveSession();
      showChatError('');
      const historyToSend = session.messages.map(m => ({ role: m.role, text: m.text }));
      session.messages.push({ role: 'user', text });
      session.title = deriveTitle(session.messages, session.title);
      session.updatedAt = Date.now();
      saveStoreToLocal();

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
            role: session.role,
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

        session.messages.push({
          role: 'model',
          text: data.reply,
          roleLabel: data.roleLabel || 'Colony Assistant'
        });
        session.updatedAt = Date.now();
        saveStoreToLocal();
        syncSessionToCloud(session);
      } catch (err) {
        session.messages.pop();
        session.title = deriveTitle(session.messages, 'New Conversation');
        saveStoreToLocal();
        input.value = text;
        showChatError(err && err.message ? err.message : 'Unable to reach the assistant right now.');
      } finally {
        isLoading = false;
        sendBtn.disabled = false;
        renderMessages();
      }
    }

    async function reconcileChatWithCloud(user) {
      if (!user || !user.emailVerified || !window.FC_FIREBASE) return;
      try {
        const cloudSessions = await window.FC_FIREBASE.loadCloudChatSessions();
        const byId = new Map();
        store.sessions.forEach(s => byId.set(s.id, s));
        cloudSessions.forEach(cs => {
          const clean = normalizeSession(cs);
          if (!clean) return;
          const localMatch = byId.get(clean.id);
          if (!localMatch || (clean.updatedAt || 0) > (localMatch.updatedAt || 0) || clean.messages.length > localMatch.messages.length) {
            byId.set(clean.id, clean);
          }
        });
        store.sessions = Array.from(byId.values()).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        // If active session was empty draft and we fetched cloud sessions, keep active valid
        saveStoreToLocal();

        // Push any local non-empty sessions missing on cloud
        const cloudIds = new Set(cloudSessions.map(c => c.id));
        for (const s of store.sessions) {
          if (s.messages.length > 0 && !cloudIds.has(s.id)) {
            syncSessionToCloud(s);
          }
        }
        if (isHistoryView) renderHistoryList();
        renderMessages();
        updateRoleUI();
      } catch (err) {
        console.error('Cloud chat history sync failed:', err);
      }
    }

    window.addEventListener('storage', (e) => {
      if (e.key === SESSIONS_STORAGE_KEY) {
        loadSessionsStore();
        updateRoleUI();
        renderMessages();
        if (isHistoryView) renderHistoryList();
        notifySessionSubscribers();
      }
    });

    window.addEventListener('fc-auth-changed', (e) => {
      const user = e && e.detail ? e.detail.user : null;
      if (user && user.emailVerified) {
        reconcileChatWithCloud(user);
      }
    });

    fab.addEventListener('click', () => {
      setPanelOpen(!panel.classList.contains('open'));
    });

    closeBtn.addEventListener('click', () => {
      setPanelOpen(false);
    });

    historyBtn.addEventListener('click', () => {
      if (isLoading) return;
      setHistoryView(!isHistoryView);
    });

    newChatBtn.addEventListener('click', () => {
      if (isLoading) return;
      startFreshSession();
      if (isHistoryView) setHistoryView(false);
    });

    roleSelect.addEventListener('change', () => {
      const session = getActiveSession();
      session.role = roleSelect.value;
      session.updatedAt = Date.now();
      saveStoreToLocal();
      updateRoleUI();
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

    window.FC_CHATBOT = {
      open(preferredRole) {
        if (preferredRole) startFreshSession(preferredRole);
        setHistoryView(false);
        setPanelOpen(true);
      },
      openHistory() {
        setPanelOpen(true);
        setHistoryView(true);
      },
      loadSession(sessionId) {
        if (store.sessions.some(s => s.id === sessionId)) {
          store.activeSessionId = sessionId;
          saveStoreToLocal();
        }
        setPanelOpen(true);
        setHistoryView(false);
      },
      deleteSession(sessionId) {
        deleteSessionById(sessionId);
      },
      getSessions() {
        return store.sessions.filter(s => s.messages.length > 0);
      },
      subscribe(cb) {
        if (typeof cb === 'function') sessionSubscribers.add(cb);
        return () => sessionSubscribers.delete(cb);
      }
    };

    updateRoleUI();
    renderMessages();
  })();
});