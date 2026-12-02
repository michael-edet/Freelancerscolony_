document.addEventListener('DOMContentLoaded', function() {
  const avatarLg = document.getElementById('profileAvatarLg');
  const roleBadge = document.getElementById('profileRoleBadge');
  const verifyBadge = document.getElementById('profileVerifyBadge');
  const heroName = document.getElementById('profileHeroName');
  const heroHeadline = document.getElementById('profileHeroHeadline');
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

  // Hydrate User Profile State
  function getInitials(name) {
    return String(name || 'FC')
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(s => s[0].toUpperCase())
      .join('') || 'FC';
  }

  async function renderUserWorkspace(user) {
    if (!user) {
      if (avatarLg) avatarLg.textContent = 'FC';
      if (roleBadge) roleBadge.textContent = 'Guest Workspace';
      if (verifyBadge) verifyBadge.hidden = true;
      if (heroName) heroName.textContent = 'Freelancer Member Workspace';
      if (heroHeadline) heroHeadline.textContent = 'Sign in to sync your profile, cart, and AI chat history across devices — or launch any tool below right now.';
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

    if (loginBtn) loginBtn.hidden = true;
    if (signupBtn) signupBtn.hidden = true;
    if (signOutBtn) signOutBtn.hidden = false;

    if (avatarLg) {
      if (user.photoURL) {
        avatarLg.innerHTML = `<img src="${user.photoURL}" alt="${user.displayName || 'Profile Avatar'}">`;
      } else {
        avatarLg.textContent = getInitials(user.displayName || user.email);
      }
    }

    if (roleBadge) roleBadge.textContent = 'Verified Colony Member';
    if (verifyBadge) {
      verifyBadge.hidden = false;
      verifyBadge.className = 'profile-verify-badge ' + (user.emailVerified ? 'verified' : 'unverified');
      verifyBadge.innerHTML = user.emailVerified
        ? '<i class="fas fa-check-circle" aria-hidden="true"></i> Verified'
        : '<i class="fas fa-exclamation-triangle" aria-hidden="true"></i> Unverified Email';
    }

    if (verifyBanner) verifyBanner.hidden = Boolean(user.emailVerified);
    if (heroName) heroName.textContent = user.displayName || user.email || 'Member';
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
        if (heroName) heroName.textContent = profile.displayName || user.displayName || 'Member';
        if (heroHeadline) heroHeadline.textContent = profile.headline || user.email || 'Independent Freelancer & Member';
        if (kpiRateValue) {
          kpiRateValue.textContent = profile.hourlyRate > 0 ? `$${profile.hourlyRate}/hr` : 'Not set';
        }
        if (profile.hourlyRate > 0 && estRate) {
          estRate.value = String(profile.hourlyRate);
          renderEstimator();
        }
        document.getElementById('profDisplayName').value = profile.displayName || '';
        document.getElementById('profHeadline').value = profile.headline || '';
        document.getElementById('profHourlyRate').value = profile.hourlyRate > 0 ? String(profile.hourlyRate) : '';
        document.getElementById('profSkills').value = Array.isArray(profile.skills) ? profile.skills.join(', ') : '';
        document.getElementById('profLocation').value = profile.location || '';
        document.getElementById('profWebsite').value = profile.website || '';
        document.getElementById('profBio').value = profile.bio || '';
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
    if (profSaveFeedback) profSaveFeedback.textContent = 'Saving...';

    try {
      const updated = await window.FC_FIREBASE.saveProfile({
        displayName,
        headline: document.getElementById('profHeadline')?.value || '',
        hourlyRate: document.getElementById('profHourlyRate')?.value || 0,
        skills: document.getElementById('profSkills')?.value || '',
        location: document.getElementById('profLocation')?.value || '',
        website: document.getElementById('profWebsite')?.value || '',
        bio: document.getElementById('profBio')?.value || ''
      });
      if (heroName) heroName.textContent = updated.displayName;
      if (heroHeadline) heroHeadline.textContent = updated.headline || updated.email;
      if (kpiRateValue) kpiRateValue.textContent = updated.hourlyRate > 0 ? `$${updated.hourlyRate}/hr` : 'Not set';
      if (profSaveFeedback) profSaveFeedback.textContent = 'Profile saved cleanly!';
    } catch (err) {
      if (profSaveFeedback) profSaveFeedback.textContent = err && err.message ? err.message : 'Save failed.';
    } finally {
      profSaveBtn.disabled = false;
    }
  });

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
