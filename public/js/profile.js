document.addEventListener('DOMContentLoaded', function() {
  const MEMBER_DIRECTORY_KEY = 'fc_member_directory_v1';

  const avatarLg = document.getElementById('profileAvatarLg');
  const roleBadge = document.getElementById('profileRoleBadge');
  const verifyBadge = document.getElementById('profileVerifyBadge');
  const heroName = document.getElementById('profileHeroName');
  const heroHeadline = document.getElementById('profileHeroHeadline');
  const viewPublicBtn = document.getElementById('profileViewPublicBtn');
  const settingsPreviewBtn = document.getElementById('settingsPreviewPublicBtn');
  const loginBtn = document.getElementById('profileLoginBtn');
  const signupBtn = document.getElementById('profileSignupBtn');
  const signOutBtn = document.getElementById('profileSignOutBtn');
  const themeQuickBtn = document.getElementById('profileThemeQuickBtn');
  const verifyBanner = document.getElementById('profileVerifyBanner');
  const resendVerifyBtn = document.getElementById('resendVerifyBtn');
  const refreshVerifyBtn = document.getElementById('refreshVerifyBtn');

  const kpiCartValue = document.getElementById('kpiCartValue');
  const kpiChatsValue = document.getElementById('kpiChatsValue');
  const kpiRateValue = document.getElementById('kpiRateValue');
  const kpiSyncValue = document.getElementById('kpiSyncValue');

  const dashCartContainer = document.getElementById('dashCartContainer');
  const dashChatsContainer = document.getElementById('dashChatsContainer');
  const editGuestNotice = document.getElementById('profileEditGuestNotice');
  const profileEditForm = document.getElementById('profileEditForm');
  const profSaveBtn = document.getElementById('profSaveBtn');
  const profSaveFeedback = document.getElementById('profSaveFeedback');

  const photoPreview = document.getElementById('profPhotoPreview');
  const photoUrlInput = document.getElementById('profPhotoUrl');
  const photoFileInput = document.getElementById('profPhotoFile');
  const photoUploadBtn = document.getElementById('profPhotoUploadBtn');
  const photoFeedback = document.getElementById('profPhotoFeedback');

  const expListEl = document.getElementById('profExpList');
  const addExpRowBtn = document.getElementById('addExpRowBtn');
  const projectsListEl = document.getElementById('profProjectsList');
  const addProjectRowBtn = document.getElementById('addProjectRowBtn');

  let experienceRows = [];
  let projectRows = [];
  let activeUid = '';

  const tabBtns = document.querySelectorAll('.dashboard-tab');
  const tabPanels = document.querySelectorAll('.dashboard-panel');

  function activateTab(tabId) {
    tabBtns.forEach(btn => {
      const match = btn.getAttribute('data-dash-tab') === tabId;
      btn.classList.toggle('active', match);
      btn.setAttribute('aria-selected', match ? 'true' : 'false');
    });
    tabPanels.forEach(panel => {
      panel.classList.toggle('active', panel.id === 'dashPanel-' + tabId);
    });
  }

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      activateTab(btn.getAttribute('data-dash-tab'));
    });
  });

  if (window.location.hash === '#dashPanel-settings' || window.location.hash === '#settings') {
    activateTab('settings');
  }

  // Tools shortcuts
  document.querySelectorAll('[data-ai-role]').forEach(btn => {
    btn.addEventListener('click', () => {
      const role = btn.getAttribute('data-ai-role') || 'assistant';
      if (window.FC_CHATBOT) window.FC_CHATBOT.open(role);
    });
  });

  document.getElementById('dashOpenChatHistoryBtn')?.addEventListener('click', () => {
    if (window.FC_CHATBOT) window.FC_CHATBOT.openHistory();
  });

  document.getElementById('dashNewChatBtn')?.addEventListener('click', () => {
    if (window.FC_CHATBOT) window.FC_CHATBOT.open('assistant');
  });

  document.getElementById('dashOpenSearchBtn')?.addEventListener('click', () => {
    if (window.FC_OPEN_SEARCH) window.FC_OPEN_SEARCH('');
  });

  themeQuickBtn?.addEventListener('click', () => {
    const navThemeBtn = document.getElementById('navThemeBtn');
    if (navThemeBtn) navThemeBtn.click();
  });

  signOutBtn?.addEventListener('click', () => {
    window.FC_FIREBASE?.signOut().catch(() => {});
  });

  function safeImageUrl(raw) {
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
        .map(s => s[0].toUpperCase())
        .join('') || 'FC'
    );
  }

  function writeMemberDirectoryCache(profile) {
    if (!profile || !profile.uid) return;
    try {
      const cache = JSON.parse(localStorage.getItem(MEMBER_DIRECTORY_KEY) || '{}') || {};
      cache[profile.uid] = {
        uid: profile.uid,
        displayName: profile.displayName,
        accountType: profile.accountType || 'freelancer',
        headline: profile.headline || '',
        photoURL: profile.photoURL || '',
        bio: profile.bio || '',
        careerSummary: profile.careerSummary || '',
        yearsExperience: Number(profile.yearsExperience) || 0,
        availability: profile.availability || 'available',
        capacityHoursPerWeek: Number(profile.capacityHoursPerWeek) || 0,
        capacityNote: profile.capacityNote || '',
        publicLocation: profile.publicLocation || profile.location || '',
        languages: Array.isArray(profile.languages) ? profile.languages : ['English'],
        skills: Array.isArray(profile.skills) ? profile.skills : [],
        hourlyRate: Number(profile.hourlyRate) || 0,
        projectRateMin: Number(profile.projectRateMin) || 0,
        education: Array.isArray(profile.education) ? profile.education : [],
        experience: Array.isArray(profile.experience) ? profile.experience : [],
        projects: Array.isArray(profile.projects) ? profile.projects : [],
        socialLinks: profile.socialLinks || {}
      };
      localStorage.setItem(MEMBER_DIRECTORY_KEY, JSON.stringify(cache));
    } catch {
      // ignore storage limits
    }
  }

  function renderAvatarContainer(container, photoUrl, displayName) {
    if (!container) return;
    const clean = safeImageUrl(photoUrl);
    container.innerHTML = '';
    if (clean) {
      const img = document.createElement('img');
      img.src = clean;
      img.alt = displayName || 'Member portrait';
      img.onerror = function() {
        container.textContent = getInitials(displayName);
      };
      container.appendChild(img);
    } else {
      container.textContent = getInitials(displayName);
    }
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
      reader.readAsDataURL(file);
    });
  }

  async function uploadImageAsset(file) {
    if (!file) throw new Error('No file selected.');
    if (file.size > 12 * 1024 * 1024) {
      throw new Error(`"${file.name}" exceeds the 12 MB upload limit.`);
    }
    const token = window.FC_FIREBASE && window.FC_FIREBASE.getIdToken ? await window.FC_FIREBASE.getIdToken() : null;
    if (!token) throw new Error('Please sign in first to upload images.');
    const dataUrl = await readFileAsDataUrl(file);
    const res = await fetch('/api/community/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        filename: file.name,
        mimeType: file.type || 'application/octet-stream',
        dataBase64: dataUrl
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Upload failed.');
    }
    if (!data.url) throw new Error('Server did not return an uploaded file URL.');
    return data.url;
  }

  photoUploadBtn?.addEventListener('click', () => {
    photoFileInput?.click();
  });

  photoFileInput?.addEventListener('change', async () => {
    const file = photoFileInput.files && photoFileInput.files[0];
    if (!file) return;
    if (photoFeedback) photoFeedback.textContent = 'Uploading portrait...';
    photoUploadBtn.disabled = true;
    try {
      const url = await uploadImageAsset(file);
      if (photoUrlInput) photoUrlInput.value = url;
      const currentName = (document.getElementById('profDisplayName')?.value || heroName?.textContent || 'FC').trim();
      renderAvatarContainer(photoPreview, url, currentName);
      renderAvatarContainer(avatarLg, url, currentName);
      if (photoFeedback) photoFeedback.textContent = 'Portrait uploaded. Click Save & Publish Portfolio below.';
    } catch (err) {
      if (photoFeedback) photoFeedback.textContent = err && err.message ? err.message : 'Upload failed.';
    } finally {
      photoUploadBtn.disabled = false;
      photoFileInput.value = '';
    }
  });

  photoUrlInput?.addEventListener('input', () => {
    const currentName = (document.getElementById('profDisplayName')?.value || heroName?.textContent || 'FC').trim();
    renderAvatarContainer(photoPreview, photoUrlInput.value, currentName);
  });

  // Experience Timeline Builder
  function renderExpRows() {
    if (!expListEl) return;
    expListEl.innerHTML = '';
    if (!experienceRows.length) {
      const hint = document.createElement('p');
      hint.className = 'estimator-copy-feedback';
      hint.textContent = 'No career entries added yet. Click "Add Role" to showcase your career trajectory.';
      expListEl.appendChild(hint);
      return;
    }

    experienceRows.forEach((row, idx) => {
      const card = document.createElement('div');
      card.className = 'studio-repeater-item';

      const top = document.createElement('div');
      top.className = 'studio-repeater-top';
      const title = document.createElement('strong');
      title.textContent = `Role #${idx + 1}`;
      const remBtn = document.createElement('button');
      remBtn.type = 'button';
      remBtn.className = 'btn btn-small btn-outline';
      remBtn.textContent = 'Remove';
      remBtn.addEventListener('click', () => {
        experienceRows.splice(idx, 1);
        renderExpRows();
      });
      top.appendChild(title);
      top.appendChild(remBtn);

      const grid = document.createElement('div');
      grid.className = 'profile-form-grid';

      const roleWrap = createField('Title / Role', 'text', row.role || '', 120, 'e.g., Senior UI Designer', v => { row.role = v; });
      const compWrap = createField('Company / Studio', 'text', row.company || '', 120, 'e.g., Acme Studio', v => { row.company = v; });
      const perWrap = createField('Period', 'text', row.period || '', 60, 'e.g., 2022 — Present', v => { row.period = v; });

      grid.appendChild(roleWrap);
      grid.appendChild(compWrap);
      grid.appendChild(perWrap);

      const sumWrap = createTextareaField('Impact & Responsibilities', row.summary || '', 400, 2, 'Key deliverables or outcomes achieved...', v => { row.summary = v; });

      card.appendChild(top);
      card.appendChild(grid);
      card.appendChild(sumWrap);
      expListEl.appendChild(card);
    });
  }

  addExpRowBtn?.addEventListener('click', () => {
    if (experienceRows.length >= 8) return;
    experienceRows.push({
      id: 'exp-' + Date.now() + '-' + (experienceRows.length + 1),
      role: '',
      company: '',
      period: '',
      summary: ''
    });
    renderExpRows();
  });

  // Portfolio Projects Builder
  function renderProjectRows() {
    if (!projectsListEl) return;
    projectsListEl.innerHTML = '';
    if (!projectRows.length) {
      const hint = document.createElement('p');
      hint.className = 'estimator-copy-feedback';
      hint.textContent = 'No portfolio projects added yet. Click "Add Project" to build your visual case study showcase.';
      projectsListEl.appendChild(hint);
      return;
    }

    projectRows.forEach((proj, idx) => {
      const card = document.createElement('div');
      card.className = 'studio-repeater-item';

      const top = document.createElement('div');
      top.className = 'studio-repeater-top';
      const title = document.createElement('strong');
      title.textContent = `Case Study #${idx + 1}`;
      const remBtn = document.createElement('button');
      remBtn.type = 'button';
      remBtn.className = 'btn btn-small btn-outline';
      remBtn.textContent = 'Remove';
      remBtn.addEventListener('click', () => {
        projectRows.splice(idx, 1);
        renderProjectRows();
      });
      top.appendChild(title);
      top.appendChild(remBtn);

      const grid = document.createElement('div');
      grid.className = 'profile-form-grid';
      grid.appendChild(createField('Project Title', 'text', proj.title || '', 140, 'e.g., SaaS Analytics Redesign', v => { proj.title = v; }));
      grid.appendChild(createField('Category', 'text', proj.category || '', 60, 'e.g., UI/UX · Full-Stack', v => { proj.category = v; }));
      grid.appendChild(createField('Year', 'text', proj.year || '', 20, '2025', v => { proj.year = v; }));
      grid.appendChild(createField('Your Role', 'text', proj.role || '', 100, 'e.g., Lead Designer', v => { proj.role = v; }));
      grid.appendChild(createField('Live Project URL (optional)', 'url', proj.liveUrl || '', 400, 'https://example.com', v => { proj.liveUrl = v; }));

      // Cover URL + Upload button
      const coverField = document.createElement('div');
      coverField.className = 'auth-field';
      const coverLbl = document.createElement('label');
      coverLbl.textContent = 'Project Cover Image';
      const coverRow = document.createElement('div');
      coverRow.className = 'studio-project-cover-row';
      const coverInput = document.createElement('input');
      coverInput.type = 'text';
      coverInput.maxLength = 500;
      coverInput.placeholder = '/uploads/... or https://...';
      coverInput.value = proj.coverUrl || '';
      coverInput.style.flex = '1';
      coverInput.addEventListener('input', () => { proj.coverUrl = coverInput.value; });

      const fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = 'image/png,image/jpeg,image/webp,image/gif';
      fileIn.hidden = true;

      const upBtn = document.createElement('button');
      upBtn.type = 'button';
      upBtn.className = 'btn btn-small btn-outline';
      upBtn.textContent = 'Upload Cover';
      upBtn.addEventListener('click', () => fileIn.click());

      fileIn.addEventListener('change', async () => {
        const f = fileIn.files && fileIn.files[0];
        if (!f) return;
        upBtn.disabled = true;
        upBtn.textContent = 'Uploading...';
        try {
          const url = await uploadImageAsset(f);
          proj.coverUrl = url;
          coverInput.value = url;
          upBtn.textContent = 'Uploaded';
        } catch {
          upBtn.textContent = 'Retry Upload';
        } finally {
          upBtn.disabled = false;
          fileIn.value = '';
        }
      });

      coverRow.appendChild(coverInput);
      coverRow.appendChild(fileIn);
      coverRow.appendChild(upBtn);
      coverField.appendChild(coverLbl);
      coverField.appendChild(coverRow);
      grid.appendChild(coverField);

      const sumWrap = createTextareaField('Project Summary & Scope', proj.summary || '', 600, 2, 'What problem did you solve and how?', v => { proj.summary = v; });
      const outWrap = createField('Measurable Outcome (optional)', 'text', proj.outcome || '', 180, 'e.g., Increased checkout conversion by 32%', v => { proj.outcome = v; });

      card.appendChild(top);
      card.appendChild(grid);
      card.appendChild(sumWrap);
      card.appendChild(outWrap);
      projectsListEl.appendChild(card);
    });
  }

  addProjectRowBtn?.addEventListener('click', () => {
    if (projectRows.length >= 8) return;
    projectRows.push({
      id: 'proj-' + Date.now() + '-' + (projectRows.length + 1),
      title: '',
      category: 'Case Study',
      year: String(new Date().getFullYear()),
      role: '',
      summary: '',
      outcome: '',
      coverUrl: '',
      liveUrl: ''
    });
    renderProjectRows();
  });

  function createField(labelText, type, initialVal, maxLen, placeholder, onChange) {
    const wrap = document.createElement('div');
    wrap.className = 'auth-field';
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    const inp = document.createElement('input');
    inp.type = type;
    inp.maxLength = maxLen;
    inp.placeholder = placeholder || '';
    inp.value = initialVal || '';
    inp.addEventListener('input', () => onChange(inp.value));
    wrap.appendChild(lbl);
    wrap.appendChild(inp);
    return wrap;
  }

  function createTextareaField(labelText, initialVal, maxLen, rows, placeholder, onChange) {
    const wrap = document.createElement('div');
    wrap.className = 'auth-field';
    const lbl = document.createElement('label');
    lbl.textContent = labelText;
    const ta = document.createElement('textarea');
    ta.rows = rows || 2;
    ta.maxLength = maxLen;
    ta.placeholder = placeholder || '';
    ta.value = initialVal || '';
    ta.addEventListener('input', () => onChange(ta.value));
    wrap.appendChild(lbl);
    wrap.appendChild(ta);
    return wrap;
  }

  // Built-in Quote & Invoice Estimator
  const estClientName = document.getElementById('estClientName');
  const estHours = document.getElementById('estHours');
  const estRate = document.getElementById('estRate');
  const estDepositPct = document.getElementById('estDepositPct');
  const estResults = document.getElementById('estimatorResults');
  const copyQuoteBtn = document.getElementById('copyQuoteBtn');
  const copyQuoteFeedback = document.getElementById('copyQuoteFeedback');

  function getQuoteNumbers() {
    const hours = Math.max(1, Number(estHours?.value) || 20);
    const rate = Math.max(1, Number(estRate?.value) || 65);
    const depositPct = Math.min(100, Math.max(0, Number(estDepositPct?.value) || 50));
    const total = hours * rate;
    const deposit = (total * depositPct) / 100;
    const balance = total - deposit;
    return {
      client: (estClientName?.value || 'Client Project').trim(),
      hours,
      rate,
      depositPct,
      total,
      deposit,
      balance
    };
  }

  function renderEstimator() {
    if (!estResults) return;
    const q = getQuoteNumbers();
    estResults.innerHTML = `
      <div class="estimator-stat">
        <span>Total Project Quote</span>
        <strong>$${q.total.toFixed(2)}</strong>
      </div>
      <div class="estimator-stat">
        <span>Upfront Deposit (${q.depositPct}%)</span>
        <strong>$${q.deposit.toFixed(2)}</strong>
      </div>
      <div class="estimator-stat">
        <span>Final Delivery Balance</span>
        <strong>$${q.balance.toFixed(2)}</strong>
      </div>
    `;
  }

  [estClientName, estHours, estRate, estDepositPct].forEach(el => {
    el?.addEventListener('input', renderEstimator);
  });
  renderEstimator();

  copyQuoteBtn?.addEventListener('click', () => {
    const q = getQuoteNumbers();
    const summary = [
      `Project Estimate: ${q.client}`,
      `Scope: ${q.hours} hrs @ $${q.rate.toFixed(2)}/hr`,
      `Total Investment: $${q.total.toFixed(2)} USD`,
      `Kickoff Deposit (${q.depositPct}%): $${q.deposit.toFixed(2)} USD`,
      `Final Balance on Delivery: $${q.balance.toFixed(2)} USD`
    ].join('\n');

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(summary).then(() => {
        if (copyQuoteFeedback) copyQuoteFeedback.textContent = 'Quote summary copied to clipboard!';
      }).catch(() => {
        if (copyQuoteFeedback) copyQuoteFeedback.textContent = 'Unable to copy automatically.';
      });
    }
  });

  // Render Cart Tab & KPI
  function renderDashboardCart() {
    const cart = window.FC_STORE ? window.FC_STORE.getCart() : [];
    const totalQty = cart.reduce((sum, i) => sum + (Number(i.qty) || 1), 0);
    const totalPrice = window.FC_STORE ? window.FC_STORE.getTotalPrice(cart) : 0;

    if (kpiCartValue) {
      kpiCartValue.textContent = `${totalQty} item${totalQty === 1 ? '' : 's'} ($${totalPrice.toFixed(2)})`;
    }

    if (!dashCartContainer) return;
    dashCartContainer.innerHTML = '';

    if (!cart.length) {
      dashCartContainer.innerHTML = `
        <div class="dashboard-empty-card">
          <i class="fas fa-shopping-bag" aria-hidden="true"></i>
          <h3>Your Cart Is Empty</h3>
          <p>Browse our digital toolkits, client systems, and templates in the Digital Store.</p>
          <a href="digital-product-store.html" class="btn btn-small">Visit Digital Store</a>
        </div>
      `;
      return;
    }

    const list = document.createElement('div');
    list.className = 'dash-list';

    cart.forEach(item => {
      const unit = parseFloat(String(item.price || '0').replace(/[^0-9.]/g, '')) || 0;
      const qty = Math.max(1, Number(item.qty) || 1);

      const row = document.createElement('div');
      row.className = 'dash-item-card';
      row.innerHTML = `
        <div class="dash-item-info">
          <h4></h4>
          <p>${item.price} each • Line total: <strong>$${(unit * qty).toFixed(2)}</strong></p>
        </div>
        <div class="dash-item-actions">
          <div class="cart-qty-control">
            <button type="button" class="cart-qty-btn dec-btn" aria-label="Decrease quantity">-</button>
            <span class="cart-qty-value">${qty}</span>
            <button type="button" class="cart-qty-btn inc-btn" aria-label="Increase quantity">+</button>
          </div>
          <a href="detail.html?type=product&id=${encodeURIComponent(item.id)}" class="btn btn-small btn-outline">Details</a>
          <button type="button" class="btn btn-small rem-btn">Remove</button>
        </div>
      `;
      row.querySelector('h4').textContent = item.title;
      row.querySelector('.dec-btn').addEventListener('click', () => window.FC_STORE?.updateQty(item.id, -1));
      row.querySelector('.inc-btn').addEventListener('click', () => window.FC_STORE?.updateQty(item.id, 1));
      row.querySelector('.rem-btn').addEventListener('click', () => window.FC_STORE?.removeItem(item.id));
      list.appendChild(row);
    });

    const summaryBar = document.createElement('div');
    summaryBar.className = 'dash-cart-summary';
    summaryBar.innerHTML = `
      <div>
        <span>Estimated Subtotal</span>
        <strong>$${totalPrice.toFixed(2)}</strong>
      </div>
      <div class="dashboard-inline-actions">
        <button type="button" class="btn btn-small btn-outline" id="dashClearCartBtn">Clear Cart</button>
        <a href="detail.html?type=cart" class="btn btn-small">Proceed to Checkout</a>
      </div>
    `;
    summaryBar.querySelector('#dashClearCartBtn').addEventListener('click', () => window.FC_STORE?.clearCart());

    dashCartContainer.appendChild(list);
    dashCartContainer.appendChild(summaryBar);
  }

  // Render Chat History Tab & KPI
  function renderDashboardChats() {
    const sessions = window.FC_CHATBOT && typeof window.FC_CHATBOT.getSessions === 'function'
      ? window.FC_CHATBOT.getSessions()
      : [];

    if (kpiChatsValue) {
      kpiChatsValue.textContent = `${sessions.length} session${sessions.length === 1 ? '' : 's'}`;
    }

    if (!dashChatsContainer) return;
    dashChatsContainer.innerHTML = '';

    if (!sessions.length) {
      dashChatsContainer.innerHTML = `
        <div class="dashboard-empty-card">
          <i class="fas fa-comments" aria-hidden="true"></i>
          <h3>No Saved AI Chat Sessions</h3>
          <p>Ask Colony Assistant a question about pricing, outreach, or coding to save sessions automatically.</p>
          <button type="button" class="btn btn-small" id="dashEmptyStartChat">Open Colony Assistant</button>
        </div>
      `;
      dashChatsContainer.querySelector('#dashEmptyStartChat')?.addEventListener('click', () => {
        window.FC_CHATBOT?.open('assistant');
      });
      return;
    }

    const list = document.createElement('div');
    list.className = 'dash-list';
    sessions.forEach(session => {
      const lastMsg = session.messages[session.messages.length - 1];
      const dateStr = session.updatedAt ? new Date(session.updatedAt).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : 'Saved';
      const card = document.createElement('div');
      card.className = 'dash-item-card';
      card.innerHTML = `
        <div class="dash-item-info">
          <h4></h4>
          <p class="dash-chat-preview"></p>
          <span class="dash-chat-meta"></span>
        </div>
        <div class="dash-item-actions">
          <button type="button" class="btn btn-small resume-chat-btn">Resume Chat</button>
          <button type="button" class="btn btn-small btn-outline delete-chat-btn" aria-label="Delete session"><i class="fas fa-trash-alt" aria-hidden="true"></i></button>
        </div>
      `;
      card.querySelector('h4').textContent = session.title || 'Saved Conversation';
      card.querySelector('.dash-chat-preview').textContent = lastMsg ? lastMsg.text.slice(0, 120) : '';
      card.querySelector('.dash-chat-meta').textContent = `${session.role.toUpperCase()} • ${session.messages.length} messages • ${dateStr}`;
      card.querySelector('.resume-chat-btn').addEventListener('click', () => window.FC_CHATBOT?.loadSession(session.id));
      card.querySelector('.delete-chat-btn').addEventListener('click', () => window.FC_CHATBOT?.deleteSession(session.id));
      list.appendChild(card);
    });
    dashChatsContainer.appendChild(list);
  }

  function updatePublicProfileLinks(uid, displayName) {
    const memberUrl = uid
      ? `member.html?uid=${encodeURIComponent(uid)}`
      : `member.html?name=${encodeURIComponent(displayName || 'Colony Member')}`;
    if (viewPublicBtn) {
      viewPublicBtn.href = memberUrl;
      viewPublicBtn.hidden = !uid;
    }
    if (settingsPreviewBtn) {
      settingsPreviewBtn.href = memberUrl;
      settingsPreviewBtn.hidden = !uid;
    }
    if (avatarLg) {
      avatarLg.style.cursor = uid ? 'pointer' : '';
      avatarLg.title = uid ? 'View Public Member Portfolio' : '';
      avatarLg.onclick = uid ? () => { window.location.href = memberUrl; } : null;
    }
    if (heroName) {
      heroName.style.cursor = uid ? 'pointer' : '';
      heroName.title = uid ? 'View Public Member Portfolio' : '';
      heroName.onclick = uid ? () => { window.location.href = memberUrl; } : null;
    }
  }

  async function renderUserWorkspace(user) {
    if (!user) {
      activeUid = '';
      if (avatarLg) avatarLg.textContent = 'FC';
      if (roleBadge) roleBadge.textContent = 'Guest Workspace';
      if (verifyBadge) verifyBadge.hidden = true;
      if (heroName) heroName.textContent = 'Freelancer Member Workspace';
      if (heroHeadline) heroHeadline.textContent = 'Sign in to sync your profile, cart, and AI chat history across devices — or launch any tool below right now.';
      updatePublicProfileLinks('', '');
      if (loginBtn) loginBtn.hidden = false;
      if (signupBtn) signupBtn.hidden = false;
      if (signOutBtn) signOutBtn.hidden = true;
      if (verifyBanner) verifyBanner.hidden = true;
      if (editGuestNotice) editGuestNotice.hidden = false;
      if (profileEditForm) profileEditForm.style.display = 'none';
      if (kpiRateValue) kpiRateValue.textContent = 'Not set';
      if (kpiSyncValue) kpiSyncValue.textContent = 'Local Browser Storage';
      return;
    }

    activeUid = user.uid;
    if (loginBtn) loginBtn.hidden = true;
    if (signupBtn) signupBtn.hidden = true;
    if (signOutBtn) signOutBtn.hidden = false;

    const currentName = user.displayName || user.email || 'Member';
    renderAvatarContainer(avatarLg, user.photoURL, currentName);
    renderAvatarContainer(photoPreview, user.photoURL, currentName);
    updatePublicProfileLinks(user.uid, currentName);

    if (roleBadge) roleBadge.textContent = 'Verified Colony Member';
    if (verifyBadge) {
      verifyBadge.hidden = false;
      verifyBadge.className = 'profile-verify-badge ' + (user.emailVerified ? 'verified' : 'unverified');
      verifyBadge.innerHTML = user.emailVerified
        ? '<i class="fas fa-check-circle" aria-hidden="true"></i> Verified'
        : '<i class="fas fa-exclamation-triangle" aria-hidden="true"></i> Unverified Email';
    }

    if (verifyBanner) verifyBanner.hidden = Boolean(user.emailVerified);
    if (heroName) heroName.textContent = currentName;
    if (heroHeadline) heroHeadline.textContent = user.email || 'Independent Freelancer & Colony Member';

    if (!user.emailVerified) {
      if (roleBadge) roleBadge.textContent = 'Member (Verification Needed)';
      if (editGuestNotice) editGuestNotice.hidden = false;
      if (profileEditForm) profileEditForm.style.display = 'none';
      if (kpiSyncValue) kpiSyncValue.textContent = 'Local Until Email Verified';
      return;
    }

    if (editGuestNotice) editGuestNotice.hidden = true;
    if (profileEditForm) profileEditForm.style.display = '';
    if (kpiSyncValue) kpiSyncValue.textContent = 'Cloud Synced (Firestore)';

    try {
      const profile = await window.FC_FIREBASE.getProfile();
      if (profile) {
        writeMemberDirectoryCache(profile);
        const nameToShow = profile.displayName || currentName;
        if (heroName) heroName.textContent = nameToShow;
        if (heroHeadline) heroHeadline.textContent = profile.headline || user.email || 'Independent Freelancer & Member';
        if (kpiRateValue) {
          kpiRateValue.textContent = profile.hourlyRate > 0 ? `$${profile.hourlyRate}/hr` : 'Not set';
        }
        if (profile.hourlyRate > 0 && estRate) {
          estRate.value = String(profile.hourlyRate);
          renderEstimator();
        }
        renderAvatarContainer(avatarLg, profile.photoURL || user.photoURL, nameToShow);
        renderAvatarContainer(photoPreview, profile.photoURL || user.photoURL, nameToShow);
        updatePublicProfileLinks(user.uid, nameToShow);

        const accountRoleLabel =
          profile.accountType === 'client'
            ? 'Client Member'
            : profile.accountType === 'hybrid'
              ? 'Freelancer & Client'
              : 'Freelancer Member';
        if (roleBadge) roleBadge.textContent = accountRoleLabel;

        if (photoUrlInput) photoUrlInput.value = profile.photoURL || '';
        document.getElementById('profDisplayName').value = profile.displayName || '';
        const accSel = document.getElementById('profAccountType');
        if (accSel) accSel.value = profile.accountType || 'freelancer';
        document.getElementById('profHeadline').value = profile.headline || '';
        document.getElementById('profAvailability').value = profile.availability || 'available';
        const capHoursEl = document.getElementById('profCapacityHours');
        if (capHoursEl) capHoursEl.value = String(profile.capacityHoursPerWeek ?? 25);
        const capNoteEl = document.getElementById('profCapacityNote');
        if (capNoteEl) capNoteEl.value = profile.capacityNote || '';
        document.getElementById('profYearsExp').value = profile.yearsExperience > 0 ? String(profile.yearsExperience) : '';
        document.getElementById('profHourlyRate').value = profile.hourlyRate > 0 ? String(profile.hourlyRate) : '';
        document.getElementById('profProjectRateMin').value = profile.projectRateMin > 0 ? String(profile.projectRateMin) : '';
        document.getElementById('profPublicLocation').value = profile.publicLocation || '';
        document.getElementById('profLanguages').value = Array.isArray(profile.languages) ? profile.languages.join(', ') : '';
        document.getElementById('profSkills').value = Array.isArray(profile.skills) ? profile.skills.join(', ') : '';
        document.getElementById('profLocation').value = profile.location || '';
        document.getElementById('profWebsite').value = (profile.socialLinks && profile.socialLinks.website) || profile.website || '';
        document.getElementById('profBio').value = profile.bio || '';
        document.getElementById('profCareerSummary').value = profile.careerSummary || '';
        document.getElementById('profEducation').value = Array.isArray(profile.education) ? profile.education.join('\n') : '';

        const links = profile.socialLinks || {};
        document.getElementById('profSocialLinkedin').value = links.linkedin || '';
        document.getElementById('profSocialGithub').value = links.github || '';
        document.getElementById('profSocialBehance').value = links.behance || '';
        document.getElementById('profSocialTwitter').value = links.twitter || '';

        experienceRows = Array.isArray(profile.experience) ? profile.experience.map(item => ({ ...item })) : [];
        projectRows = Array.isArray(profile.projects) ? profile.projects.map(item => ({ ...item })) : [];
        renderExpRows();
        renderProjectRows();
      }
    } catch (err) {
      console.error('Failed to load member profile:', err);
    }
  }

  resendVerifyBtn?.addEventListener('click', async () => {
    try {
      resendVerifyBtn.disabled = true;
      await window.FC_FIREBASE.resendVerification();
      resendVerifyBtn.textContent = 'Verification Email Sent!';
    } catch (err) {
      resendVerifyBtn.textContent = err && err.message ? err.message : 'Unable to send right now';
    } finally {
      setTimeout(() => {
        resendVerifyBtn.disabled = false;
        resendVerifyBtn.textContent = 'Resend Verification Email';
      }, 3500);
    }
  });

  refreshVerifyBtn?.addEventListener('click', async () => {
    refreshVerifyBtn.disabled = true;
    try {
      await window.FC_FIREBASE.reloadUser();
    } finally {
      refreshVerifyBtn.disabled = false;
    }
  });

  profileEditForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!window.FC_FIREBASE) return;

    const displayName = (document.getElementById('profDisplayName')?.value || '').trim();
    if (!displayName) {
      if (profSaveFeedback) profSaveFeedback.textContent = 'Display name cannot be empty.';
      return;
    }

    profSaveBtn.disabled = true;
    if (profSaveFeedback) profSaveFeedback.textContent = 'Publishing portfolio...';

    const eduLines = (document.getElementById('profEducation')?.value || '')
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean)
      .slice(0, 6);

    const cleanedExp = experienceRows
      .filter(r => r.role && r.role.trim() && r.company && r.company.trim())
      .slice(0, 8);

    const cleanedProjects = projectRows
      .filter(p => p.title && p.title.trim() && p.summary && p.summary.trim())
      .slice(0, 8);

    const websiteVal = document.getElementById('profWebsite')?.value || '';

    try {
      const updated = await window.FC_FIREBASE.saveProfile({
        displayName,
        accountType: document.getElementById('profAccountType')?.value || 'freelancer',
        headline: document.getElementById('profHeadline')?.value || '',
        photoURL: photoUrlInput?.value || '',
        availability: document.getElementById('profAvailability')?.value || 'available',
        capacityHoursPerWeek: document.getElementById('profCapacityHours')?.value ?? 25,
        capacityNote: document.getElementById('profCapacityNote')?.value || '',
        yearsExperience: document.getElementById('profYearsExp')?.value || 0,
        hourlyRate: document.getElementById('profHourlyRate')?.value || 0,
        projectRateMin: document.getElementById('profProjectRateMin')?.value || 0,
        publicLocation: document.getElementById('profPublicLocation')?.value || '',
        languages: document.getElementById('profLanguages')?.value || 'English',
        skills: document.getElementById('profSkills')?.value || '',
        location: document.getElementById('profLocation')?.value || '',
        website: websiteVal,
        bio: document.getElementById('profBio')?.value || '',
        careerSummary: document.getElementById('profCareerSummary')?.value || '',
        education: eduLines,
        experience: cleanedExp,
        projects: cleanedProjects,
        socialLinks: {
          website: websiteVal,
          linkedin: document.getElementById('profSocialLinkedin')?.value || '',
          github: document.getElementById('profSocialGithub')?.value || '',
          behance: document.getElementById('profSocialBehance')?.value || '',
          twitter: document.getElementById('profSocialTwitter')?.value || ''
        }
      });

      writeMemberDirectoryCache(updated);
      if (roleBadge) {
        roleBadge.textContent =
          updated.accountType === 'client'
            ? 'Client Member'
            : updated.accountType === 'hybrid'
              ? 'Freelancer & Client'
              : 'Freelancer Member';
      }
      if (heroName) heroName.textContent = updated.displayName;
      if (heroHeadline) heroHeadline.textContent = updated.headline || updated.email;
      if (kpiRateValue) kpiRateValue.textContent = updated.hourlyRate > 0 ? `$${updated.hourlyRate}/hr` : 'Not set';
      renderAvatarContainer(avatarLg, updated.photoURL, updated.displayName);
      renderAvatarContainer(photoPreview, updated.photoURL, updated.displayName);
      updatePublicProfileLinks(updated.uid || activeUid, updated.displayName);
      if (profSaveFeedback) profSaveFeedback.textContent = 'Portfolio published and synced cleanly!';
    } catch (err) {
      if (profSaveFeedback) profSaveFeedback.textContent = err && err.message ? err.message : 'Save failed.';
    } finally {
      profSaveBtn.disabled = false;
    }
  });

  renderExpRows();
  renderProjectRows();
  renderDashboardCart();
  renderDashboardChats();

  window.addEventListener('fc-cart-updated', renderDashboardCart);
  window.addEventListener('fc-chat-sessions-updated', renderDashboardChats);
  if (window.FC_CHATBOT && typeof window.FC_CHATBOT.subscribe === 'function') {
    window.FC_CHATBOT.subscribe(renderDashboardChats);
  }

  if (window.FC_FIREBASE && typeof window.FC_FIREBASE.onAuthChange === 'function') {
    window.FC_FIREBASE.onAuthChange(renderUserWorkspace);
  } else {
    renderUserWorkspace(null);
    window.addEventListener('fc-auth-changed', (e) => {
      renderUserWorkspace(e && e.detail ? e.detail.user : null);
    });
  }
});
