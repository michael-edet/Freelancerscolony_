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
});