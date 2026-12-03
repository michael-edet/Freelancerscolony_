document.addEventListener('DOMContentLoaded', function () {
  const PROFILE_REVIEWS_KEY = 'fc_profile_reviews_v1';
  const STARTER_PROPOSALS_KEY = 'fc_starter_marketplace_proposals_v1';

  const STARTER_PROFILES = [
    {
      uid: 'colony-team',
      displayName: 'Michael Edet',
      accountType: 'hybrid',
      headline: 'Founder, Principal Full-Stack Architect & Mobile Freelance Instructor',
      photoURL: '/src/assets/images/portrait_michael_edet_1796281140593.jpg',
      availability: 'limited',
      capacityHoursPerWeek: 15,
      capacityNote: '15 hrs/week open for architectural advisory & custom system audits',
      publicLocation: 'Lagos / London · Remote',
      hourlyRate: 140,
      skills: ['Full-Stack Web', 'React & TypeScript', 'Firebase', 'Freelance Strategy'],
      baseRating: 5.0,
      baseReviewCount: 2
    },
    {
      uid: 'sarah-j',
      displayName: 'Sarah J.',
      accountType: 'freelancer',
      headline: 'Senior Product & Brand Designer · Conversion UI Specialist',
      photoURL: '/src/assets/images/portrait_sarah_johnson_1796281142327.jpg',
      availability: 'available',
      capacityHoursPerWeek: 30,
      capacityNote: '30 hrs/week available for brand & UI sprint retainers',
      publicLocation: 'Toronto · EST',
      hourlyRate: 95,
      skills: ['UI/UX Product Design', 'Design Systems', 'Brand Identity', 'Figma'],
      baseRating: 5.0,
      baseReviewCount: 2
    },
    {
      uid: 'michael-t',
      displayName: 'Michael T.',
      accountType: 'freelancer',
      headline: 'Full-Stack React & TypeScript Freelancer · Mobile Web Engineer',
      photoURL: '/src/assets/images/portrait_michael_tech_1796281142114.jpg',
      availability: 'available',
      capacityHoursPerWeek: 35,
      capacityNote: '35 hrs/week open for React & backend API builds',
      publicLocation: 'Austin, TX · CST',
      hourlyRate: 110,
      skills: ['React & Next.js', 'TypeScript', 'Node.js', 'Stripe Integration'],
      baseRating: 5.0,
      baseReviewCount: 1
    },
    {
      uid: 'amina-k',
      displayName: 'Amina K.',
      accountType: 'freelancer',
      headline: 'Content Strategist, B2B Editorial Copywriter & Podcast Producer',
      photoURL: '/src/assets/images/portrait_amina_khalid_1796281141208.jpg',
      availability: 'limited',
      capacityHoursPerWeek: 20,
      capacityNote: '20 hrs/week open for B2B content retainers',
      publicLocation: 'Nairobi / Dubai · GMT+3',
      hourlyRate: 85,
      skills: ['B2B Strategy', 'Case Studies', 'Copywriting', 'Podcast Audio'],
      baseRating: 5.0,
      baseReviewCount: 1
    },
    {
      uid: 'david-o',
      displayName: 'David O.',
      accountType: 'freelancer',
      headline: 'Digital Marketing Consultant & Funnel Automation Architect',
      photoURL: '/src/assets/images/portrait_michael_tech_1796281142114.jpg',
      availability: 'available',
      capacityHoursPerWeek: 25,
      capacityNote: '25 hrs/week open for CRM & funnel optimization',
      publicLocation: 'Manchester, UK · GMT',
      hourlyRate: 90,
      skills: ['Lifecycle Funnels', 'CRM Automation', 'Analytics', 'Lead Gen'],
      baseRating: 4.0,
      baseReviewCount: 1
    }
  ];

  const STARTER_LISTINGS = [
    {
      id: 'starter-job-1',
      isStarter: true,
      listingType: 'client_job',
      ownerUid: 'colony-team',
      ownerName: 'Michael Edet',
      ownerPhotoUrl: '/src/assets/images/portrait_michael_edet_1796281140593.jpg',
      ownerAccountType: 'hybrid',
      title: 'B2B SaaS Onboarding & Client Portal UI Overhaul',
      category: 'design',
      description:
        'Looking for an experienced product designer to audit our multi-step client onboarding flow, simplify dark/light theme typography, and deliver annotated Figma components ready for React implementation.',
      budgetType: 'fixed',
      budgetMin: 2200,
      budgetMax: 3500,
      weeklyHours: 20,
      timeline: '4 Weeks · Immediate Kickoff',
      skillsRequired: ['UI/UX Design', 'Design Systems', 'Figma', 'SaaS Onboarding'],
      location: 'Remote Worldwide',
      status: 'open',
      applicantsCount: 3,
      createdAt: Date.now() - 86400000 * 2
    },
    {
      id: 'starter-cap-1',
      isStarter: true,
      listingType: 'freelancer_capacity',
      ownerUid: 'michael-t',
      ownerName: 'Michael T.',
      ownerPhotoUrl: '/src/assets/images/portrait_michael_tech_1796281142114.jpg',
      ownerAccountType: 'freelancer',
      title: '35 hrs/week Open Capacity — Full-Stack React, TypeScript & Stripe Integration',
      category: 'development',
      description:
        'Available starting this week for founder-led web app sprints, Firebase/Node.js backend workflows, checkout integration, and Core Web Vitals speed optimization.',
      budgetType: 'hourly',
      budgetMin: 95,
      budgetMax: 115,
      weeklyHours: 35,
      timeline: 'Available Q1 & Q2 Retainers',
      skillsRequired: ['React', 'TypeScript', 'Node.js', 'Firestore', 'Stripe'],
      location: 'Austin / Remote US & EU',
      status: 'open',
      applicantsCount: 2,
      createdAt: Date.now() - 86400000 * 3
    },
    {
      id: 'starter-job-2',
      isStarter: true,
      listingType: 'client_job',
      ownerUid: 'david-o',
      ownerName: 'David O.',
      ownerPhotoUrl: '/src/assets/images/portrait_michael_tech_1796281142114.jpg',
      ownerAccountType: 'client',
      title: 'Technical Content Writer & Podcast Episode Producer for Remote SaaS Series',
      category: 'content',
      description:
        'Seeking a B2B writer and audio producer to script 4 long-form freelance founder interviews per month plus clean audio editing notes and newsletter distribution copy.',
      budgetType: 'retainer',
      budgetMin: 1600,
      budgetMax: 2400,
      weeklyHours: 15,
      timeline: '3-Month Retainer',
      skillsRequired: ['B2B Copywriting', 'Podcast Scripting', 'Audio Editing', 'SEO'],
      location: 'Remote · Async',
      status: 'open',
      applicantsCount: 4,
      createdAt: Date.now() - 86400000 * 4
    },
    {
      id: 'starter-cap-2',
      isStarter: true,
      listingType: 'freelancer_capacity',
      ownerUid: 'sarah-j',
      ownerName: 'Sarah J.',
      ownerPhotoUrl: '/src/assets/images/portrait_sarah_johnson_1796281142327.jpg',
      ownerAccountType: 'freelancer',
      title: '30 hrs/week Open Capacity — Editorial Brand Identity & Conversion Landing Pages',
      category: 'design',
      description:
        'Helping B2B software and independent creator brands double qualified inbound demos through structured two-week design sprints and responsive typography.',
      budgetType: 'hourly',
      budgetMin: 90,
      budgetMax: 110,
      weeklyHours: 30,
      timeline: 'Booking Two-Week Sprints',
      skillsRequired: ['Brand Identity', 'Conversion UI', 'Responsive Design', 'Figma'],
      location: 'Toronto · EST',
      status: 'open',
      applicantsCount: 1,
      createdAt: Date.now() - 86400000 * 5
    }
  ];

  let activeTab = 'all';
  let cloudListings = [];
  let publicProfiles = [];
  let unsubJobs = null;
  let activeProposalListing = null;
  let activeReviewListing = null;

  const gridEl = document.getElementById('marketplaceGrid');
  const feedbackBanner = document.getElementById('mpFeedbackBanner');
  const searchInput = document.getElementById('mpSearchInput');
  const categoryFilter = document.getElementById('mpCategoryFilter');
  const statusFilter = document.getElementById('mpStatusFilter');

  function safeUrl(raw) {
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

  function showBanner(msg, type = 'info') {
    if (!feedbackBanner) return;
    if (!msg) {
      feedbackBanner.hidden = true;
      feedbackBanner.textContent = '';
      return;
    }
    feedbackBanner.hidden = false;
    feedbackBanner.className = `marketplace-notice ${type}`;
    feedbackBanner.textContent = msg;
  }

  function formatBudget(item) {
    const min = Number(item.budgetMin) || 0;
    const max = Number(item.budgetMax) || min;
    const suffix = item.budgetType === 'hourly' ? '/hr' : item.budgetType === 'retainer' ? '/mo' : ' Fixed';
    if (min === 0 && max === 0) return 'Custom Quote';
    if (min === max) return `$${min.toLocaleString()}${suffix}`;
    return `$${min.toLocaleString()} – $${max.toLocaleString()}${suffix}`;
  }

  function createAvatarEl(name, photoUrl, sizeClass = 'mp-avatar') {
    const wrap = document.createElement('span');
    wrap.className = sizeClass;
    const clean = safeUrl(photoUrl);
    if (clean) {
      const img = document.createElement('img');
      img.src = clean;
      img.alt = name || 'Member';
      img.onerror = function () {
        wrap.textContent = getInitials(name);
      };
      wrap.appendChild(img);
    } else {
      wrap.textContent = getInitials(name);
    }
    return wrap;
  }

  function getCombinedListings() {
    const byId = new Map();
    cloudListings.forEach((item) => byId.set(item.id, item));
    STARTER_LISTINGS.forEach((item) => {
      if (!byId.has(item.id)) byId.set(item.id, item);
    });
    return Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }

  function getCombinedProfiles() {
    const localReviewsMap = (() => {
      try {
        return JSON.parse(localStorage.getItem(PROFILE_REVIEWS_KEY) || '{}') || {};
      } catch {
        return {};
      }
    })();

    const byUid = new Map();
    publicProfiles.forEach((p) => {
      byUid.set(p.uid, { ...p, avgRating: 0, reviewCount: 0 });
    });
    STARTER_PROFILES.forEach((s) => {
      if (!byUid.has(s.uid)) {
        const extraLocal = Array.isArray(localReviewsMap[s.uid]) ? localReviewsMap[s.uid] : [];
        const totalCnt = (s.baseReviewCount || 0) + extraLocal.length;
        const avg =
          extraLocal.length > 0
            ? ((s.baseRating * (s.baseReviewCount || 1) + extraLocal.reduce((a, r) => a + (Number(r.rating) || 5), 0)) /
                totalCnt)
            : s.baseRating;
        byUid.set(s.uid, { ...s, avgRating: avg, reviewCount: totalCnt });
      }
    });
    return Array.from(byUid.values());
  }

  function updateLedgerCounts() {
    const all = getCombinedListings();
    const jobsOpen = all.filter((i) => i.listingType === 'client_job' && i.status === 'open').length;
    const capOpen = all.filter((i) => i.listingType === 'freelancer_capacity' && i.status === 'open').length;
    const profCount = getCombinedProfiles().length;

    const elJobs = document.getElementById('mpCountJobs');
    const elCap = document.getElementById('mpCountCapacity');
    const elProf = document.getElementById('mpCountProfiles');
    if (elJobs) elJobs.textContent = String(jobsOpen);
    if (elCap) elCap.textContent = String(capOpen);
    if (elProf) elProf.textContent = String(profCount);
  }

  function renderMarketplace() {
    if (!gridEl) return;
    updateLedgerCounts();
    gridEl.innerHTML = '';

    const q = (searchInput?.value || '').trim().toLowerCase();
    const cat = categoryFilter?.value || 'all';
    const stat = statusFilter?.value || 'all';
    const fb = window.FC_FIREBASE;
    const currentUser = fb && fb.getCurrentUser ? fb.getCurrentUser() : null;

    if (activeTab === 'directory') {
      const profiles = getCombinedProfiles().filter((p) => {
        if (!q) return true;
        const hay = [
          p.displayName,
          p.headline,
          p.accountType,
          p.publicLocation,
          ...(Array.isArray(p.skills) ? p.skills : [])
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });

      if (!profiles.length) {
        const empty = document.createElement('div');
        empty.className = 'marketplace-empty';
        empty.textContent = 'No registered members match your search criteria yet.';
        gridEl.appendChild(empty);
        return;
      }

      profiles.forEach((p) => {
        const card = document.createElement('article');
        card.className = 'marketplace-card mp-directory-card';

        const top = document.createElement('div');
        top.className = 'mp-card-head';

        const ownerLink = document.createElement('a');
        ownerLink.className = 'mp-owner-link';
        ownerLink.href = `member.html?uid=${encodeURIComponent(p.uid)}&name=${encodeURIComponent(p.displayName)}`;
        ownerLink.appendChild(createAvatarEl(p.displayName, p.photoURL));

        const ownerMeta = document.createElement('div');
        ownerMeta.className = 'mp-owner-meta';
        const nameEl = document.createElement('strong');
        nameEl.textContent = p.displayName;
        const roleEl = document.createElement('span');
        roleEl.className = 'mp-role-line';
        roleEl.textContent =
          p.accountType === 'client'
            ? 'Client / Hiring Partner'
            : p.accountType === 'hybrid'
              ? 'Freelancer & Client'
              : 'Independent Freelancer';
        ownerMeta.appendChild(nameEl);
        ownerMeta.appendChild(roleEl);
        ownerLink.appendChild(ownerMeta);

        const rightStat = document.createElement('span');
        rightStat.className = 'mp-status-text ' + (p.availability || 'available');
        rightStat.textContent =
          p.availability === 'booked' ? 'Booked' : p.availability === 'limited' ? 'Limited' : 'Available';

        top.appendChild(ownerLink);
        top.appendChild(rightStat);

        const headline = document.createElement('h3');
        headline.className = 'mp-card-title';
        headline.textContent = p.headline || 'Verified Colony Member';

        const metaStrip = document.createElement('div');
        metaStrip.className = 'mp-meta-facts';
        const facts = [];
        if (p.hourlyRate > 0) facts.push(`$${p.hourlyRate}/hr`);
        if (Number(p.capacityHoursPerWeek) > 0) facts.push(`${p.capacityHoursPerWeek} hrs/week capacity`);
        if (p.publicLocation) facts.push(p.publicLocation);
        if (p.reviewCount > 0) {
          facts.push(`★ ${Number(p.avgRating || 5).toFixed(1)} (${p.reviewCount})`);
        } else {
          facts.push('View Star Reviews');
        }
        metaStrip.textContent = facts.join(' · ');

        const note = document.createElement('p');
        note.className = 'mp-card-desc';
        note.textContent = p.capacityNote || p.bio || 'Explore career portfolio, client reviews, and availability.';

        const skillsRow = document.createElement('div');
        skillsRow.className = 'mp-skills-row';
        (Array.isArray(p.skills) ? p.skills : []).slice(0, 5).forEach((sk) => {
          const s = document.createElement('span');
          s.className = 'mp-skill-tag';
          s.textContent = sk;
          skillsRow.appendChild(s);
        });

        const footer = document.createElement('div');
        footer.className = 'mp-card-actions';

        const viewBtn = document.createElement('a');
        viewBtn.href = `member.html?uid=${encodeURIComponent(p.uid)}&name=${encodeURIComponent(p.displayName)}`;
        viewBtn.className = 'btn btn-small';
        viewBtn.textContent = 'View Profile & Reviews';
        footer.appendChild(viewBtn);

        if (!currentUser || currentUser.uid !== p.uid) {
          const msgBtn = document.createElement('a');
          msgBtn.href = `messages.html?dm=${encodeURIComponent(p.uid)}&name=${encodeURIComponent(p.displayName)}`;
          msgBtn.className = 'btn btn-small btn-outline';
          msgBtn.textContent = 'Message Directly';
          footer.appendChild(msgBtn);
        }

        card.appendChild(top);
        card.appendChild(headline);
        card.appendChild(metaStrip);
        card.appendChild(note);
        if (skillsRow.children.length) card.appendChild(skillsRow);
        card.appendChild(footer);
        gridEl.appendChild(card);
      });
      return;
    }

    const filtered = getCombinedListings().filter((item) => {
      if (activeTab !== 'all' && item.listingType !== activeTab) return false;
      if (cat !== 'all' && item.category !== cat) return false;
      if (stat !== 'all' && item.status !== stat) return false;
      if (q) {
        const hay = [
          item.title,
          item.description,
          item.ownerName,
          item.category,
          ...(Array.isArray(item.skillsRequired) ? item.skillsRequired : [])
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      const empty = document.createElement('div');
      empty.className = 'marketplace-empty';
      empty.textContent = 'No listings match these filters yet. Publish a new Client Request or Freelancer Capacity post above.';
      gridEl.appendChild(empty);
      return;
    }

    filtered.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'marketplace-card';

      const head = document.createElement('div');
      head.className = 'mp-card-head';

      const ownerLink = document.createElement('a');
      ownerLink.className = 'mp-owner-link';
      ownerLink.href = `member.html?uid=${encodeURIComponent(item.ownerUid)}&name=${encodeURIComponent(item.ownerName)}`;
      ownerLink.appendChild(createAvatarEl(item.ownerName, item.ownerPhotoUrl));

      const ownerMeta = document.createElement('div');
      ownerMeta.className = 'mp-owner-meta';
      const oName = document.createElement('strong');
      oName.textContent = item.ownerName;
      const oType = document.createElement('span');
      oType.className = 'mp-role-line';
      oType.textContent = item.listingType === 'client_job' ? 'Client Request' : 'Freelancer Capacity';
      ownerMeta.appendChild(oName);
      ownerMeta.appendChild(oType);
      ownerLink.appendChild(ownerMeta);

      const statusText = document.createElement('span');
      statusText.className = 'mp-status-text ' + item.status;
      statusText.textContent = item.status === 'in_review' ? 'In Review' : item.status === 'closed' ? 'Closed' : 'Open';

      head.appendChild(ownerLink);
      head.appendChild(statusText);

      const title = document.createElement('h3');
      title.className = 'mp-card-title';
      title.textContent = item.title;

      const metaStrip = document.createElement('div');
      metaStrip.className = 'mp-meta-facts';
      const facts = [
        formatBudget(item),
        item.weeklyHours > 0 ? `${item.weeklyHours} hrs/wk` : '',
        item.timeline || '',
        item.location || 'Remote'
      ].filter(Boolean);
      metaStrip.textContent = facts.join(' · ');

      const desc = document.createElement('p');
      desc.className = 'mp-card-desc';
      desc.textContent = item.description;

      const skillsRow = document.createElement('div');
      skillsRow.className = 'mp-skills-row';
      (Array.isArray(item.skillsRequired) ? item.skillsRequired : []).slice(0, 6).forEach((sk) => {
        const span = document.createElement('span');
        span.className = 'mp-skill-tag';
        span.textContent = sk;
        skillsRow.appendChild(span);
      });

      const actions = document.createElement('div');
      actions.className = 'mp-card-actions';

      const isOwner = Boolean(currentUser && currentUser.uid === item.ownerUid && !item.isStarter);

      if (isOwner) {
        const revBtn = document.createElement('button');
        revBtn.type = 'button';
        revBtn.className = 'btn btn-small';
        revBtn.textContent = `Review Proposals (${Number(item.applicantsCount) || 0})`;
        revBtn.addEventListener('click', () => openReviewProposalsModal(item));
        actions.appendChild(revBtn);

        if (item.status !== 'closed') {
          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = 'btn btn-small btn-outline';
          toggleBtn.textContent = item.status === 'open' ? 'Close Listing' : 'Reopen';
          toggleBtn.addEventListener('click', async () => {
            try {
              await fb.updateMarketplaceJob(item.id, { status: item.status === 'open' ? 'closed' : 'open' });
              showBanner('Listing status updated.', 'success');
            } catch (err) {
              showBanner(err?.message || 'Unable to update status.', 'error');
            }
          });
          actions.appendChild(toggleBtn);
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-small btn-outline';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', async () => {
          try {
            await fb.deleteMarketplaceJob(item.id);
            showBanner('Listing removed from marketplace.', 'success');
          } catch (err) {
            showBanner(err?.message || 'Unable to delete listing.', 'error');
          }
        });
        actions.appendChild(delBtn);
      } else {
        if (item.status !== 'closed') {
          const propBtn = document.createElement('button');
          propBtn.type = 'button';
          propBtn.className = 'btn btn-small';
          propBtn.textContent = item.listingType === 'client_job' ? 'Submit Proposal' : 'Book Capacity / Inquire';
          propBtn.addEventListener('click', () => openSubmitProposalModal(item));
          actions.appendChild(propBtn);
        }

        const dmBtn = document.createElement('a');
        dmBtn.href = `messages.html?dm=${encodeURIComponent(item.ownerUid)}&name=${encodeURIComponent(item.ownerName)}`;
        dmBtn.className = 'btn btn-small btn-outline';
        dmBtn.textContent = 'Direct Chat';
        actions.appendChild(dmBtn);

        const profBtn = document.createElement('a');
        profBtn.href = `member.html?uid=${encodeURIComponent(item.ownerUid)}&name=${encodeURIComponent(item.ownerName)}`;
        profBtn.className = 'btn btn-small btn-outline';
        profBtn.textContent = 'Profile';
        actions.appendChild(profBtn);
      }

      card.appendChild(head);
      card.appendChild(title);
      card.appendChild(metaStrip);
      card.appendChild(desc);
      if (skillsRow.children.length) card.appendChild(skillsRow);
      card.appendChild(actions);
      gridEl.appendChild(card);
    });
  }

  // Tab & Filter Listeners
  document.querySelectorAll('.mp-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.getAttribute('data-mp-tab') || 'all';
      document.querySelectorAll('.mp-tab-btn').forEach((b) => {
        const match = b === btn;
        b.classList.toggle('active', match);
        b.setAttribute('aria-selected', match ? 'true' : 'false');
      });
      renderMarketplace();
    });
  });

  searchInput?.addEventListener('input', renderMarketplace);
  categoryFilter?.addEventListener('change', renderMarketplace);
  statusFilter?.addEventListener('change', renderMarketplace);

  // Create Listing Modal
  const createModal = document.getElementById('mpCreateModal');
  const createForm = document.getElementById('mpCreateForm');
  const createFeedback = document.getElementById('mpCreateFeedback');

  function openCreateModal(defaultType) {
    const fb = window.FC_FIREBASE;
    const u = fb && fb.getCurrentUser ? fb.getCurrentUser() : null;
    if (!u || !u.emailVerified) {
      showBanner('Please sign in with a verified account (Freelancer or Client) to publish a Marketplace listing.', 'error');
      return;
    }
    const sel = document.getElementById('mpFormType');
    if (sel) sel.value = defaultType || 'client_job';
    if (createFeedback) createFeedback.textContent = '';
    createModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCreateModal() {
    createModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('openCreateJobBtn')?.addEventListener('click', () => openCreateModal('client_job'));
  document.getElementById('openCreateCapacityBtn')?.addEventListener('click', () => openCreateModal('freelancer_capacity'));
  document.getElementById('mpCreateClose')?.addEventListener('click', closeCreateModal);
  document.getElementById('mpCreateBackdrop')?.addEventListener('click', closeCreateModal);

  createForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fb = window.FC_FIREBASE;
    const btn = document.getElementById('mpCreateSubmitBtn');
    const listingType = document.getElementById('mpFormType')?.value || 'client_job';
    const title = (document.getElementById('mpFormTitle')?.value || '').trim();
    const category = document.getElementById('mpFormCategory')?.value || 'other';
    const budgetType = document.getElementById('mpFormBudgetType')?.value || 'hourly';
    const budgetMin = Number(document.getElementById('mpFormBudgetMin')?.value) || 0;
    const budgetMax = Math.max(budgetMin, Number(document.getElementById('mpFormBudgetMax')?.value) || budgetMin);
    const weeklyHours = Number(document.getElementById('mpFormHours')?.value) || 0;
    const timeline = (document.getElementById('mpFormTimeline')?.value || '').trim();
    const skillsRequired = document.getElementById('mpFormSkills')?.value || '';
    const location = (document.getElementById('mpFormLocation')?.value || '').trim();
    const description = (document.getElementById('mpFormDescription')?.value || '').trim();

    if (title.length < 3 || description.length < 10) {
      if (createFeedback) createFeedback.textContent = 'Title (min 3 chars) and description (min 10 chars) are required.';
      return;
    }

    if (btn) btn.disabled = true;
    if (createFeedback) createFeedback.textContent = 'Publishing listing...';

    try {
      await fb.createMarketplaceJob({
        listingType,
        title,
        category,
        budgetType,
        budgetMin,
        budgetMax,
        weeklyHours,
        timeline,
        skillsRequired,
        location,
        description
      });
      createForm.reset();
      closeCreateModal();
      showBanner('Your Marketplace listing is now live!', 'success');
    } catch (err) {
      if (createFeedback) createFeedback.textContent = err?.message || 'Unable to publish listing.';
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // Submit Proposal Modal
  const propModal = document.getElementById('mpProposalModal');
  const propForm = document.getElementById('mpProposalForm');
  const propFeedback = document.getElementById('mpPropFeedback');

  function openSubmitProposalModal(item) {
    const fb = window.FC_FIREBASE;
    const u = fb && fb.getCurrentUser ? fb.getCurrentUser() : null;
    if (!u || !u.emailVerified) {
      showBanner('Please sign in with a verified account to submit proposals or book freelancer capacity.', 'error');
      return;
    }
    activeProposalListing = item;
    const targetTitle = document.getElementById('mpPropTargetTitle');
    if (targetTitle) {
      targetTitle.textContent = `${item.title} — by ${item.ownerName} (${formatBudget(item)})`;
    }
    const rateIn = document.getElementById('mpPropRate');
    if (rateIn) rateIn.value = String(item.budgetMin || 75);
    if (propFeedback) propFeedback.textContent = '';
    propModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeProposalModal() {
    propModal.hidden = true;
    document.body.style.overflow = '';
    activeProposalListing = null;
  }

  document.getElementById('mpPropClose')?.addEventListener('click', closeProposalModal);
  document.getElementById('mpPropBackdrop')?.addEventListener('click', closeProposalModal);

  propForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!activeProposalListing) return;
    const fb = window.FC_FIREBASE;
    const btn = document.getElementById('mpPropSubmitBtn');
    const proposedRate = Number(document.getElementById('mpPropRate')?.value) || 0;
    const availabilityNote = (document.getElementById('mpPropAvail')?.value || '').trim();
    const coverLetter = (document.getElementById('mpPropCover')?.value || '').trim();

    if (coverLetter.length < 5) {
      if (propFeedback) propFeedback.textContent = 'Please include a short cover note (min 5 characters).';
      return;
    }

    if (btn) btn.disabled = true;
    if (propFeedback) propFeedback.textContent = 'Submitting proposal...';

    try {
      if (activeProposalListing.isStarter) {
        const u = fb.getCurrentUser();
        const stored = JSON.parse(localStorage.getItem(STARTER_PROPOSALS_KEY) || '[]');
        stored.push({
          id: 'sp-' + Date.now(),
          listingId: activeProposalListing.id,
          applicantUid: u.uid,
          applicantName: u.displayName || 'Verified Member',
          proposedRate,
          availabilityNote,
          coverLetter,
          status: 'pending',
          createdAt: Date.now()
        });
        localStorage.setItem(STARTER_PROPOSALS_KEY, JSON.stringify(stored));
        activeProposalListing.applicantsCount += 1;
        renderMarketplace();
      } else {
        await fb.submitJobProposal(activeProposalListing.id, {
          proposedRate,
          availabilityNote,
          coverLetter
        });
      }
      propForm.reset();
      closeProposalModal();
      showBanner('Proposal delivered successfully!', 'success');
    } catch (err) {
      if (propFeedback) propFeedback.textContent = err?.message || 'Unable to submit proposal.';
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // Review Proposals Modal (for listing owner)
  const revPropsModal = document.getElementById('mpReviewPropsModal');
  const revPropsBody = document.getElementById('mpRevPropsBody');

  async function openReviewProposalsModal(listing) {
    activeReviewListing = listing;
    const titleEl = document.getElementById('mpRevPropsTitle');
    if (titleEl) titleEl.textContent = `Proposals for: ${listing.title}`;
    revPropsBody.innerHTML = '';
    const loading = document.createElement('p');
    loading.textContent = 'Loading submitted proposals...';
    revPropsBody.appendChild(loading);
    revPropsModal.hidden = false;
    document.body.style.overflow = 'hidden';

    try {
      const proposals = await window.FC_FIREBASE.listJobProposals(listing.id, listing.ownerUid);
      revPropsBody.innerHTML = '';
      if (!proposals.length) {
        const empty = document.createElement('p');
        empty.className = 'marketplace-empty';
        empty.textContent = 'No proposals submitted for this listing yet.';
        revPropsBody.appendChild(empty);
        return;
      }

      proposals.forEach((p) => {
        const row = document.createElement('div');
        row.className = 'mp-proposal-card';

        const top = document.createElement('div');
        top.className = 'mp-proposal-top';

        const authorLink = document.createElement('a');
        authorLink.href = `member.html?uid=${encodeURIComponent(p.applicantUid)}&name=${encodeURIComponent(p.applicantName)}`;
        authorLink.className = 'mp-proposal-author';
        authorLink.textContent = p.applicantName;

        const meta = document.createElement('span');
        meta.className = 'mp-proposal-meta';
        meta.textContent = `$${Number(p.proposedRate).toLocaleString()} · Status: ${p.status.toUpperCase()}`;

        top.appendChild(authorLink);
        top.appendChild(meta);

        const body = document.createElement('p');
        body.className = 'mp-proposal-cover';
        body.textContent = p.coverLetter;

        row.appendChild(top);
        if (p.availabilityNote) {
          const av = document.createElement('div');
          av.className = 'mp-proposal-avail';
          av.textContent = `Availability: ${p.availabilityNote}`;
          row.appendChild(av);
        }
        row.appendChild(body);

        const acts = document.createElement('div');
        acts.className = 'mp-card-actions';

        if (p.status === 'pending') {
          const accBtn = document.createElement('button');
          accBtn.type = 'button';
          accBtn.className = 'btn btn-small';
          accBtn.textContent = 'Accept Proposal';
          accBtn.addEventListener('click', async () => {
            await window.FC_FIREBASE.updateProposalStatus(listing.id, p.id, 'accepted');
            openReviewProposalsModal(activeReviewListing);
          });

          const decBtn = document.createElement('button');
          decBtn.type = 'button';
          decBtn.className = 'btn btn-small btn-outline';
          decBtn.textContent = 'Decline';
          decBtn.addEventListener('click', async () => {
            await window.FC_FIREBASE.updateProposalStatus(listing.id, p.id, 'declined');
            openReviewProposalsModal(activeReviewListing);
          });

          acts.appendChild(accBtn);
          acts.appendChild(decBtn);
        }

        const msgBtn = document.createElement('a');
        msgBtn.href = `messages.html?dm=${encodeURIComponent(p.applicantUid)}&name=${encodeURIComponent(p.applicantName)}`;
        msgBtn.className = 'btn btn-small btn-outline';
        msgBtn.textContent = 'Message Applicant';
        acts.appendChild(msgBtn);

        row.appendChild(acts);
        revPropsBody.appendChild(row);
      });
    } catch (err) {
      revPropsBody.innerHTML = '';
      const errP = document.createElement('p');
      errP.textContent = err?.message || 'Unable to load proposals.';
      revPropsBody.appendChild(errP);
    }
  }

  function closeReviewPropsModal() {
    revPropsModal.hidden = true;
    document.body.style.overflow = '';
  }

  document.getElementById('mpRevPropsClose')?.addEventListener('click', closeReviewPropsModal);
  document.getElementById('mpRevPropsBackdrop')?.addEventListener('click', closeReviewPropsModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCreateModal();
      closeProposalModal();
      closeReviewPropsModal();
    }
  });

  async function initMarketplace() {
    renderMarketplace();
    const fb = window.FC_FIREBASE;
    if (!fb) return;

    if (typeof fb.listPublicProfiles === 'function') {
      try {
        publicProfiles = await fb.listPublicProfiles(80);
        renderMarketplace();
      } catch (err) {
        console.warn('Public directory load note:', err);
      }
    }

    if (typeof fb.subscribeMarketplaceJobs === 'function') {
      if (unsubJobs) unsubJobs();
      unsubJobs = fb.subscribeMarketplaceJobs(
        (items) => {
          cloudListings = items;
          renderMarketplace();
        },
        (err) => {
          console.warn('Marketplace sync note:', err);
        }
      );
    }
  }

  window.addEventListener('fc-auth-changed', renderMarketplace);
  initMarketplace();
});
