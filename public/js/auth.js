document.addEventListener('DOMContentLoaded', function() {
  const authShell = document.getElementById('authShell');
  const tabLoginBtn = document.getElementById('tabLoginBtn');
  const tabSignupBtn = document.getElementById('tabSignupBtn');
  const track = document.getElementById('authPanelsTrack');
  const loginPanel = document.getElementById('loginPanel');
  const signupPanel = document.getElementById('signupPanel');
  const asideTitle = document.getElementById('authAsideTitle');
  const asideSubtitle = document.getElementById('authAsideSubtitle');
  const feedbackEl = document.getElementById('authFeedback');

  const signedInBox = document.getElementById('authSignedInBox');
  const interactiveArea = document.getElementById('authInteractiveArea');
  const signedInName = document.getElementById('authSignedInName');
  const signedInEmail = document.getElementById('authSignedInEmail');
  const alreadySignOutBtn = document.getElementById('authAlreadySignOutBtn');

  const googleLoginBtn = document.getElementById('googleLoginBtn');
  const googleSignupBtn = document.getElementById('googleSignupBtn');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');
  const loginSubmitBtn = document.getElementById('loginSubmitBtn');
  const signupSubmitBtn = document.getElementById('signupSubmitBtn');

  if (!authShell || !track) return;

  function showFeedback(message, type = 'error') {
    if (!feedbackEl) return;
    if (!message) {
      feedbackEl.textContent = '';
      feedbackEl.className = 'auth-feedback';
      return;
    }
    feedbackEl.textContent = message;
    feedbackEl.className = 'auth-feedback visible ' + type;
  }

  function setMode(mode, updateUrl = true) {
    const isSignup = mode === 'signup';
    authShell.setAttribute('data-mode', isSignup ? 'signup' : 'login');

    if (tabLoginBtn && tabSignupBtn) {
      tabLoginBtn.classList.toggle('active', !isSignup);
      tabLoginBtn.setAttribute('aria-selected', isSignup ? 'false' : 'true');
      tabSignupBtn.classList.toggle('active', isSignup);
      tabSignupBtn.setAttribute('aria-selected', isSignup ? 'true' : 'false');
    }

    if (loginPanel && signupPanel) {
      loginPanel.setAttribute('aria-hidden', isSignup ? 'true' : 'false');
      signupPanel.setAttribute('aria-hidden', isSignup ? 'false' : 'true');
    }

    if (asideTitle && asideSubtitle) {
      if (isSignup) {
        asideTitle.innerHTML = 'Join <span class="orange-text">Freelancer\'s Colony</span>';
        asideSubtitle.textContent = 'Create your free member profile to sync digital bundles, revisit AI strategy sessions, and use interactive freelancer tools.';
      } else {
        asideTitle.innerHTML = 'Welcome Back to <span class="orange-text">Freelancer\'s Colony</span>';
        asideSubtitle.textContent = 'Sign in to access your personalized freelancer dashboard, synced shopping cart, saved AI conversations, and interactive planning tools.';
      }
    }

    showFeedback('');

    if (updateUrl && window.history && window.history.replaceState) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set('mode', isSignup ? 'signup' : 'login');
      window.history.replaceState({}, '', nextUrl.toString());
    }
  }

  const params = new URLSearchParams(window.location.search);
  const initialMode = params.get('mode') === 'signup' ? 'signup' : 'login';
  setMode(initialMode, false);

  tabLoginBtn?.addEventListener('click', () => setMode('login'));
  tabSignupBtn?.addEventListener('click', () => setMode('signup'));

  document.querySelectorAll('.auth-text-switch').forEach(btn => {
    btn.addEventListener('click', () => {
      setMode(btn.getAttribute('data-switch') || 'login');
    });
  });

  // Password visibility toggle
  document.querySelectorAll('.auth-eye-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      const input = targetId ? document.getElementById(targetId) : null;
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      const icon = btn.querySelector('i');
      if (icon) {
        icon.classList.toggle('fa-eye', !show);
        icon.classList.toggle('fa-eye-slash', show);
      }
    });
  });

  function formatAuthError(err) {
    const code = err && err.code ? String(err.code) : '';
    const msg = err && err.message ? String(err.message) : 'Authentication failed. Please try again.';
    if (code === 'auth/popup-closed-by-user') return 'Google sign-in popup was closed before finishing.';
    if (code === 'auth/cancelled-popup-request') return 'Sign-in request was replaced by a new attempt.';
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Incorrect email or password. Please check your credentials or continue with Google.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'An account with this email already exists. Switch to Login or sign in with Google.';
    }
    if (code === 'auth/weak-password') {
      return 'Please choose a password with at least 6 characters.';
    }
    if (code === 'auth/operation-not-allowed') {
      return 'Email/Password sign-in is currently disabled in Firebase Authentication. Enable the Email/Password provider in Firebase Console (Authentication → Sign-in method), or use "Continue with Google" above right now.';
    }
    if (code === 'auth/unauthorized-domain') {
      return 'This domain must be authorized in Firebase Console → Authentication → Settings → Authorized domains.';
    }
    return msg;
  }

  function renderSignedInState(user) {
    if (!signedInBox || !interactiveArea) return;
    if (user) {
      signedInBox.hidden = false;
      interactiveArea.hidden = true;
      if (signedInName) signedInName.textContent = `Welcome, ${user.displayName || 'Member'}!`;
      if (signedInEmail) {
        signedInEmail.textContent = user.email
          ? `Signed in as ${user.email}. Your cart, profile, and tools are ready.`
          : 'Your account session is active and ready.';
      }
    } else {
      signedInBox.hidden = true;
      interactiveArea.hidden = false;
    }
  }

  function redirectAfterAuth() {
    const nextDest = params.get('redirect') || 'profile.html';
    setTimeout(() => {
      window.location.href = nextDest;
    }, 550);
  }

  async function handleGoogleAuth(triggerBtn) {
    if (!window.FC_FIREBASE) {
      showFeedback('Authentication service is still initializing. Please try again in a second.');
      return;
    }
    showFeedback('');
    const prevHtml = triggerBtn.innerHTML;
    triggerBtn.disabled = true;
    triggerBtn.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i> <span>Connecting Google...</span>';

    try {
      await window.FC_FIREBASE.signInWithGoogle();
      showFeedback('Signed in with Google! Redirecting to your Profile Dashboard...', 'success');
      redirectAfterAuth();
    } catch (err) {
      showFeedback(formatAuthError(err), 'error');
    } finally {
      triggerBtn.disabled = false;
      triggerBtn.innerHTML = prevHtml;
    }
  }

  function getSelectedSignupAccountType() {
    const checked = document.querySelector('input[name="signupAccountType"]:checked');
    const val = checked ? checked.value : 'freelancer';
    return val === 'client' || val === 'hybrid' ? val : 'freelancer';
  }

  googleLoginBtn?.addEventListener('click', () => handleGoogleAuth(googleLoginBtn));
  googleSignupBtn?.addEventListener('click', () => {
    window.FC_FIREBASE?.setPendingAccountType?.(getSelectedSignupAccountType());
    handleGoogleAuth(googleSignupBtn);
  });

  loginForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = (document.getElementById('loginEmail')?.value || '').trim();
    const password = document.getElementById('loginPassword')?.value || '';
    if (!email || !password) {
      showFeedback('Please enter both your email address and password.');
      return;
    }
    if (!window.FC_FIREBASE) {
      showFeedback('Authentication service is loading. Please try again.');
      return;
    }

    showFeedback('');
    loginSubmitBtn.disabled = true;
    const prevHtml = loginSubmitBtn.innerHTML;
    loginSubmitBtn.innerHTML = '<span>Signing In...</span> <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';

    try {
      await window.FC_FIREBASE.signInWithEmail(email, password);
      showFeedback('Welcome back! Redirecting to your Profile Dashboard...', 'success');
      redirectAfterAuth();
    } catch (err) {
      showFeedback(formatAuthError(err), 'error');
    } finally {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.innerHTML = prevHtml;
    }
  });

  signupForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = (document.getElementById('signupName')?.value || '').trim();
    const email = (document.getElementById('signupEmail')?.value || '').trim();
    const password = document.getElementById('signupPassword')?.value || '';
    const accountType = getSelectedSignupAccountType();
    if (!name || !email || password.length < 6) {
      showFeedback('Please enter your name, a valid email, and a password of at least 6 characters.');
      return;
    }
    if (!window.FC_FIREBASE) {
      showFeedback('Authentication service is loading. Please try again.');
      return;
    }

    showFeedback('');
    signupSubmitBtn.disabled = true;
    const prevHtml = signupSubmitBtn.innerHTML;
    signupSubmitBtn.innerHTML = '<span>Creating Account...</span> <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';

    try {
      await window.FC_FIREBASE.signUpWithEmail(name, email, password, accountType);
      showFeedback('Account created! Redirecting to your Profile Dashboard...', 'success');
      redirectAfterAuth();
    } catch (err) {
      showFeedback(formatAuthError(err), 'error');
    } finally {
      signupSubmitBtn.disabled = false;
      signupSubmitBtn.innerHTML = prevHtml;
    }
  });

  alreadySignOutBtn?.addEventListener('click', () => {
    window.FC_FIREBASE?.signOut().then(() => {
      renderSignedInState(null);
    }).catch(() => {});
  });

  if (window.FC_FIREBASE && typeof window.FC_FIREBASE.onAuthChange === 'function') {
    window.FC_FIREBASE.onAuthChange(renderSignedInState);
  } else {
    window.addEventListener('fc-auth-changed', (e) => {
      renderSignedInState(e && e.detail ? e.detail.user : null);
    });
  }
});
