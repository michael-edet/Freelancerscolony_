document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_POSTS_KEY = 'fc_community_posts_v1';
  const STORAGE_COMMENTS_KEY = 'fc_community_comments_v1';
  const STORAGE_SAVED_KEY = 'fc_community_saved_v1';

  const CATEGORY_LABELS = {
    discussion: 'Discussion',
    showcase: 'Project Showcase',
    opportunity: 'Job & Collab',
    resource: 'Resource & Doc',
    audio: 'Audio & Voice Note',
    question: 'Question & Help'
  };

  const STARTER_POSTS = [
    {
      id: 'starter-welcome-showcase',
      authorUid: 'colony-team',
      authorName: 'Michael Edet',
      authorHeadline: "Founder · Freelancer's Colony",
      visibility: 'public',
      category: 'showcase',
      title: 'Welcome to the Interactive Freelancer Community Hub',
      body: 'Share your latest design shots, voice notes, rate calculators, and downloadable checklists directly inside this space. Upload pictures, audio tracks, PDFs, or project archives and get constructive feedback from fellow members. #showcase #freelancing #community',
      attachments: [
        {
          id: 'att-starter-img-1',
          name: 'colony-workspace-preview.png',
          url: '../image/20250705_210026.png',
          mimeType: 'image/png',
          kind: 'image',
          size: 428000
        }
      ],
      tags: ['showcase', 'freelancing', 'community'],
      likedBy: ['seed-u1', 'seed-u2', 'seed-u3'],
      likesCount: 14,
      commentsCount: 2,
      sharesCount: 4,
      createdAt: Date.now() - 1000 * 60 * 60 * 5,
      updatedAt: Date.now() - 1000 * 60 * 60 * 5,
      isStarter: true
    },
    {
      id: 'starter-pricing-checklist',
      authorUid: 'sarah-j',
      authorName: 'Sarah Johnson',
      authorHeadline: 'Brand & UI/UX Designer',
      visibility: 'public',
      category: 'resource',
      title: '2026 Client Discovery & Retainer Scoping Guide',
      body: 'Before jumping into Figma or code, running a 20-minute structured discovery call prevents 90% of scope creep. Here is our quick breakdown of milestones, revision caps, and payment schedules we use across design and web retainers. #pricing #retainers #templates',
      attachments: [],
      tags: ['pricing', 'retainers', 'templates'],
      likedBy: ['seed-u1', 'seed-u4'],
      likesCount: 9,
      commentsCount: 1,
      sharesCount: 3,
      createdAt: Date.now() - 1000 * 60 * 60 * 22,
      updatedAt: Date.now() - 1000 * 60 * 60 * 22,
      isStarter: true
    },
    {
      id: 'starter-collab-opportunity',
      authorUid: 'michael-t',
      authorName: 'Michael T.',
      authorHeadline: 'Full-Stack Web Developer',
      visibility: 'public',
      category: 'opportunity',
      title: 'Looking for an Audio Editor & Copywriter for Creator Series',
      body: 'Putting together a 6-episode interview series covering remote income workflows on mobile and laptop setups. Drop a comment or share your sample audio reel or writing link below! #opportunity #audio #copywriting',
      attachments: [],
      tags: ['opportunity', 'audio', 'copywriting'],
      likedBy: ['seed-u2'],
      likesCount: 6,
      commentsCount: 1,
      sharesCount: 2,
      createdAt: Date.now() - 1000 * 60 * 60 * 44,
      updatedAt: Date.now() - 1000 * 60 * 60 * 44,
      isStarter: true
    }
  ];

  const STARTER_COMMENTS = {
    'starter-welcome-showcase': [
      {
        id: 'sc-1',
        postId: 'starter-welcome-showcase',
        authorUid: 'amina-k',
        authorName: 'Amina K.',
        visibility: 'public',
        text: 'Uploading audio notes and PDF briefs directly inside posts makes feedback rounds so much faster.',
        createdAt: Date.now() - 1000 * 60 * 60 * 3
      },
      {
        id: 'sc-2',
        postId: 'starter-welcome-showcase',
        authorUid: 'david-o',
        authorName: 'David O.',
        visibility: 'public',
        text: 'Excited to share my mobile React workflow screenshots here this week!',
        createdAt: Date.now() - 1000 * 60 * 90
      }
    ],
    'starter-pricing-checklist': [
      {
        id: 'sc-3',
        postId: 'starter-pricing-checklist',
        authorUid: 'colony-team',
        authorName: 'Michael Edet',
        visibility: 'public',
        text: 'Great point on capping revision rounds upfront — saved us dozens of hours on recent builds.',
        createdAt: Date.now() - 1000 * 60 * 60 * 14
      }
    ],
    'starter-collab-opportunity': [
      {
        id: 'sc-4',
        postId: 'starter-collab-opportunity',
        authorUid: 'sarah-j',
        authorName: 'Sarah Johnson',
        visibility: 'public',
        text: 'Happy to help with episode cover graphics once you finalize the guest lineup.',
        createdAt: Date.now() - 1000 * 60 * 60 * 18
      }
    ]
  };

  // DOM References
  const memberWelcomeChip = document.getElementById('communityMemberWelcomeChip');
  const memberWelcomeText = document.getElementById('communityMemberWelcomeText');
  const memberMinimizedStack = document.getElementById('communityMemberMinimizedStack');
  const guestGate = document.getElementById('communityGuestGate');
  const composerCard = document.getElementById('communityComposerCard');
  const composerAvatar = document.getElementById('composerAvatar');
  const composerAuthorTitle = document.getElementById('composerAuthorTitle');
  const composerSyncNote = document.getElementById('composerSyncNote');
  const composerCancelEditBtn = document.getElementById('composerCancelEditBtn');
  const postForm = document.getElementById('communityPostForm');
  const postTitleInput = document.getElementById('postTitleInput');
  const postCategorySelect = document.getElementById('postCategorySelect');
  const postBodyInput = document.getElementById('postBodyInput');
  const postTagsInput = document.getElementById('postTagsInput');
  const dropZone = document.getElementById('composerDropZone');
  const postFileInput = document.getElementById('postFileInput');
  const postImageInput = document.getElementById('postImageInput');
  const postAudioInput = document.getElementById('postAudioInput');
  const postDocInput = document.getElementById('postDocInput');
  const pickImagesBtn = document.getElementById('pickImagesBtn');
  const pickAudioBtn = document.getElementById('pickAudioBtn');
  const pickDocsBtn = document.getElementById('pickDocsBtn');
  const attachmentsTray = document.getElementById('composerAttachmentsTray');
  const composerFeedback = document.getElementById('composerFeedback');
  const composerFileCounter = document.getElementById('composerFileCounter');
  const publishPostBtn = document.getElementById('publishPostBtn');

  const feedList = document.getElementById('communityFeedList');
  const feedStatus = document.getElementById('communityFeedStatus');
  const filterBtns = document.querySelectorAll('.feed-filter-btn');
  const sidebarCatBtns = document.querySelectorAll('.sidebar-cat-btn');
  const searchInput = document.getElementById('communitySearchInput');
  const sortSelect = document.getElementById('communitySortSelect');
  const activeTagBar = document.getElementById('communityActiveTagBar');
  const activeTagName = document.getElementById('communityActiveTagName');
  const clearTagFilterBtn = document.getElementById('clearTagFilterBtn');
  const pulseTotalPosts = document.getElementById('pulseTotalPosts');
  const pulseTotalMedia = document.getElementById('pulseTotalMedia');
  const pulseTotalLikes = document.getElementById('pulseTotalLikes');
  const sidebarOpenChatBtn = document.getElementById('sidebarOpenChatBtn');
  const ctaAction = document.getElementById('communityCtaAction');

  const lightboxModal = document.getElementById('communityLightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDownloadLink = document.getElementById('lightboxDownloadLink');

  const confirmModal = document.getElementById('communityConfirmModal');
  const confirmModalTitle = document.getElementById('confirmModalTitle');
  const confirmModalMessage = document.getElementById('confirmModalMessage');
  const confirmDeleteActionBtn = document.getElementById('confirmDeleteActionBtn');

  let currentUser = null;
  let userProfileHeadline = '';
  let posts = [];
  let commentsByPost = {};
  let savedPostIds = new Set();
  let expandedComments = new Set();
  let openSharePostId = null;
  let pendingAttachments = [];
  let editingPostId = null;
  let isUploading = false;
  let isSubmittingPost = false;
  let confirmCallback = null;

  let activeMediaFilter = 'all';
  let activeCategoryFilter = 'all';
  let activeTagFilter = '';
  let searchQuery = '';
  let sortMode = 'newest';

  const highlightedPostId = new URLSearchParams(window.location.search).get('post') || '';

  // Utilities
  function initialsFor(name) {
    const parts = String(name || 'FC').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'FC';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function formatBytes(bytes) {
    const b = Number(bytes) || 0;
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatRelativeTime(ts) {
    if (!ts) return 'Recently';
    const diffSec = Math.max(0, Math.floor((Date.now() - Number(ts)) / 1000));
    if (diffSec < 60) return 'Just now';
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    if (diffSec < 604800) return `${Math.floor(diffSec / 86400)}d ago`;
    return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
  }

  const STARTER_AVATARS = {
    'colony-team': '/src/assets/images/portrait_michael_edet_1796281140593.jpg',
    'sarah-j': '/src/assets/images/portrait_sarah_johnson_1796281142327.jpg',
    'michael-t': '/src/assets/images/portrait_michael_tech_1796281142114.jpg',
    'amina-k': '/src/assets/images/portrait_amina_khalid_1796281141208.jpg',
    'david-o': '/src/assets/images/portrait_michael_tech_1796281142114.jpg'
  };

  function getMemberProfileUrl(uid, name) {
    if (window.FC_GET_MEMBER_URL) {
      return window.FC_GET_MEMBER_URL(uid, name);
    }
    const cleanUid = String(uid || '').trim();
    const cleanName = String(name || '').trim();
    if (cleanUid) return `member.html?uid=${encodeURIComponent(cleanUid)}`;
    return `member.html?name=${encodeURIComponent(cleanName || 'Colony Member')}`;
  }

  function safePortraitUrl(url) {
    const s = String(url || '').trim();
    if (!s) return '';
    if (
      s.startsWith('https://') ||
      s.startsWith('http://') ||
      s.startsWith('/uploads/') ||
      s.startsWith('/src/assets/') ||
      s.startsWith('/image/') ||
      s.startsWith('../')
    ) {
      return s;
    }
    return '';
  }

  function resolveMemberPhoto(uid, name, explicitUrl) {
    const direct = safePortraitUrl(explicitUrl);
    if (direct) return direct;
    if (currentUser && uid && uid === currentUser.uid && currentUser.photoURL) {
      const own = safePortraitUrl(currentUser.photoURL);
      if (own) return own;
    }
    try {
      const dir = JSON.parse(localStorage.getItem('fc_member_directory_v1') || '{}');
      if (uid && dir && dir[uid] && dir[uid].photoURL) {
        const cached = safePortraitUrl(dir[uid].photoURL);
        if (cached) return cached;
      }
    } catch {
      // ignore storage errors
    }
    if (uid && STARTER_AVATARS[uid]) return STARTER_AVATARS[uid];
    const lowerName = String(name || '').trim().toLowerCase();
    if (lowerName.includes('michael edet')) return STARTER_AVATARS['colony-team'];
    if (lowerName.startsWith('sarah j')) return STARTER_AVATARS['sarah-j'];
    if (lowerName.startsWith('michael t') || lowerName.startsWith('marcus t')) return STARTER_AVATARS['michael-t'];
    if (lowerName.startsWith('amina k') || lowerName.startsWith('lisa m') || lowerName.startsWith('priya k')) return STARTER_AVATARS['amina-k'];
    return '';
  }

  function populateAvatarBadge(container, uid, name, explicitPhotoUrl) {
    if (!container) return;
    const displayName = name || 'Colony Member';
    const photo = resolveMemberPhoto(uid, displayName, explicitPhotoUrl);
    container.innerHTML = '';
    if (photo) {
      const img = document.createElement('img');
      img.src = photo;
      img.alt = displayName;
      img.onerror = function () {
        container.textContent = initialsFor(displayName);
      };
      container.appendChild(img);
    } else {
      container.textContent = initialsFor(displayName);
    }
  }

  function isSafeMediaUrl(url) {
    const s = String(url || '').trim();
    if (!s) return false;
    const lower = s.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('vbscript:')) return false;
    return s.startsWith('/uploads/') || s.startsWith('../image/') || s.startsWith('/image/') || s.startsWith('/src/assets/') || s.startsWith('https://') || s.startsWith('http://') || s.startsWith('blob:');
  }

  function getDocExtension(filename) {
    const parts = String(filename || '').split('.');
    return parts.length > 1 ? parts.pop().toUpperCase().slice(0, 5) : 'FILE';
  }

  function getDocIconClass(filename) {
    const ext = getDocExtension(filename).toLowerCase();
    if (ext === 'pdf') return 'fas fa-file-pdf';
    if (ext === 'doc' || ext === 'docx') return 'fas fa-file-word';
    if (ext === 'xls' || ext === 'xlsx' || ext === 'csv') return 'fas fa-file-excel';
    if (ext === 'ppt' || ext === 'pptx') return 'fas fa-file-powerpoint';
    if (ext === 'zip') return 'fas fa-file-archive';
    if (ext === 'txt' || ext === 'md') return 'fas fa-file-lines';
    return 'fas fa-file-alt';
  }

  function loadLocalData() {
    try {
      const rawPosts = localStorage.getItem(STORAGE_POSTS_KEY);
      if (rawPosts) {
        const parsed = JSON.parse(rawPosts);
        if (Array.isArray(parsed) && parsed.length > 0) {
          posts = parsed;
        } else {
          posts = [...STARTER_POSTS];
        }
      } else {
        posts = [...STARTER_POSTS];
      }
    } catch {
      posts = [...STARTER_POSTS];
    }

    try {
      const rawComments = localStorage.getItem(STORAGE_COMMENTS_KEY);
      if (rawComments) {
        const parsed = JSON.parse(rawComments);
        commentsByPost = parsed && typeof parsed === 'object' ? { ...STARTER_COMMENTS, ...parsed } : { ...STARTER_COMMENTS };
      } else {
        commentsByPost = { ...STARTER_COMMENTS };
      }
    } catch {
      commentsByPost = { ...STARTER_COMMENTS };
    }

    try {
      const rawSaved = localStorage.getItem(STORAGE_SAVED_KEY);
      if (rawSaved) {
        const parsed = JSON.parse(rawSaved);
        if (Array.isArray(parsed)) savedPostIds = new Set(parsed.map(String));
      }
    } catch {
      savedPostIds = new Set();
    }
  }

  function saveLocalPosts() {
    try {
      localStorage.setItem(STORAGE_POSTS_KEY, JSON.stringify(posts.slice(0, 120)));
    } catch {
      // ignore quota errors
    }
  }

  function saveLocalComments() {
    try {
      localStorage.setItem(STORAGE_COMMENTS_KEY, JSON.stringify(commentsByPost));
    } catch {
      // ignore quota errors
    }
  }

  function saveLocalBookmarks() {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(Array.from(savedPostIds)));
    } catch {
      // ignore quota errors
    }
  }

  function showComposerFeedback(message, type) {
    if (!composerFeedback) return;
    if (!message) {
      composerFeedback.hidden = true;
      composerFeedback.textContent = '';
      composerFeedback.className = 'composer-feedback';
      return;
    }
    composerFeedback.hidden = false;
    composerFeedback.textContent = message;
    composerFeedback.className = `composer-feedback ${type || 'info'}`;
  }

  function showFeedStatus(message, type) {
    if (!feedStatus) return;
    if (!message) {
      feedStatus.hidden = true;
      feedStatus.textContent = '';
      return;
    }
    feedStatus.hidden = false;
    feedStatus.textContent = message;
    feedStatus.className = `community-feed-status ${type || 'info'}`;
  }

  function setEditMode(post) {
    if (!post) {
      editingPostId = null;
      if (composerCancelEditBtn) composerCancelEditBtn.hidden = true;
      if (publishPostBtn) {
        publishPostBtn.querySelector('span').textContent = 'Publish Post';
      }
      if (postForm) postForm.reset();
      pendingAttachments = [];
      renderAttachmentsTray();
      return;
    }
    editingPostId = post.id;
    if (postTitleInput) postTitleInput.value = post.title || '';
    if (postCategorySelect) postCategorySelect.value = post.category || 'discussion';
    if (postBodyInput) postBodyInput.value = post.body || '';
    if (postTagsInput) postTagsInput.value = (post.tags || []).join(', ');
    pendingAttachments = Array.isArray(post.attachments) ? post.attachments.map(a => ({ ...a })) : [];
    renderAttachmentsTray();
    if (composerCancelEditBtn) composerCancelEditBtn.hidden = false;
    if (publishPostBtn) {
      publishPostBtn.querySelector('span').textContent = 'Save Changes';
    }
    if (composerCard) {
      composerCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (postTitleInput) postTitleInput.focus();
  }

  function renderAttachmentsTray() {
    if (!attachmentsTray) return;
    attachmentsTray.innerHTML = '';
    if (composerFileCounter) {
      composerFileCounter.textContent = `${pendingAttachments.length} / 8 attachments ready`;
    }
    if (!pendingAttachments.length) {
      attachmentsTray.hidden = true;
      return;
    }
    attachmentsTray.hidden = false;

    pendingAttachments.forEach((att, idx) => {
      const chip = document.createElement('div');
      chip.className = `staged-attachment staged-${att.kind}`;

      if (att.kind === 'image' && isSafeMediaUrl(att.url)) {
        const thumb = document.createElement('img');
        thumb.src = att.url;
        thumb.alt = att.name;
        thumb.className = 'staged-thumb';
        chip.appendChild(thumb);
      } else if (att.kind === 'audio' && isSafeMediaUrl(att.url)) {
        const audioWrap = document.createElement('div');
        audioWrap.className = 'staged-audio-box';
        const icon = document.createElement('i');
        icon.className = 'fas fa-music';
        icon.setAttribute('aria-hidden', 'true');
        const audioEl = document.createElement('audio');
        audioEl.controls = true;
        audioEl.preload = 'metadata';
        audioEl.src = att.url;
        audioWrap.appendChild(icon);
        audioWrap.appendChild(audioEl);
        chip.appendChild(audioWrap);
      } else {
        const docIcon = document.createElement('div');
        docIcon.className = 'staged-doc-badge';
        docIcon.innerHTML = `<i class="${att.kind === 'video' ? 'fas fa-video' : getDocIconClass(att.name)}" aria-hidden="true"></i>`;
        chip.appendChild(docIcon);
      }

      const info = document.createElement('div');
      info.className = 'staged-info';
      const nameEl = document.createElement('strong');
      nameEl.textContent = att.name;
      const metaEl = document.createElement('span');
      metaEl.textContent = `${att.kind.toUpperCase()} · ${formatBytes(att.size)}`;
      info.appendChild(nameEl);
      info.appendChild(metaEl);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'staged-remove-btn';
      removeBtn.setAttribute('aria-label', `Remove ${att.name}`);
      removeBtn.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';
      removeBtn.addEventListener('click', () => {
        pendingAttachments.splice(idx, 1);
        renderAttachmentsTray();
      });

      chip.appendChild(info);
      chip.appendChild(removeBtn);
      attachmentsTray.appendChild(chip);
    });
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
      reader.readAsDataURL(file);
    });
  }

  async function handleFilesSelected(fileList) {
    if (!currentUser) {
      showComposerFeedback('Please sign in first to upload pictures, audio, or document files.', 'error');
      return;
    }
    const incomingFiles = Array.from(fileList || []);
    if (!incomingFiles.length) return;

    if (pendingAttachments.length + incomingFiles.length > 8) {
      showComposerFeedback('You can attach up to 8 files per post.', 'error');
      return;
    }

    const fb = window.FC_FIREBASE;
    const token = fb && fb.getIdToken ? await fb.getIdToken() : null;
    if (!token) {
      showComposerFeedback('Authentication token unavailable. Please refresh or sign in again.', 'error');
      return;
    }

    isUploading = true;
    if (publishPostBtn) publishPostBtn.disabled = true;
    showComposerFeedback(`Uploading ${incomingFiles.length} file(s)...`, 'info');

    let uploadedCount = 0;
    try {
      for (const file of incomingFiles) {
        if (file.size > 12 * 1024 * 1024) {
          throw new Error(`"${file.name}" exceeds the 12 MB per-file size limit.`);
        }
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
          throw new Error(data.error || `Failed to upload "${file.name}".`);
        }
        pendingAttachments.push({
          id: data.id,
          name: data.name,
          url: data.url,
          mimeType: data.mimeType,
          kind: data.kind,
          size: data.size
        });
        uploadedCount += 1;
        renderAttachmentsTray();
      }
      showComposerFeedback(`${uploadedCount} file${uploadedCount === 1 ? '' : 's'} attached and ready to publish.`, 'success');
    } catch (err) {
      showComposerFeedback(err && err.message ? err.message : 'File upload failed.', 'error');
    } finally {
      isUploading = false;
      if (publishPostBtn) publishPostBtn.disabled = false;
    }
  }

  function extractTags(bodyText, tagsInputText) {
    const found = new Set();
    String(tagsInputText || '')
      .split(',')
      .map(s => s.replace(/^#/, '').trim())
      .filter(Boolean)
      .forEach(t => found.add(t.slice(0, 40)));

    const matches = String(bodyText || '').match(/#[a-zA-Z0-9_\-]+/g) || [];
    matches.forEach(tag => {
      const clean = tag.slice(1).trim().slice(0, 40);
      if (clean) found.add(clean);
    });
    return Array.from(found).slice(0, 8);
  }

  function updatePulseStats() {
    if (pulseTotalPosts) pulseTotalPosts.textContent = String(posts.length);
    const totalMedia = posts.reduce((sum, p) => sum + (Array.isArray(p.attachments) ? p.attachments.length : 0), 0);
    if (pulseTotalMedia) pulseTotalMedia.textContent = String(totalMedia);
    const totalLikes = posts.reduce((sum, p) => sum + (Number(p.likesCount) || 0), 0);
    if (pulseTotalLikes) pulseTotalLikes.textContent = String(totalLikes);
  }

  function openLightbox(url, name) {
    if (!lightboxModal || !lightboxImg || !isSafeMediaUrl(url)) return;
    lightboxImg.src = url;
    lightboxImg.alt = name || 'Community photo';
    if (lightboxTitle) lightboxTitle.textContent = name || 'Image Preview';
    if (lightboxDownloadLink) {
      lightboxDownloadLink.href = url;
      lightboxDownloadLink.setAttribute('download', name || 'image');
    }
    lightboxModal.hidden = false;
  }

  function closeLightbox() {
    if (!lightboxModal) return;
    lightboxModal.hidden = true;
    if (lightboxImg) lightboxImg.src = '';
  }

  function openConfirmDialog(title, message, onConfirm) {
    if (!confirmModal) return;
    if (confirmModalTitle) confirmModalTitle.textContent = title;
    if (confirmModalMessage) confirmModalMessage.textContent = message;
    confirmCallback = onConfirm;
    confirmModal.hidden = false;
  }

  function closeConfirmDialog() {
    if (!confirmModal) return;
    confirmModal.hidden = true;
    confirmCallback = null;
  }

  function createAttachmentNodes(post) {
    const attachments = Array.isArray(post.attachments) ? post.attachments : [];
    if (!attachments.length) return null;

    const container = document.createElement('div');
    container.className = 'post-attachments-wrap';

    const images = attachments.filter(a => a.kind === 'image' && isSafeMediaUrl(a.url));
    const audios = attachments.filter(a => a.kind === 'audio' && isSafeMediaUrl(a.url));
    const videos = attachments.filter(a => a.kind === 'video' && isSafeMediaUrl(a.url));
    const docs = attachments.filter(a => a.kind === 'document' && isSafeMediaUrl(a.url));

    if (images.length) {
      const gallery = document.createElement('div');
      gallery.className = `post-image-gallery cols-${Math.min(3, images.length)}`;
      images.forEach(imgAtt => {
        const fig = document.createElement('button');
        fig.type = 'button';
        fig.className = 'post-image-tile';
        fig.setAttribute('aria-label', `Inspect ${imgAtt.name}`);
        const img = document.createElement('img');
        img.src = imgAtt.url;
        img.alt = imgAtt.name;
        img.loading = 'lazy';
        fig.appendChild(img);
        fig.addEventListener('click', () => openLightbox(imgAtt.url, imgAtt.name));
        gallery.appendChild(fig);
      });
      container.appendChild(gallery);
    }

    if (videos.length) {
      videos.forEach(vidAtt => {
        const vidCard = document.createElement('div');
        vidCard.className = 'post-video-card';
        const video = document.createElement('video');
        video.controls = true;
        video.preload = 'metadata';
        video.src = vidAtt.url;
        vidCard.appendChild(video);
        container.appendChild(vidCard);
      });
    }

    if (audios.length) {
      const audioStack = document.createElement('div');
      audioStack.className = 'post-audio-stack';
      audios.forEach(audAtt => {
        const card = document.createElement('div');
        card.className = 'post-audio-card';

        const header = document.createElement('div');
        header.className = 'post-audio-meta';
        header.innerHTML = '<span class="audio-disc-icon"><i class="fas fa-headphones" aria-hidden="true"></i></span>';
        const titleWrap = document.createElement('div');
        titleWrap.className = 'audio-track-text';
        const strong = document.createElement('strong');
        strong.textContent = audAtt.name;
        const sizeSpan = document.createElement('span');
        sizeSpan.textContent = `Audio Attachment · ${formatBytes(audAtt.size)}`;
        titleWrap.appendChild(strong);
        titleWrap.appendChild(sizeSpan);
        header.appendChild(titleWrap);

        const dl = document.createElement('a');
        dl.href = audAtt.url;
        dl.setAttribute('download', audAtt.name);
        dl.className = 'doc-download-btn';
        dl.title = `Download ${audAtt.name}`;
        dl.innerHTML = '<i class="fas fa-download" aria-hidden="true"></i>';
        header.appendChild(dl);

        const player = document.createElement('audio');
        player.controls = true;
        player.preload = 'metadata';
        player.src = audAtt.url;

        card.appendChild(header);
        card.appendChild(player);
        audioStack.appendChild(card);
      });
      container.appendChild(audioStack);
    }

    if (docs.length) {
      const docStack = document.createElement('div');
      docStack.className = 'post-doc-stack';
      docs.forEach(docAtt => {
        const card = document.createElement('div');
        card.className = 'post-doc-card';

        const iconBox = document.createElement('div');
        iconBox.className = 'post-doc-icon';
        iconBox.innerHTML = `<i class="${getDocIconClass(docAtt.name)}" aria-hidden="true"></i>`;

        const info = document.createElement('div');
        info.className = 'post-doc-info';
        const name = document.createElement('strong');
        name.textContent = docAtt.name;
        const meta = document.createElement('span');
        meta.textContent = `${getDocExtension(docAtt.name)} Document · ${formatBytes(docAtt.size)}`;
        info.appendChild(name);
        info.appendChild(meta);

        const actions = document.createElement('div');
        actions.className = 'post-doc-actions';

        if (/\.(pdf|txt|csv|md)$/i.test(docAtt.name)) {
          const openBtn = document.createElement('a');
          openBtn.href = docAtt.url;
          openBtn.target = '_blank';
          openBtn.rel = 'noopener noreferrer';
          openBtn.className = 'doc-open-btn';
          openBtn.textContent = 'View';
          actions.appendChild(openBtn);
        }

        const dl = document.createElement('a');
        dl.href = docAtt.url;
        dl.setAttribute('download', docAtt.name);
        dl.className = 'doc-download-btn';
        dl.innerHTML = '<i class="fas fa-download" aria-hidden="true"></i> Download';
        actions.appendChild(dl);

        card.appendChild(iconBox);
        card.appendChild(info);
        card.appendChild(actions);
        docStack.appendChild(card);
      });
      container.appendChild(docStack);
    }

    return container;
  }

  function appendPostBodyParagraphs(targetEl, bodyText) {
    const paragraphs = String(bodyText || '').split(/\n{2,}/);
    paragraphs.forEach(pText => {
      const p = document.createElement('p');
      const lines = pText.split('\n');
      lines.forEach((line, lineIdx) => {
        if (lineIdx > 0) p.appendChild(document.createElement('br'));
        const tokens = line.split(/(#[a-zA-Z0-9_\-]+)/g);
        tokens.forEach(tok => {
          if (/^#[a-zA-Z0-9_\-]+$/.test(tok)) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'post-inline-hashtag';
            btn.textContent = tok;
            btn.addEventListener('click', () => {
              activeTagFilter = tok.slice(1);
              renderFeed();
            });
            p.appendChild(btn);
          } else {
            p.appendChild(document.createTextNode(tok));
          }
        });
      });
      targetEl.appendChild(p);
    });
  }

  function getFilteredAndSortedPosts() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = posts.filter(post => {
      if (activeCategoryFilter !== 'all' && post.category !== activeCategoryFilter) {
        return false;
      }
      if (activeTagFilter) {
        const lowerTag = activeTagFilter.toLowerCase();
        const hasTag = Array.isArray(post.tags) && post.tags.some(t => t.toLowerCase() === lowerTag);
        if (!hasTag) return false;
      }
      if (activeMediaFilter === 'saved' && !savedPostIds.has(post.id)) {
        return false;
      }
      if (activeMediaFilter === 'image' || activeMediaFilter === 'audio' || activeMediaFilter === 'document') {
        const hasKind = Array.isArray(post.attachments) && post.attachments.some(a => a.kind === activeMediaFilter);
        if (!hasKind) return false;
      }
      if (q) {
        const hay = [
          post.title,
          post.body,
          post.authorName,
          post.authorHeadline,
          ...(post.tags || []),
          ...(post.attachments || []).map(a => a.name)
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortMode === 'liked') {
        return (Number(b.likesCount) || 0) - (Number(a.likesCount) || 0);
      }
      if (sortMode === 'discussed') {
        const aComments = (commentsByPost[a.id] ? commentsByPost[a.id].length : Number(a.commentsCount) || 0);
        const bComments = (commentsByPost[b.id] ? commentsByPost[b.id].length : Number(b.commentsCount) || 0);
        return bComments - aComments;
      }
      return (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0);
    });

    return filtered;
  }

  async function toggleCommentsForPost(post) {
    if (expandedComments.has(post.id)) {
      expandedComments.delete(post.id);
      renderFeed();
      return;
    }
    expandedComments.add(post.id);
    if (!post.isStarter && currentUser && currentUser.emailVerified && window.FC_FIREBASE) {
      try {
        const cloudComments = await window.FC_FIREBASE.listCommunityComments(post.id);
        const localExisting = Array.isArray(commentsByPost[post.id]) ? commentsByPost[post.id] : [];
        const byId = new Map();
        localExisting.forEach(c => byId.set(c.id, c));
        cloudComments.forEach(c => byId.set(c.id, c));
        commentsByPost[post.id] = Array.from(byId.values()).sort((a, b) => a.createdAt - b.createdAt);
        saveLocalComments();
      } catch {
        // retain local comments on offline/unverified errors
      }
    }
    renderFeed();
  }

  async function handleLikePost(post) {
    if (!currentUser) {
      showFeedStatus('Please login or sign up to react to community posts.', 'info');
      return;
    }
    const uid = currentUser.uid;
    const currentLiked = Array.isArray(post.likedBy) ? [...post.likedBy] : [];
    const idx = currentLiked.indexOf(uid);
    if (idx >= 0) {
      currentLiked.splice(idx, 1);
      post.likesCount = Math.max(0, (Number(post.likesCount) || 1) - 1);
    } else {
      currentLiked.push(uid);
      post.likesCount = (Number(post.likesCount) || 0) + 1;
    }
    post.likedBy = currentLiked;
    saveLocalPosts();
    updatePulseStats();
    renderFeed();

    if (!post.isStarter && currentUser.emailVerified && window.FC_FIREBASE) {
      try {
        const synced = await window.FC_FIREBASE.toggleLikeCommunityPost(post.id);
        post.likedBy = synced.likedBy;
        post.likesCount = synced.likesCount;
        saveLocalPosts();
      } catch {
        // kept locally
      }
    }
  }

  async function recordShare(post) {
    post.sharesCount = (Number(post.sharesCount) || 0) + 1;
    saveLocalPosts();
    if (!post.isStarter && currentUser && currentUser.emailVerified && window.FC_FIREBASE) {
      try {
        post.sharesCount = await window.FC_FIREBASE.incrementShareCommunityPost(post.id);
        saveLocalPosts();
      } catch {
        // local count preserved
      }
    }
    renderFeed();
  }

  function renderFeed() {
    if (!feedList) return;
    updatePulseStats();

    if (activeTagBar && activeTagName) {
      if (activeTagFilter) {
        activeTagBar.hidden = false;
        activeTagName.textContent = `#${activeTagFilter}`;
      } else {
        activeTagBar.hidden = true;
      }
    }

    const list = getFilteredAndSortedPosts();
    feedList.innerHTML = '';

    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'community-empty-card';
      empty.innerHTML = '<i class="fas fa-comments" aria-hidden="true"></i>';
      const h = document.createElement('h3');
      h.textContent = 'No Matching Community Posts';
      const p = document.createElement('p');
      p.textContent = activeTagFilter || searchQuery || activeMediaFilter !== 'all' || activeCategoryFilter !== 'all'
        ? 'Try clearing your active filter or search term to view all posts.'
        : 'Be the first member to publish an update, question, audio clip, or document!';
      empty.appendChild(h);
      empty.appendChild(p);
      feedList.appendChild(empty);
      return;
    }

    list.forEach(post => {
      const card = document.createElement('article');
      card.className = 'community-post-card' + (highlightedPostId === post.id ? ' highlighted' : '');
      card.id = `post-${post.id}`;

      const isOwner = Boolean(currentUser && post.authorUid === currentUser.uid);
      const isLiked = Boolean(currentUser && Array.isArray(post.likedBy) && post.likedBy.includes(currentUser.uid));
      const isSaved = savedPostIds.has(post.id);
      const postComments = Array.isArray(commentsByPost[post.id]) ? commentsByPost[post.id] : [];
      const commentCount = Math.max(postComments.length, Number(post.commentsCount) || 0);

      // Post Header
      const head = document.createElement('div');
      head.className = 'post-card-head';

      const authorWrap = document.createElement('div');
      authorWrap.className = 'post-author-wrap';
      const authorProfileHref = getMemberProfileUrl(post.authorUid, post.authorName);

      const avatarLink = document.createElement('a');
      avatarLink.href = authorProfileHref;
      avatarLink.className = 'post-author-avatar-link';
      avatarLink.title = `View ${post.authorName || 'Member'}'s Portfolio`;
      avatarLink.setAttribute('aria-label', `View ${post.authorName || 'Member'}'s profile`);
      const avatar = document.createElement('span');
      avatar.className = 'post-author-avatar';
      populateAvatarBadge(avatar, post.authorUid, post.authorName, post.authorPhotoUrl);
      avatarLink.appendChild(avatar);

      const authorMeta = document.createElement('div');
      authorMeta.className = 'post-author-details';
      const authorLink = document.createElement('a');
      authorLink.href = authorProfileHref;
      authorLink.className = 'post-author-link';
      authorLink.title = `View ${post.authorName || 'Member'}'s Portfolio`;
      const authorNameEl = document.createElement('strong');
      authorNameEl.textContent = post.authorName || 'Colony Member';
      authorLink.appendChild(authorNameEl);

      const subLine = document.createElement('div');
      subLine.className = 'post-meta-line';
      const metaParts = [];
      if (post.authorHeadline) metaParts.push(post.authorHeadline);
      metaParts.push(CATEGORY_LABELS[post.category] || 'Discussion');
      metaParts.push(formatRelativeTime(post.createdAt));
      subLine.textContent = metaParts.join(' · ');

      authorMeta.appendChild(authorLink);
      authorMeta.appendChild(subLine);
      authorWrap.appendChild(avatarLink);
      authorWrap.appendChild(authorMeta);
      head.appendChild(authorWrap);

      if (isOwner) {
        const ownerMenu = document.createElement('div');
        ownerMenu.className = 'post-owner-actions';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'post-icon-action';
        editBtn.title = 'Edit post';
        editBtn.setAttribute('aria-label', 'Edit post');
        editBtn.innerHTML = '<i class="fas fa-pen" aria-hidden="true"></i>';
        editBtn.addEventListener('click', () => setEditMode(post));

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'post-icon-action danger';
        deleteBtn.title = 'Delete post';
        deleteBtn.setAttribute('aria-label', 'Delete post');
        deleteBtn.innerHTML = '<i class="fas fa-trash-alt" aria-hidden="true"></i>';
        deleteBtn.addEventListener('click', () => {
          openConfirmDialog('Delete Post', `Delete "${post.title}" permanently?`, async () => {
            posts = posts.filter(item => item.id !== post.id);
            delete commentsByPost[post.id];
            saveLocalPosts();
            saveLocalComments();
            renderFeed();
            if (!post.isStarter && currentUser && currentUser.emailVerified && window.FC_FIREBASE) {
              try {
                await window.FC_FIREBASE.deleteCommunityPost(post.id);
              } catch {
                // removed locally
              }
            }
          });
        });

        ownerMenu.appendChild(editBtn);
        ownerMenu.appendChild(deleteBtn);
        head.appendChild(ownerMenu);
      }

      card.appendChild(head);

      // Post Body
      const contentWrap = document.createElement('div');
      contentWrap.className = 'post-card-body';
      const titleEl = document.createElement('h3');
      titleEl.textContent = post.title;
      contentWrap.appendChild(titleEl);
      appendPostBodyParagraphs(contentWrap, post.body);
      card.appendChild(contentWrap);

      // Attachments (Images, Audio, Video, Documents)
      const attNodes = createAttachmentNodes(post);
      if (attNodes) card.appendChild(attNodes);

      // Tags row
      if (Array.isArray(post.tags) && post.tags.length) {
        const tagRow = document.createElement('div');
        tagRow.className = 'post-tags-row';
        post.tags.forEach(tag => {
          const tBtn = document.createElement('button');
          tBtn.type = 'button';
          tBtn.className = 'post-tag-btn';
          tBtn.textContent = `#${tag}`;
          tBtn.addEventListener('click', () => {
            activeTagFilter = tag;
            renderFeed();
          });
          tagRow.appendChild(tBtn);
        });
        card.appendChild(tagRow);
      }

      // Action Bar (Like, Comment, Share, Save, Copy)
      const actionsBar = document.createElement('div');
      actionsBar.className = 'post-actions-bar';

      const likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.className = 'post-action-btn' + (isLiked ? ' active' : '');
      likeBtn.innerHTML = `<i class="${isLiked ? 'fas' : 'far'} fa-heart" aria-hidden="true"></i><span>Like (${Number(post.likesCount) || 0})</span>`;
      likeBtn.addEventListener('click', () => handleLikePost(post));

      const commentBtn = document.createElement('button');
      commentBtn.type = 'button';
      commentBtn.className = 'post-action-btn' + (expandedComments.has(post.id) ? ' active' : '');
      commentBtn.innerHTML = `<i class="far fa-comment" aria-hidden="true"></i><span>Comment (${commentCount})</span>`;
      commentBtn.addEventListener('click', () => toggleCommentsForPost(post));

      const shareBtn = document.createElement('button');
      shareBtn.type = 'button';
      shareBtn.className = 'post-action-btn' + (openSharePostId === post.id ? ' active' : '');
      shareBtn.innerHTML = `<i class="fas fa-share-nodes" aria-hidden="true"></i><span>Share (${Number(post.sharesCount) || 0})</span>`;
      shareBtn.addEventListener('click', () => {
        openSharePostId = openSharePostId === post.id ? null : post.id;
        renderFeed();
      });

      const saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'post-action-btn' + (isSaved ? ' active' : '');
      saveBtn.innerHTML = `<i class="${isSaved ? 'fas' : 'far'} fa-bookmark" aria-hidden="true"></i><span>${isSaved ? 'Saved' : 'Save'}</span>`;
      saveBtn.addEventListener('click', () => {
        if (savedPostIds.has(post.id)) {
          savedPostIds.delete(post.id);
        } else {
          savedPostIds.add(post.id);
        }
        saveLocalBookmarks();
        renderFeed();
      });

      actionsBar.appendChild(likeBtn);
      actionsBar.appendChild(commentBtn);
      actionsBar.appendChild(shareBtn);
      actionsBar.appendChild(saveBtn);
      card.appendChild(actionsBar);

      // Share Sheet Drawer
      if (openSharePostId === post.id) {
        const shareSheet = document.createElement('div');
        shareSheet.className = 'post-share-sheet';
        const shareUrl = `${window.location.origin}${window.location.pathname}?post=${encodeURIComponent(post.id)}`;
        const encodedUrl = encodeURIComponent(shareUrl);
        const encodedText = encodeURIComponent(`${post.title} — Freelancer's Colony Community`);

        const copyLinkBtn = document.createElement('button');
        copyLinkBtn.type = 'button';
        copyLinkBtn.className = 'share-option-btn';
        copyLinkBtn.innerHTML = '<i class="fas fa-link" aria-hidden="true"></i> Copy Link';
        copyLinkBtn.addEventListener('click', () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareUrl).then(() => {
              copyLinkBtn.innerHTML = '<i class="fas fa-check" aria-hidden="true"></i> Copied!';
              recordShare(post);
            }).catch(() => {});
          }
        });

        const networks = [
          { label: 'X / Twitter', icon: 'fab fa-twitter', href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}` },
          { label: 'LinkedIn', icon: 'fab fa-linkedin-in', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
          { label: 'WhatsApp', icon: 'fab fa-whatsapp', href: `https://wa.me/?text=${encodedText}%20${encodedUrl}` },
          { label: 'Facebook', icon: 'fab fa-facebook-f', href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
          { label: 'Telegram', icon: 'fab fa-telegram-plane', href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}` }
        ];

        shareSheet.appendChild(copyLinkBtn);
        networks.forEach(net => {
          const a = document.createElement('a');
          a.href = net.href;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.className = 'share-option-btn';
          a.innerHTML = `<i class="${net.icon}" aria-hidden="true"></i> ${net.label}`;
          a.addEventListener('click', () => recordShare(post));
          shareSheet.appendChild(a);
        });

        if (navigator.share) {
          const nativeBtn = document.createElement('button');
          nativeBtn.type = 'button';
          nativeBtn.className = 'share-option-btn';
          nativeBtn.innerHTML = '<i class="fas fa-share-square" aria-hidden="true"></i> More...';
          nativeBtn.addEventListener('click', () => {
            navigator.share({ title: post.title, text: post.body.slice(0, 140), url: shareUrl })
              .then(() => recordShare(post))
              .catch(() => {});
          });
          shareSheet.appendChild(nativeBtn);
        }

        card.appendChild(shareSheet);
      }

      // Expandable Comment Thread
      if (expandedComments.has(post.id)) {
        const thread = document.createElement('div');
        thread.className = 'post-comments-panel';

        const listBox = document.createElement('div');
        listBox.className = 'post-comments-list';
        if (!postComments.length) {
          const emptyNote = document.createElement('p');
          emptyNote.className = 'post-comments-empty';
          emptyNote.textContent = 'No comments yet. Start the conversation below.';
          listBox.appendChild(emptyNote);
        } else {
          postComments.forEach(c => {
            const cItem = document.createElement('div');
            cItem.className = 'post-comment-item';
            const cProfileHref = getMemberProfileUrl(c.authorUid, c.authorName);

            const cAvLink = document.createElement('a');
            cAvLink.href = cProfileHref;
            cAvLink.className = 'comment-avatar-link';
            cAvLink.title = `View ${c.authorName || 'Member'}'s Portfolio`;
            const cAv = document.createElement('span');
            cAv.className = 'comment-mini-avatar';
            populateAvatarBadge(cAv, c.authorUid, c.authorName, c.authorPhotoUrl);
            cAvLink.appendChild(cAv);

            const cBody = document.createElement('div');
            cBody.className = 'comment-mini-body';
            const cTop = document.createElement('div');
            cTop.className = 'comment-mini-head';
            const cAuthorLink = document.createElement('a');
            cAuthorLink.href = cProfileHref;
            cAuthorLink.className = 'comment-author-link';
            cAuthorLink.title = `View ${c.authorName || 'Member'}'s Portfolio`;
            const cAuthor = document.createElement('strong');
            cAuthor.textContent = c.authorName || 'Member';
            cAuthorLink.appendChild(cAuthor);
            const cTime = document.createElement('span');
            cTime.textContent = formatRelativeTime(c.createdAt);
            cTop.appendChild(cAuthorLink);
            cTop.appendChild(cTime);

            if (currentUser && c.authorUid === currentUser.uid) {
              const delC = document.createElement('button');
              delC.type = 'button';
              delC.className = 'comment-del-btn';
              delC.title = 'Remove comment';
              delC.innerHTML = '<i class="fas fa-times" aria-hidden="true"></i>';
              delC.addEventListener('click', async () => {
                commentsByPost[post.id] = (commentsByPost[post.id] || []).filter(item => item.id !== c.id);
                post.commentsCount = Math.max(0, (Number(post.commentsCount) || 1) - 1);
                saveLocalComments();
                saveLocalPosts();
                renderFeed();
                if (!post.isStarter && currentUser.emailVerified && window.FC_FIREBASE) {
                  try {
                    await window.FC_FIREBASE.deleteCommunityComment(post.id, c.id);
                  } catch {
                    // removed locally
                  }
                }
              });
              cTop.appendChild(delC);
            }

            const cText = document.createElement('p');
            cText.textContent = c.text;
            cBody.appendChild(cTop);
            cBody.appendChild(cText);

            cItem.appendChild(cAvLink);
            cItem.appendChild(cBody);
            listBox.appendChild(cItem);
          });
        }
        thread.appendChild(listBox);

        if (currentUser) {
          const cForm = document.createElement('form');
          cForm.className = 'post-comment-form';
          const cInput = document.createElement('input');
          cInput.type = 'text';
          cInput.maxLength = 1500;
          cInput.placeholder = 'Write a helpful comment...';
          cInput.required = true;
          const cSubmit = document.createElement('button');
          cSubmit.type = 'submit';
          cSubmit.className = 'btn btn-small';
          cSubmit.textContent = 'Reply';
          cForm.appendChild(cInput);
          cForm.appendChild(cSubmit);

          cForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const txt = cInput.value.trim();
            if (!txt) return;
            cInput.value = '';
            const cid = `c-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
            const entry = {
              id: cid,
              postId: post.id,
              authorUid: currentUser.uid,
              authorName: currentUser.displayName || 'Member',
              visibility: 'public',
              text: txt,
              createdAt: Date.now(),
              updatedAt: Date.now()
            };
            commentsByPost[post.id] = [...(commentsByPost[post.id] || []), entry];
            post.commentsCount = Math.max(commentsByPost[post.id].length, (Number(post.commentsCount) || 0) + 1);
            saveLocalComments();
            saveLocalPosts();
            renderFeed();

            if (!post.isStarter && currentUser.emailVerified && window.FC_FIREBASE) {
              try {
                await window.FC_FIREBASE.addCommunityComment(post.id, cid, txt);
              } catch {
                // saved locally
              }
            }
          });
          thread.appendChild(cForm);
        } else {
          const signPrompt = document.createElement('div');
          signPrompt.className = 'comment-signin-prompt';
          signPrompt.innerHTML = 'Want to join this discussion? <a href="auth.html?mode=login">Login</a> or <a href="auth.html?mode=signup">Create an account</a>.';
          thread.appendChild(signPrompt);
        }

        card.appendChild(thread);
      }

      feedList.appendChild(card);
    });
  }

  async function syncPostsFromCloud() {
    if (!currentUser || !currentUser.emailVerified || !window.FC_FIREBASE) return;
    try {
      const cloudPosts = await window.FC_FIREBASE.listCommunityPosts();
      const byId = new Map();
      posts.forEach(p => byId.set(p.id, p));
      cloudPosts.forEach(cp => byId.set(cp.id, cp));
      posts = Array.from(byId.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      saveLocalPosts();
      renderFeed();
    } catch {
      // retain cached posts cleanly
    }
  }

  async function applyAuthUI(user) {
    currentUser = user || null;
    const isLoggedIn = Boolean(currentUser);
    document.body.classList.toggle('community-member-mode', isLoggedIn);

    if (memberWelcomeChip) memberWelcomeChip.hidden = !isLoggedIn;
    if (memberMinimizedStack) memberMinimizedStack.hidden = !isLoggedIn;
    if (composerCard) composerCard.hidden = !isLoggedIn;
    if (guestGate) guestGate.hidden = isLoggedIn;

    if (ctaAction) {
      if (isLoggedIn) {
        ctaAction.href = '#communityComposerCard';
        ctaAction.textContent = 'Create a New Post';
      } else {
        ctaAction.href = 'auth.html?mode=signup';
        ctaAction.textContent = 'Create Free Account';
      }
    }

    if (isLoggedIn) {
      const displayName = currentUser.displayName || 'Member';
      const selfProfileHref = getMemberProfileUrl(currentUser.uid, displayName);
      if (memberWelcomeText) {
        memberWelcomeText.innerHTML = '';
        memberWelcomeText.appendChild(document.createTextNode('Member Workspace · '));
        const welcomeLink = document.createElement('a');
        welcomeLink.href = selfProfileHref;
        welcomeLink.className = 'fc-profile-link';
        welcomeLink.textContent = displayName;
        memberWelcomeText.appendChild(welcomeLink);
      }
      if (composerAvatar) {
        populateAvatarBadge(composerAvatar, currentUser.uid, displayName, currentUser.photoURL);
        composerAvatar.style.cursor = 'pointer';
        composerAvatar.title = 'View Your Public Portfolio';
        composerAvatar.onclick = () => { window.location.href = selfProfileHref; };
      }
      if (composerAuthorTitle) {
        composerAuthorTitle.innerHTML = '';
        composerAuthorTitle.appendChild(document.createTextNode('Create a Post as '));
        const compLink = document.createElement('a');
        compLink.href = selfProfileHref;
        compLink.className = 'fc-profile-link';
        compLink.textContent = displayName;
        composerAuthorTitle.appendChild(compLink);
      }
      if (composerSyncNote) {
        composerSyncNote.textContent = currentUser.emailVerified
          ? 'Synced live with Freelancer Colony cloud feed. Upload pictures, audio notes, and documents.'
          : 'Attachments upload cleanly — verify your email from Profile to sync posts across devices.';
      }

      if (currentUser.emailVerified && window.FC_FIREBASE) {
        try {
          const prof = await window.FC_FIREBASE.getProfile();
          if (prof && prof.headline) userProfileHeadline = prof.headline;
          if (prof && prof.photoURL && composerAvatar) {
            populateAvatarBadge(composerAvatar, currentUser.uid, prof.displayName || displayName, prof.photoURL);
          }
        } catch {
          // ignore
        }
        await syncPostsFromCloud();
      }
    }

    renderFeed();
  }

  // Composer Form Submission
  if (postForm) {
    postForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isUploading || isSubmittingPost) return;
      if (!currentUser) {
        showComposerFeedback('Please sign in to publish a community post.', 'error');
        return;
      }

      const title = postTitleInput ? postTitleInput.value.trim() : '';
      const body = postBodyInput ? postBodyInput.value.trim() : '';
      const category = postCategorySelect ? postCategorySelect.value : 'discussion';
      const tags = extractTags(body, postTagsInput ? postTagsInput.value : '');

      if (!title || !body) {
        showComposerFeedback('Please enter both a post headline and a message.', 'error');
        return;
      }

      isSubmittingPost = true;
      if (publishPostBtn) publishPostBtn.disabled = true;

      try {
        if (editingPostId) {
          const target = posts.find(p => p.id === editingPostId);
          if (target) {
            target.title = title;
            target.body = body;
            target.category = category;
            target.tags = tags;
            target.attachments = [...pendingAttachments];
            target.updatedAt = Date.now();
            if (!target.isStarter && currentUser.emailVerified && window.FC_FIREBASE) {
              await window.FC_FIREBASE.updateCommunityPost(editingPostId, {
                title,
                body,
                category,
                attachments: target.attachments,
                tags
              });
            }
            saveLocalPosts();
            showComposerFeedback('Post updated successfully!', 'success');
          }
          setEditMode(null);
        } else {
          const postId = `post-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          const newPost = {
            id: postId,
            authorUid: currentUser.uid,
            authorName: currentUser.displayName || 'Community Member',
            authorHeadline: userProfileHeadline || 'Community Member',
            visibility: 'public',
            category,
            title,
            body,
            attachments: [...pendingAttachments],
            tags,
            likedBy: [],
            likesCount: 0,
            commentsCount: 0,
            sharesCount: 0,
            createdAt: Date.now(),
            updatedAt: Date.now(),
            isStarter: false
          };

          if (currentUser.emailVerified && window.FC_FIREBASE) {
            const savedCloud = await window.FC_FIREBASE.createCommunityPost({
              postId,
              title,
              body,
              category,
              authorHeadline: newPost.authorHeadline,
              attachments: newPost.attachments,
              tags
            });
            posts.unshift(savedCloud);
          } else {
            posts.unshift(newPost);
          }

          saveLocalPosts();
          postForm.reset();
          pendingAttachments = [];
          renderAttachmentsTray();
          showComposerFeedback('Post published to the community feed!', 'success');
        }
        renderFeed();
      } catch (err) {
        showComposerFeedback(err && err.message ? err.message : 'Unable to save post right now.', 'error');
      } finally {
        isSubmittingPost = false;
        if (publishPostBtn) publishPostBtn.disabled = false;
      }
    });
  }

  if (composerCancelEditBtn) {
    composerCancelEditBtn.addEventListener('click', () => {
      setEditMode(null);
      showComposerFeedback('');
    });
  }

  // File Pickers & Drag/Drop
  if (pickImagesBtn && postImageInput) {
    pickImagesBtn.addEventListener('click', () => postImageInput.click());
    postImageInput.addEventListener('change', (e) => {
      handleFilesSelected(e.target.files);
      e.target.value = '';
    });
  }
  if (pickAudioBtn && postAudioInput) {
    pickAudioBtn.addEventListener('click', () => postAudioInput.click());
    postAudioInput.addEventListener('change', (e) => {
      handleFilesSelected(e.target.files);
      e.target.value = '';
    });
  }
  if (pickDocsBtn && postDocInput) {
    pickDocsBtn.addEventListener('click', () => postDocInput.click());
    postDocInput.addEventListener('change', (e) => {
      handleFilesSelected(e.target.files);
      e.target.value = '';
    });
  }
  if (postFileInput) {
    postFileInput.addEventListener('change', (e) => {
      handleFilesSelected(e.target.files);
      e.target.value = '';
    });
  }
  if (dropZone) {
    ['dragenter', 'dragover'].forEach(evtName => {
      dropZone.addEventListener(evtName, (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
      });
    });
    ['dragleave', 'drop'].forEach(evtName => {
      dropZone.addEventListener(evtName, (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
      });
    });
    dropZone.addEventListener('drop', (e) => {
      if (e.dataTransfer && e.dataTransfer.files) {
        handleFilesSelected(e.dataTransfer.files);
      }
    });
  }

  // Feed Filter, Category, Search, Sort Events
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeMediaFilter = btn.getAttribute('data-filter') || 'all';
      renderFeed();
    });
  });

  sidebarCatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sidebarCatBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategoryFilter = btn.getAttribute('data-cat') || 'all';
      renderFeed();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      searchQuery = searchInput.value;
      renderFeed();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      sortMode = sortSelect.value || 'newest';
      renderFeed();
    });
  }

  if (clearTagFilterBtn) {
    clearTagFilterBtn.addEventListener('click', () => {
      activeTagFilter = '';
      renderFeed();
    });
  }

  if (sidebarOpenChatBtn) {
    sidebarOpenChatBtn.addEventListener('click', () => {
      if (window.FC_CHATBOT && typeof window.FC_CHATBOT.open === 'function') {
        window.FC_CHATBOT.open();
      }
    });
  }

  // Modals Events
  document.querySelectorAll('[data-close-modal]').forEach(el => {
    el.addEventListener('click', closeLightbox);
  });
  document.querySelectorAll('[data-close-confirm]').forEach(el => {
    el.addEventListener('click', closeConfirmDialog);
  });
  if (confirmDeleteActionBtn) {
    confirmDeleteActionBtn.addEventListener('click', () => {
      const fn = confirmCallback;
      closeConfirmDialog();
      if (typeof fn === 'function') fn();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeConfirmDialog();
    }
  });

  // Testimonial Slider
  const testimonials = document.querySelectorAll('.testimonial');
  const dots = document.querySelectorAll('.dot');
  const prevBtn = document.querySelector('.slider-prev');
  const nextBtn = document.querySelector('.slider-next');
  let currentIndex = 0;

  function showTestimonial(index) {
    if (!testimonials.length) return;
    testimonials.forEach(t => t.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    if (testimonials[index]) testimonials[index].classList.add('active');
    if (dots[index]) dots[index].classList.add('active');
    currentIndex = index;
  }

  dots.forEach((dot, idx) => dot.addEventListener('click', () => showTestimonial(idx)));
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const next = currentIndex - 1 < 0 ? testimonials.length - 1 : currentIndex - 1;
      showTestimonial(next);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const next = currentIndex + 1 >= testimonials.length ? 0 : currentIndex + 1;
      showTestimonial(next);
    });
  }
  if (testimonials.length > 1) {
    setInterval(() => {
      const next = currentIndex + 1 >= testimonials.length ? 0 : currentIndex + 1;
      showTestimonial(next);
    }, 5500);
  }

  const newsletterForm = document.getElementById('communityNewsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input[type="email"]');
      if (input) input.value = '';
      showFeedStatus('Subscribed! Watch your inbox for our next weekly community digest.', 'success');
    });
  }

  // Initialize State & Subscribe to Auth
  loadLocalData();
  renderAttachmentsTray();
  renderFeed();

  if (window.FC_FIREBASE && typeof window.FC_FIREBASE.onAuthChange === 'function') {
    window.FC_FIREBASE.onAuthChange((user) => {
      applyAuthUI(user);
    });
  } else {
    applyAuthUI(null);
  }

  if (highlightedPostId) {
    setTimeout(() => {
      const targetEl = document.getElementById(`post-${highlightedPostId}`);
      if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 250);
  }
});
