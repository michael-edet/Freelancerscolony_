document.addEventListener('DOMContentLoaded', () => {
  const STARTER_DEMO_IDS = new Set(['colony-team', 'sarah-j', 'michael-t', 'amina-k', 'david-o']);
  const MAX_ATTACH_SIZE_BYTES = 12 * 1024 * 1024;
  const MAX_MSG_ATTACHMENTS = 4;

  const GROUP_ROLE_META = {
    admin: {
      label: 'Admin',
      summary: 'Full permissions: manage room settings, add/remove members, assign roles, pin announcements, and moderate messages.'
    },
    editor: {
      label: 'Editor',
      summary: 'Room Curator: update group topic, pinned announcements, and pin/unpin key messages.'
    },
    moderator: {
      label: 'Moderator',
      summary: 'Room Safety: moderate messages (delete any message) and remove member/contributor accounts.'
    },
    contributor: {
      label: 'Contributor',
      summary: 'Active Collaborator: post updates, share attachments, and collaborate in threads.'
    },
    member: {
      label: 'Member',
      summary: 'Standard Participant: read room discussions, chat, and upload shared attachments.'
    }
  };

  // DOM References
  const msgAuthGate = document.getElementById('msgAuthGate');
  const msgGateTitle = document.getElementById('msgGateTitle');
  const msgGateDesc = document.getElementById('msgGateDesc');
  const msgGatePrimaryBtn = document.getElementById('msgGatePrimaryBtn');
  const msgNoticeBanner = document.getElementById('msgNoticeBanner');
  const msgWorkspace = document.getElementById('msgWorkspace');

  const msgRail = document.getElementById('msgRail');
  const msgMain = document.getElementById('msgMain');
  const modeTabs = document.querySelectorAll('.msg-mode-tab');
  const railSearchInput = document.getElementById('msgRailSearch');
  const railListEl = document.getElementById('msgRailList');

  const openNewDmModalBtn = document.getElementById('openNewDmModalBtn');
  const openCreateGroupModalBtn = document.getElementById('openCreateGroupModalBtn');
  const emptyNewDmBtn = document.getElementById('emptyNewDmBtn');
  const emptyNewGroupBtn = document.getElementById('emptyNewGroupBtn');

  const msgEmptyState = document.getElementById('msgEmptyState');
  const msgActivePanel = document.getElementById('msgActivePanel');
  const msgBackToRailBtn = document.getElementById('msgBackToRailBtn');
  const msgThreadAvatar = document.getElementById('msgThreadAvatar');
  const msgThreadOnlineDot = document.getElementById('msgThreadOnlineDot');
  const msgThreadTitleRow = document.getElementById('msgThreadTitleRow');
  const msgThreadStatus = document.getElementById('msgThreadStatus');
  const msgPeerProfileLink = document.getElementById('msgPeerProfileLink');
  const msgToggleInfoBtn = document.getElementById('msgToggleInfoBtn');
  const msgPinnedBar = document.getElementById('msgPinnedBar');
  const msgStream = document.getElementById('msgStream');

  const msgComposerForm = document.getElementById('msgComposerForm');
  const msgFileInput = document.getElementById('msgFileInput');
  const msgAttachBtn = document.getElementById('msgAttachBtn');
  const msgPinCheckWrap = document.getElementById('msgPinCheckWrap');
  const msgPinCheck = document.getElementById('msgPinCheck');
  const msgComposerInput = document.getElementById('msgComposerInput');
  const msgSendBtn = document.getElementById('msgSendBtn');
  const msgComposerAttachments = document.getElementById('msgComposerAttachments');
  const msgUploadStatus = document.getElementById('msgUploadStatus');

  const msgInfoDrawer = document.getElementById('msgInfoDrawer');
  const msgCloseInfoBtn = document.getElementById('msgCloseInfoBtn');
  const msgMyGroupRoleNote = document.getElementById('msgMyGroupRoleNote');
  const msgGroupEditForm = document.getElementById('msgGroupEditForm');
  const grpEditName = document.getElementById('grpEditName');
  const grpEditTopic = document.getElementById('grpEditTopic');
  const grpEditNotice = document.getElementById('grpEditNotice');
  const grpEditDescription = document.getElementById('grpEditDescription');
  const grpEditVisibility = document.getElementById('grpEditVisibility');
  const grpEditSaveBtn = document.getElementById('grpEditSaveBtn');
  const msgGroupEditFeedback = document.getElementById('msgGroupEditFeedback');
  const msgInviteBox = document.getElementById('msgInviteBox');
  const grpInviteMemberSelect = document.getElementById('grpInviteMemberSelect');
  const grpInviteRoleSelect = document.getElementById('grpInviteRoleSelect');
  const grpInviteAddBtn = document.getElementById('grpInviteAddBtn');
  const grpInviteFeedback = document.getElementById('grpInviteFeedback');
  const grpRosterCount = document.getElementById('grpRosterCount');
  const msgRosterList = document.getElementById('msgRosterList');
  const msgLeaveGroupBtn = document.getElementById('msgLeaveGroupBtn');

  // Create Group Modal
  const createGroupModal = document.getElementById('msgCreateGroupModal');
  const createGroupBackdrop = document.getElementById('msgCreateGroupBackdrop');
  const createGroupClose = document.getElementById('msgCreateGroupClose');
  const createGroupForm = document.getElementById('msgCreateGroupForm');
  const newGrpName = document.getElementById('newGrpName');
  const newGrpTopic = document.getElementById('newGrpTopic');
  const newGrpVisibility = document.getElementById('newGrpVisibility');
  const newGrpDescription = document.getElementById('newGrpDescription');
  const newGrpSubmitBtn = document.getElementById('newGrpSubmitBtn');
  const newGrpFeedback = document.getElementById('newGrpFeedback');

  // New DM Modal
  const newDmModal = document.getElementById('msgNewDmModal');
  const newDmBackdrop = document.getElementById('msgNewDmBackdrop');
  const newDmClose = document.getElementById('msgNewDmClose');
  const dmPickerSearch = document.getElementById('dmPickerSearch');
  const dmPickerList = document.getElementById('dmPickerList');

  // State
  let currentUser = null;
  let currentMode = 'dm'; // 'dm' | 'group' | 'discover'
  let activeThread = null; // { kind: 'dm' | 'group', id: string }
  let directChats = [];
  let myGroups = [];
  let discoverableGroups = [];
  let publicDirectory = [];
  let activeMessages = [];
  let activeGroupMembers = [];
  let pendingAttachments = [];
  let drawerOpen = false;
  let handledDeepLink = false;

  // Unsubscribe handles
  let unsubDirectChats = null;
  let unsubMyGroups = null;
  let unsubThreadMessages = null;
  let unsubGroupMembers = null;

  // WebSocket real-time state
  let ws = null;
  let wsReconnectTimer = null;
  let wsJoinedRoom = '';
  let lastTypingSentAt = 0;
  let typingStopTimer = null;
  const onlineUids = new Set();
  const typingByRoom = new Map(); // roomId -> Map<uid, { name, expiresAt }>

  // Helpers
  function safeUrl(url) {
    const s = String(url || '').trim();
    if (!s) return '';
    const lower = s.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('vbscript:') || lower.startsWith('data:')) {
      return '';
    }
    if (
      s.startsWith('/uploads/') ||
      s.startsWith('https://') ||
      s.startsWith('http://') ||
      s.startsWith('../') ||
      s.startsWith('/image/')
    ) {
      return s;
    }
    return '';
  }

  function initialsFor(name) {
    const parts = String(name || 'FC').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'FC';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function formatTime(ms) {
    if (!ms) return '';
    const d = new Date(ms);
    const now = new Date();
    const sameDay =
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate();
    if (sameDay) {
      return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function formatBytes(bytes) {
    const n = Number(bytes) || 0;
    if (n < 1024) return `${n} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(1)} MB`;
  }

  function accountTypeLabel(type) {
    if (type === 'client') return 'Client';
    if (type === 'hybrid') return 'Client & Freelancer';
    if (type === 'freelancer') return 'Freelancer';
    return 'Member';
  }

  function memberUrl(uid, name) {
    const u = String(uid || '').trim();
    if (u) return `member.html?uid=${encodeURIComponent(u)}`;
    return `member.html?name=${encodeURIComponent(name || 'Colony Member')}`;
  }

  function showNotice(text, isError) {
    if (!msgNoticeBanner) return;
    if (!text) {
      msgNoticeBanner.hidden = true;
      msgNoticeBanner.textContent = '';
      msgNoticeBanner.classList.remove('is-error');
      return;
    }
    msgNoticeBanner.textContent = text;
    msgNoticeBanner.classList.toggle('is-error', Boolean(isError));
    msgNoticeBanner.hidden = false;
  }

  function renderAvatarInto(el, photoURL, name) {
    if (!el) return;
    el.innerHTML = '';
    const clean = safeUrl(photoURL);
    if (clean) {
      const img = document.createElement('img');
      img.src = clean;
      img.alt = name || 'Member';
      img.onerror = () => {
        el.textContent = initialsFor(name);
      };
      el.appendChild(img);
    } else {
      el.textContent = initialsFor(name);
    }
  }

  function getDmPeer(chat) {
    if (!chat || !currentUser) return { uid: '', name: 'Member', photo: '', role: 'member' };
    const idx = chat.participantUids[0] === currentUser.uid ? 1 : 0;
    return {
      uid: chat.participantUids[idx] || '',
      name: (chat.participantNames && chat.participantNames[idx]) || 'Colony Member',
      photo: (chat.participantPhotos && chat.participantPhotos[idx]) || '',
      role: (chat.participantRoles && chat.participantRoles[idx]) || 'member'
    };
  }

  function getActiveGroupRecord() {
    if (!activeThread || activeThread.kind !== 'group') return null;
    return (
      myGroups.find((g) => g.id === activeThread.id) ||
      discoverableGroups.find((g) => g.id === activeThread.id) ||
      null
    );
  }

  function getMyGroupRole(group) {
    if (!group || !currentUser) return 'member';
    const me = activeGroupMembers.find((m) => m.uid === currentUser.uid);
    if (me) return me.groupRole;
    if (group.createdByUid === currentUser.uid) return 'admin';
    return 'member';
  }

  // ==========================================================
  // WebSocket Real-Time Presence, Room Subscriptions & Typing
  // ==========================================================
  function getWsRoomId() {
    if (!activeThread) return '';
    return activeThread.kind === 'dm' ? `dm:${activeThread.id}` : `group:${activeThread.id}`;
  }

  function sendWs(payload) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      try {
        ws.send(JSON.stringify(payload));
      } catch {
        // ignore closed frame races
      }
    }
  }

  function syncWsRoomSubscription() {
    const desired = getWsRoomId();
    if (wsJoinedRoom && wsJoinedRoom !== desired) {
      sendWs({ type: 'room:leave', roomId: wsJoinedRoom });
      wsJoinedRoom = '';
    }
    if (desired && wsJoinedRoom !== desired) {
      sendWs({ type: 'room:join', roomId: desired });
      wsJoinedRoom = desired;
    }
  }

  async function connectWebSocket() {
    if (!currentUser || !currentUser.emailVerified || !window.FC_FIREBASE) return;
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;

    let token = null;
    try {
      token = await window.FC_FIREBASE.getIdToken();
    } catch {
      token = null;
    }
    if (!token) return;

    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const socket = new WebSocket(`${proto}://${window.location.host}/ws`);
    ws = socket;

    socket.addEventListener('open', () => {
      sendWs({
        type: 'auth',
        token,
        name: currentUser.displayName || 'Colony Member'
      });
    });

    socket.addEventListener('message', (event) => {
      let data;
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (!data || typeof data.type !== 'string') return;

      if (data.type === 'auth:ok') {
        onlineUids.clear();
        (Array.isArray(data.onlineUids) ? data.onlineUids : []).forEach((u) => onlineUids.add(String(u)));
        syncWsRoomSubscription();
        renderRail();
        updateActiveHeaderStatus();
        renderGroupRoster();
        return;
      }

      if (data.type === 'presence:list') {
        onlineUids.clear();
        (Array.isArray(data.onlineUids) ? data.onlineUids : []).forEach((u) => onlineUids.add(String(u)));
        renderRail();
        updateActiveHeaderStatus();
        renderGroupRoster();
        return;
      }

      if (data.type === 'typing' && typeof data.roomId === 'string' && typeof data.uid === 'string') {
        if (currentUser && data.uid === currentUser.uid) return;
        let roomMap = typingByRoom.get(data.roomId);
        if (!roomMap) {
          roomMap = new Map();
          typingByRoom.set(data.roomId, roomMap);
        }
        if (data.isTyping) {
          roomMap.set(data.uid, { name: String(data.name || 'Member'), expiresAt: Date.now() + 3800 });
        } else {
          roomMap.delete(data.uid);
        }
        updateActiveHeaderStatus();
        return;
      }

      if (data.type === 'message:signal') {
        updateActiveHeaderStatus();
      }
    });

    socket.addEventListener('close', () => {
      if (ws === socket) ws = null;
      wsJoinedRoom = '';
      if (currentUser && currentUser.emailVerified) {
        if (wsReconnectTimer) clearTimeout(wsReconnectTimer);
        wsReconnectTimer = setTimeout(connectWebSocket, 3500);
      }
    });
  }

  function disconnectWebSocket() {
    if (wsReconnectTimer) {
      clearTimeout(wsReconnectTimer);
      wsReconnectTimer = null;
    }
    wsJoinedRoom = '';
    if (ws) {
      try {
        ws.close();
      } catch {
        // ignore
      }
      ws = null;
    }
    onlineUids.clear();
    typingByRoom.clear();
  }

  // Periodic cleanup for expired typing indicators
  setInterval(() => {
    const now = Date.now();
    let changed = false;
    typingByRoom.forEach((roomMap, roomId) => {
      roomMap.forEach((entry, uid) => {
        if (entry.expiresAt <= now) {
          roomMap.delete(uid);
          changed = true;
        }
      });
      if (roomMap.size === 0) typingByRoom.delete(roomId);
    });
    if (changed) updateActiveHeaderStatus();
  }, 1200);

  function getTypingSummaryForActive() {
    const roomId = getWsRoomId();
    if (!roomId) return '';
    const roomMap = typingByRoom.get(roomId);
    if (!roomMap || roomMap.size === 0) return '';
    const now = Date.now();
    const names = [];
    roomMap.forEach((entry, uid) => {
      if (entry.expiresAt > now) {
        names.push(entry.name);
      } else {
        roomMap.delete(uid);
      }
    });
    if (names.length === 0) return '';
    if (names.length === 1) return `${names[0]} is typing...`;
    return `${names.slice(0, 2).join(', ')} typing...`;
  }

  // ==========================================================
  // Data Subscriptions & Directory Loading
  // ==========================================================
  function clearThreadListeners() {
    if (typeof unsubThreadMessages === 'function') {
      unsubThreadMessages();
      unsubThreadMessages = null;
    }
    if (typeof unsubGroupMembers === 'function') {
      unsubGroupMembers();
      unsubGroupMembers = null;
    }
  }

  function clearAllListeners() {
    clearThreadListeners();
    if (typeof unsubDirectChats === 'function') {
      unsubDirectChats();
      unsubDirectChats = null;
    }
    if (typeof unsubMyGroups === 'function') {
      unsubMyGroups();
      unsubMyGroups = null;
    }
  }

  async function refreshDirectories() {
    if (!window.FC_FIREBASE) return;
    try {
      const [profiles, groups] = await Promise.all([
        window.FC_FIREBASE.listPublicProfiles(80),
        window.FC_FIREBASE.listDiscoverableGroups()
      ]);
      publicDirectory = Array.isArray(profiles) ? profiles : [];
      discoverableGroups = Array.isArray(groups) ? groups : [];
    } catch {
      // keep existing caches
    }
    renderRail();
    renderInviteMemberPicker();
  }

  function startWorkspaceSubscriptions() {
    clearAllListeners();
    if (!window.FC_FIREBASE || !currentUser || !currentUser.emailVerified) return;

    unsubDirectChats = window.FC_FIREBASE.subscribeDirectChats(
      (chats) => {
        directChats = Array.isArray(chats) ? chats : [];
        renderRail();
        if (activeThread && activeThread.kind === 'dm') {
          updateActiveHeaderStatus();
        }
        maybeHandleDeepLink();
      },
      () => {}
    );

    unsubMyGroups = window.FC_FIREBASE.subscribeMyGroups(
      (groups) => {
        myGroups = Array.isArray(groups) ? groups : [];
        renderRail();
        if (activeThread && activeThread.kind === 'group') {
          const grp = getActiveGroupRecord();
          if (grp) {
            renderGroupDrawer(grp);
            updateActiveHeaderStatus();
          }
        }
        maybeHandleDeepLink();
      },
      () => {}
    );

    void refreshDirectories();
    void connectWebSocket();
  }

  // ==========================================================
  // Rendering: Left Conversation Rail
  // ==========================================================
  function setMode(mode) {
    currentMode = mode;
    modeTabs.forEach((btn) => {
      const active = btn.getAttribute('data-msg-mode') === mode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    if (mode === 'discover') {
      void refreshDirectories();
    }
    renderRail();
  }

  function renderRail() {
    if (!railListEl || !currentUser) return;
    const term = (railSearchInput ? railSearchInput.value : '').trim().toLowerCase();
    railListEl.innerHTML = '';

    if (currentMode === 'dm') {
      const filtered = directChats.filter((c) => {
        if (!term) return true;
        const peer = getDmPeer(c);
        return (
          peer.name.toLowerCase().includes(term) ||
          (c.lastMessage || '').toLowerCase().includes(term)
        );
      });

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'msg-rail-empty';
        empty.textContent = term
          ? 'No direct messages match your search.'
          : 'No 1-on-1 chats yet. Click "DM" above to message a verified client or freelancer.';
        railListEl.appendChild(empty);
        return;
      }

      filtered.forEach((chat) => {
        const peer = getDmPeer(chat);
        const isActive = activeThread && activeThread.kind === 'dm' && activeThread.id === chat.id;
        const row = document.createElement('button');
        row.type = 'button';
        row.className = `msg-rail-item${isActive ? ' active' : ''}`;

        const avWrap = document.createElement('span');
        avWrap.className = 'msg-rail-avatar';
        renderAvatarInto(avWrap, peer.photo, peer.name);
        if (peer.uid && onlineUids.has(peer.uid)) {
          const dot = document.createElement('span');
          dot.className = 'msg-rail-online';
          dot.title = 'Online now';
          avWrap.appendChild(dot);
        }

        const body = document.createElement('span');
        body.className = 'msg-rail-body';

        const top = document.createElement('span');
        top.className = 'msg-rail-top';
        const title = document.createElement('strong');
        title.textContent = peer.name;
        const time = document.createElement('span');
        time.className = 'msg-rail-time';
        time.textContent = formatTime(chat.lastMessageAt);
        top.appendChild(title);
        top.appendChild(time);

        const sub = document.createElement('span');
        sub.className = 'msg-rail-sub';
        sub.textContent = `${accountTypeLabel(peer.role)} · ${chat.lastMessage || 'Open direct thread'}`;

        body.appendChild(top);
        body.appendChild(sub);
        row.appendChild(avWrap);
        row.appendChild(body);
        row.addEventListener('click', () => openDirectThread(chat));
        railListEl.appendChild(row);
      });
      return;
    }

    if (currentMode === 'group') {
      const filtered = myGroups.filter((g) => {
        if (!term) return true;
        return (
          g.name.toLowerCase().includes(term) ||
          (g.topic || '').toLowerCase().includes(term) ||
          (g.lastMessage || '').toLowerCase().includes(term)
        );
      });

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'msg-rail-empty';
        empty.textContent = term
          ? 'No groups match your search.'
          : 'No groups joined yet. Create a room or browse public rooms under Discover.';
        railListEl.appendChild(empty);
        return;
      }

      filtered.forEach((grp) => {
        const isActive = activeThread && activeThread.kind === 'group' && activeThread.id === grp.id;
        const row = document.createElement('button');
        row.type = 'button';
        row.className = `msg-rail-item${isActive ? ' active' : ''}`;

        const avWrap = document.createElement('span');
        avWrap.className = 'msg-rail-avatar is-group';
        avWrap.textContent = initialsFor(grp.name);

        const body = document.createElement('span');
        body.className = 'msg-rail-body';

        const top = document.createElement('span');
        top.className = 'msg-rail-top';
        const title = document.createElement('strong');
        title.textContent = grp.name;
        const count = document.createElement('span');
        count.className = 'msg-rail-time';
        count.textContent = `${grp.memberCount} mbrs`;
        top.appendChild(title);
        top.appendChild(count);

        const sub = document.createElement('span');
        sub.className = 'msg-rail-sub';
        const visTag = grp.visibility === 'invite' ? 'Invite-only' : 'Public';
        sub.textContent = `${visTag} · ${grp.lastSenderName ? `${grp.lastSenderName}: ` : ''}${grp.lastMessage || grp.topic || 'Open room'}`;

        body.appendChild(top);
        body.appendChild(sub);
        row.appendChild(avWrap);
        row.appendChild(body);
        row.addEventListener('click', () => openGroupThread(grp));
        railListEl.appendChild(row);
      });
      return;
    }

    // Discover mode: Public Groups to Join + Verified Members to Message
    const myGroupIds = new Set(myGroups.map((g) => g.id));
    const filteredGroups = discoverableGroups.filter((g) => {
      if (!term) return true;
      return g.name.toLowerCase().includes(term) || (g.topic || '').toLowerCase().includes(term) || (g.description || '').toLowerCase().includes(term);
    });
    const filteredPeople = publicDirectory.filter((p) => {
      if (p.uid === currentUser.uid) return false;
      if (!term) return true;
      return (
        p.displayName.toLowerCase().includes(term) ||
        (p.headline || '').toLowerCase().includes(term) ||
        (p.skills || []).some((s) => s.toLowerCase().includes(term))
      );
    });

    const grpHeader = document.createElement('div');
    grpHeader.className = 'msg-discover-heading';
    grpHeader.textContent = 'Public Group Rooms';
    railListEl.appendChild(grpHeader);

    if (filteredGroups.length === 0) {
      const none = document.createElement('div');
      none.className = 'msg-rail-empty';
      none.textContent = 'No public groups found yet. Create the first Colony room!';
      railListEl.appendChild(none);
    } else {
      filteredGroups.forEach((grp) => {
        const card = document.createElement('div');
        card.className = 'msg-discover-item';
        const info = document.createElement('div');
        info.className = 'msg-discover-info';
        const name = document.createElement('strong');
        name.textContent = grp.name;
        const meta = document.createElement('span');
        meta.textContent = `${grp.memberCount} members${grp.topic ? ` · ${grp.topic}` : ''}`;
        info.appendChild(name);
        info.appendChild(meta);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-small';
        const alreadyIn = myGroupIds.has(grp.id) || grp.allowedUids.includes(currentUser.uid);
        btn.textContent = alreadyIn ? 'Open' : 'Join';
        btn.addEventListener('click', async () => {
          if (alreadyIn) {
            setMode('group');
            openGroupThread(grp);
            return;
          }
          btn.disabled = true;
          btn.textContent = 'Joining...';
          try {
            await window.FC_FIREBASE.joinPublicGroup(grp.id);
            setMode('group');
            openGroupThread(grp);
          } catch (err) {
            showNotice(err && err.message ? err.message : 'Unable to join room.', true);
            btn.disabled = false;
            btn.textContent = 'Join';
          }
        });

        card.appendChild(info);
        card.appendChild(btn);
        railListEl.appendChild(card);
      });
    }

    const pplHeader = document.createElement('div');
    pplHeader.className = 'msg-discover-heading';
    pplHeader.textContent = 'Verified Clients & Freelancers';
    railListEl.appendChild(pplHeader);

    if (filteredPeople.length === 0) {
      const none = document.createElement('div');
      none.className = 'msg-rail-empty';
      none.textContent = 'No matching verified members found in the directory.';
      railListEl.appendChild(none);
    } else {
      filteredPeople.slice(0, 30).forEach((person) => {
        const card = document.createElement('div');
        card.className = 'msg-discover-item';
        const info = document.createElement('div');
        info.className = 'msg-discover-info';
        const link = document.createElement('a');
        link.href = memberUrl(person.uid, person.displayName);
        link.className = 'msg-discover-person-link';
        link.textContent = `${person.displayName}${onlineUids.has(person.uid) ? ' ●' : ''}`;
        const meta = document.createElement('span');
        meta.textContent = `${accountTypeLabel(person.accountType)} · ${person.headline || 'Colony Member'}`;
        info.appendChild(link);
        info.appendChild(meta);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn btn-small btn-outline';
        btn.textContent = 'Message';
        btn.addEventListener('click', () => startOrOpenDmWithUser(person));

        card.appendChild(info);
        card.appendChild(btn);
        railListEl.appendChild(card);
      });
    }
  }

  // ==========================================================
  // Opening Direct Threads & Group Threads
  // ==========================================================
  function showMobileConversationView() {
    if (msgWorkspace) msgWorkspace.classList.add('is-mobile-thread');
  }

  function showMobileRailView() {
    if (msgWorkspace) msgWorkspace.classList.remove('is-mobile-thread');
  }

  async function startOrOpenDmWithUser(target) {
    if (!window.FC_FIREBASE || !target || !target.uid) return;
    try {
      showNotice('', false);
      const chat = await window.FC_FIREBASE.getOrCreateDirectChat({
        targetUid: target.uid,
        targetName: target.displayName || 'Colony Member',
        targetPhoto: target.photoURL || '',
        targetRole: target.accountType || 'member'
      });
      setMode('dm');
      openDirectThread(chat);
    } catch (err) {
      showNotice(err && err.message ? err.message : 'Unable to start direct conversation.', true);
    }
  }

  function openDirectThread(chat) {
    if (!chat || !window.FC_FIREBASE) return;
    clearThreadListeners();
    activeThread = { kind: 'dm', id: chat.id };
    activeMessages = [];
    activeGroupMembers = [];
    pendingAttachments = [];
    renderPendingAttachments();
    drawerOpen = false;
    if (msgInfoDrawer) msgInfoDrawer.hidden = true;
    if (msgPinnedBar) msgPinnedBar.hidden = true;
    if (msgPinCheckWrap) msgPinCheckWrap.hidden = true;

    if (msgEmptyState) msgEmptyState.hidden = true;
    if (msgActivePanel) msgActivePanel.hidden = false;
    showMobileConversationView();

    const peer = getDmPeer(chat);
    renderAvatarInto(msgThreadAvatar, peer.photo, peer.name);
    if (msgThreadOnlineDot) msgThreadOnlineDot.hidden = !(peer.uid && onlineUids.has(peer.uid));

    if (msgThreadTitleRow) {
      msgThreadTitleRow.innerHTML = '';
      const link = document.createElement('a');
      link.href = memberUrl(peer.uid, peer.name);
      link.className = 'msg-thread-title-link';
      link.textContent = peer.name;
      const roleTag = document.createElement('span');
      roleTag.className = 'msg-role-tag';
      roleTag.textContent = accountTypeLabel(peer.role);
      msgThreadTitleRow.appendChild(link);
      msgThreadTitleRow.appendChild(roleTag);
    }
    if (msgPeerProfileLink) {
      msgPeerProfileLink.href = memberUrl(peer.uid, peer.name);
      msgPeerProfileLink.hidden = false;
    }
    if (msgToggleInfoBtn) msgToggleInfoBtn.hidden = true;

    updateActiveHeaderStatus();
    renderRail();
    syncWsRoomSubscription();

    unsubThreadMessages = window.FC_FIREBASE.subscribeDirectMessages(
      chat.id,
      (messages) => {
        activeMessages = Array.isArray(messages) ? messages : [];
        renderMessagesStream();
      },
      () => {}
    );
  }

  function openGroupThread(group) {
    if (!group || !window.FC_FIREBASE) return;
    clearThreadListeners();
    activeThread = { kind: 'group', id: group.id };
    activeMessages = [];
    activeGroupMembers = [];
    pendingAttachments = [];
    renderPendingAttachments();

    if (msgEmptyState) msgEmptyState.hidden = true;
    if (msgActivePanel) msgActivePanel.hidden = false;
    showMobileConversationView();

    if (msgThreadAvatar) {
      msgThreadAvatar.innerHTML = '';
      msgThreadAvatar.textContent = initialsFor(group.name);
    }
    if (msgThreadOnlineDot) msgThreadOnlineDot.hidden = true;
    if (msgThreadTitleRow) {
      msgThreadTitleRow.innerHTML = '';
      const heading = document.createElement('strong');
      heading.className = 'msg-thread-group-name';
      heading.textContent = group.name;
      const visTag = document.createElement('span');
      visTag.className = 'msg-role-tag';
      visTag.textContent = group.visibility === 'invite' ? 'Invite-Only' : 'Public Room';
      msgThreadTitleRow.appendChild(heading);
      msgThreadTitleRow.appendChild(visTag);
    }
    if (msgPeerProfileLink) msgPeerProfileLink.hidden = true;
    if (msgToggleInfoBtn) msgToggleInfoBtn.hidden = false;

    // Show drawer by default on desktop when opening a group
    if (window.innerWidth >= 1080) {
      drawerOpen = true;
      if (msgInfoDrawer) msgInfoDrawer.hidden = false;
    } else {
      drawerOpen = false;
      if (msgInfoDrawer) msgInfoDrawer.hidden = true;
    }

    renderGroupDrawer(group);
    updateActiveHeaderStatus();
    renderRail();
    syncWsRoomSubscription();

    unsubGroupMembers = window.FC_FIREBASE.subscribeGroupMembers(
      group.id,
      group.visibility,
      group.createdByUid,
      group.allowedUids || [],
      (members) => {
        activeGroupMembers = Array.isArray(members) ? members : [];
        const latestGroup = getActiveGroupRecord() || group;
        renderGroupDrawer(latestGroup);
        renderMessagesStream();
      },
      () => {}
    );

    unsubThreadMessages = window.FC_FIREBASE.subscribeGroupMessages(
      group.id,
      group.visibility,
      (messages) => {
        activeMessages = Array.isArray(messages) ? messages : [];
        const latestGroup = getActiveGroupRecord() || group;
        renderPinnedBar(latestGroup, activeMessages);
        renderMessagesStream();
      },
      () => {}
    );
  }

  function updateActiveHeaderStatus() {
    if (!msgThreadStatus || !activeThread) return;
    const typingText = getTypingSummaryForActive();

    if (activeThread.kind === 'dm') {
      const chat = directChats.find((c) => c.id === activeThread.id);
      const peer = getDmPeer(chat);
      const isOnline = Boolean(peer.uid && onlineUids.has(peer.uid));
      if (msgThreadOnlineDot) msgThreadOnlineDot.hidden = !isOnline;
      if (typingText) {
        msgThreadStatus.textContent = typingText;
        msgThreadStatus.classList.add('is-typing');
      } else {
        msgThreadStatus.classList.remove('is-typing');
        msgThreadStatus.textContent = isOnline
          ? 'Online right now · Private 1-on-1 conversation'
          : 'Private 1-on-1 conversation';
      }
      return;
    }

    const grp = getActiveGroupRecord();
    if (!grp) return;
    if (msgThreadTitleRow) {
      msgThreadTitleRow.innerHTML = '';
      const heading = document.createElement('strong');
      heading.className = 'msg-thread-group-name';
      heading.textContent = grp.name;
      const visTag = document.createElement('span');
      visTag.className = 'msg-role-tag';
      visTag.textContent = grp.visibility === 'invite' ? 'Invite-Only' : 'Public Room';
      msgThreadTitleRow.appendChild(heading);
      msgThreadTitleRow.appendChild(visTag);
    }

    if (typingText) {
      msgThreadStatus.textContent = typingText;
      msgThreadStatus.classList.add('is-typing');
    } else {
      msgThreadStatus.classList.remove('is-typing');
      const onlineMembersCount = activeGroupMembers.filter((m) => onlineUids.has(m.uid)).length;
      const myRole = GROUP_ROLE_META[getMyGroupRole(grp)]?.label || 'Member';
      msgThreadStatus.textContent = `${grp.memberCount} members (${onlineMembersCount} online) · Your role: ${myRole}${grp.topic ? ` · ${grp.topic}` : ''}`;
    }
  }

  // ==========================================================
  // Rendering: Pinned Notice & Active Messages Stream
  // ==========================================================
  function renderPinnedBar(group, messages) {
    if (!msgPinnedBar) return;
    const pinnedMessages = (messages || []).filter((m) => m.isPinned);
    const hasNotice = Boolean(group && group.pinnedNotice);

    if (!hasNotice && pinnedMessages.length === 0) {
      msgPinnedBar.hidden = true;
      msgPinnedBar.innerHTML = '';
      return;
    }

    msgPinnedBar.innerHTML = '';
    msgPinnedBar.hidden = false;

    const icon = document.createElement('i');
    icon.className = 'fas fa-thumbtack msg-pin-icon';
    icon.setAttribute('aria-hidden', 'true');

    const content = document.createElement('div');
    content.className = 'msg-pinned-content';

    if (hasNotice) {
      const noticeLine = document.createElement('div');
      noticeLine.className = 'msg-pinned-line';
      const strong = document.createElement('strong');
      strong.textContent = 'Notice: ';
      noticeLine.appendChild(strong);
      noticeLine.appendChild(document.createTextNode(group.pinnedNotice));
      content.appendChild(noticeLine);
    }

    pinnedMessages.slice(-2).forEach((pm) => {
      const line = document.createElement('div');
      line.className = 'msg-pinned-line';
      const strong = document.createElement('strong');
      strong.textContent = `Pinned (${pm.senderName}): `;
      line.appendChild(strong);
      line.appendChild(document.createTextNode(pm.text || (pm.attachments[0] ? pm.attachments[0].name : 'Attachment')));
      content.appendChild(line);
    });

    msgPinnedBar.appendChild(icon);
    msgPinnedBar.appendChild(content);
  }

  function renderAttachmentNode(att) {
    const cleanUrl = safeUrl(att.url);
    if (!cleanUrl) return null;

    if (att.kind === 'image') {
      const link = document.createElement('a');
      link.href = cleanUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'msg-att-image-link';
      const img = document.createElement('img');
      img.src = cleanUrl;
      img.alt = att.name || 'Shared image';
      img.loading = 'lazy';
      link.appendChild(img);
      return link;
    }

    if (att.kind === 'audio') {
      const wrap = document.createElement('div');
      wrap.className = 'msg-att-media-card';
      const label = document.createElement('span');
      label.className = 'msg-att-media-name';
      label.textContent = att.name || 'Audio message';
      const audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'metadata';
      audio.src = cleanUrl;
      wrap.appendChild(label);
      wrap.appendChild(audio);
      return wrap;
    }

    if (att.kind === 'video') {
      const wrap = document.createElement('div');
      wrap.className = 'msg-att-media-card';
      const video = document.createElement('video');
      video.controls = true;
      video.preload = 'metadata';
      video.src = cleanUrl;
      wrap.appendChild(video);
      return wrap;
    }

    const docLink = document.createElement('a');
    docLink.href = cleanUrl;
    docLink.target = '_blank';
    docLink.rel = 'noopener noreferrer';
    docLink.className = 'msg-att-doc-link';
    const icon = document.createElement('i');
    icon.className = 'fas fa-file-alt';
    icon.setAttribute('aria-hidden', 'true');
    const nameSpan = document.createElement('span');
    nameSpan.textContent = `${att.name || 'Attachment'} (${formatBytes(att.size)})`;
    docLink.appendChild(icon);
    docLink.appendChild(nameSpan);
    return docLink;
  }

  function renderMessagesStream() {
    if (!msgStream || !activeThread || !currentUser) return;
    const wasNearBottom = msgStream.scrollHeight - msgStream.scrollTop - msgStream.clientHeight < 140;

    msgStream.innerHTML = '';

    if (activeMessages.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'msg-stream-empty';
      empty.textContent =
        activeThread.kind === 'dm'
          ? 'No messages yet. Say hello or attach files to kick off your 1-on-1 discussion.'
          : 'No messages in this group room yet. Start the thread or pin an announcement!';
      msgStream.appendChild(empty);
      return;
    }

    const activeGroup = getActiveGroupRecord();
    const myGroupRole = activeThread.kind === 'group' ? getMyGroupRole(activeGroup) : 'member';
    const canPinMessages = activeThread.kind === 'group' && (myGroupRole === 'admin' || myGroupRole === 'editor');
    const canModDelete = activeThread.kind === 'group' && (myGroupRole === 'admin' || myGroupRole === 'moderator');

    activeMessages.forEach((msg) => {
      const isMine = msg.senderUid === currentUser.uid;
      const row = document.createElement('div');
      row.className = `msg-row ${isMine ? 'mine' : 'theirs'}${msg.isPinned ? ' is-pinned' : ''}`;

      const bubble = document.createElement('div');
      bubble.className = 'msg-bubble';

      const head = document.createElement('div');
      head.className = 'msg-bubble-head';

      const authorLink = document.createElement('a');
      authorLink.href = memberUrl(msg.senderUid, msg.senderName);
      authorLink.className = 'msg-sender-link';
      authorLink.textContent = isMine ? 'You' : msg.senderName || 'Member';
      head.appendChild(authorLink);

      if (activeThread.kind === 'group' && msg.senderGroupRole) {
        const rTag = document.createElement('span');
        rTag.className = `msg-inline-role role-${msg.senderGroupRole}`;
        rTag.textContent = (GROUP_ROLE_META[msg.senderGroupRole]?.label || msg.senderGroupRole).toUpperCase();
        head.appendChild(rTag);
      }

      if (msg.isPinned) {
        const pinTag = document.createElement('span');
        pinTag.className = 'msg-inline-pinned';
        pinTag.textContent = 'PINNED';
        head.appendChild(pinTag);
      }

      const timeEl = document.createElement('span');
      timeEl.className = 'msg-time';
      timeEl.textContent = formatTime(msg.createdAt);
      head.appendChild(timeEl);

      bubble.appendChild(head);

      if (msg.text) {
        const body = document.createElement('p');
        body.className = 'msg-bubble-text';
        body.textContent = msg.text;
        bubble.appendChild(body);
      }

      if (Array.isArray(msg.attachments) && msg.attachments.length > 0) {
        const attGrid = document.createElement('div');
        attGrid.className = 'msg-att-grid';
        msg.attachments.forEach((att) => {
          const node = renderAttachmentNode(att);
          if (node) attGrid.appendChild(node);
        });
        if (attGrid.childElementCount > 0) bubble.appendChild(attGrid);
      }

      const canDeleteMsg = isMine || canModDelete;
      if (canPinMessages || canDeleteMsg) {
        const tools = document.createElement('div');
        tools.className = 'msg-bubble-actions';

        if (canPinMessages) {
          const pinBtn = document.createElement('button');
          pinBtn.type = 'button';
          pinBtn.className = 'msg-bubble-action-btn';
          pinBtn.textContent = msg.isPinned ? 'Unpin' : 'Pin';
          pinBtn.addEventListener('click', async () => {
            try {
              await window.FC_FIREBASE.togglePinGroupMessage(activeThread.id, msg.id, !msg.isPinned);
            } catch (err) {
              showNotice(err && err.message ? err.message : 'Could not toggle pin.', true);
            }
          });
          tools.appendChild(pinBtn);
        }

        if (canDeleteMsg) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'msg-bubble-action-btn danger';
          delBtn.textContent = 'Delete';
          delBtn.addEventListener('click', async () => {
            try {
              if (activeThread.kind === 'dm') {
                await window.FC_FIREBASE.deleteDirectMessage(activeThread.id, msg.id);
              } else {
                await window.FC_FIREBASE.deleteGroupMessage(activeThread.id, msg.id);
              }
            } catch (err) {
              showNotice(err && err.message ? err.message : 'Unable to delete message.', true);
            }
          });
          tools.appendChild(delBtn);
        }
        bubble.appendChild(tools);
      }

      row.appendChild(bubble);
      msgStream.appendChild(row);
    });

    if (wasNearBottom || activeMessages.length <= 15) {
      msgStream.scrollTop = msgStream.scrollHeight;
    }
  }

  // ==========================================================
  // Rendering & Interaction: Group Info & RBAC Drawer
  // ==========================================================
  function renderGroupDrawer(group) {
    if (!group || !currentUser) return;
    const myRole = getMyGroupRole(group);
    const meta = GROUP_ROLE_META[myRole] || GROUP_ROLE_META.member;
    const isAdmin = myRole === 'admin';
    const isEditor = myRole === 'editor';
    const isFounder = group.createdByUid === currentUser.uid;

    if (msgMyGroupRoleNote) {
      msgMyGroupRoleNote.innerHTML = '';
      const strong = document.createElement('strong');
      strong.textContent = `Your Role: ${meta.label}`;
      const p = document.createElement('p');
      p.textContent = meta.summary;
      msgMyGroupRoleNote.appendChild(strong);
      msgMyGroupRoleNote.appendChild(p);
    }

    if (msgPinCheckWrap) {
      msgPinCheckWrap.hidden = !(isAdmin || isEditor);
      if (!(isAdmin || isEditor) && msgPinCheck) msgPinCheck.checked = false;
    }

    if (grpEditName) {
      grpEditName.value = group.name || '';
      grpEditName.disabled = !isAdmin;
    }
    if (grpEditTopic) {
      grpEditTopic.value = group.topic || '';
      grpEditTopic.disabled = !(isAdmin || isEditor);
    }
    if (grpEditNotice) {
      grpEditNotice.value = group.pinnedNotice || '';
      grpEditNotice.disabled = !(isAdmin || isEditor);
    }
    if (grpEditDescription) {
      grpEditDescription.value = group.description || '';
      grpEditDescription.disabled = !isAdmin;
    }
    if (grpEditVisibility) {
      grpEditVisibility.value = group.visibility === 'invite' ? 'invite' : 'public';
      grpEditVisibility.disabled = !isAdmin;
    }
    if (grpEditSaveBtn) {
      grpEditSaveBtn.hidden = !(isAdmin || isEditor);
    }
    if (msgInviteBox) {
      msgInviteBox.hidden = !isAdmin;
    }
    if (msgLeaveGroupBtn) {
      msgLeaveGroupBtn.hidden = isFounder;
    }

    renderInviteMemberPicker();
    renderGroupRoster();
  }

  function renderInviteMemberPicker() {
    if (!grpInviteMemberSelect) return;
    const currentVal = grpInviteMemberSelect.value;
    const existingUids = new Set(activeGroupMembers.map((m) => m.uid));
    grpInviteMemberSelect.innerHTML = '<option value="">Select registered member...</option>';
    publicDirectory.forEach((p) => {
      if (!p.uid || existingUids.has(p.uid)) return;
      const opt = document.createElement('option');
      opt.value = p.uid;
      opt.textContent = `${p.displayName} (${accountTypeLabel(p.accountType)})`;
      grpInviteMemberSelect.appendChild(opt);
    });
    if (currentVal && Array.from(grpInviteMemberSelect.options).some((o) => o.value === currentVal)) {
      grpInviteMemberSelect.value = currentVal;
    }
  }

  function renderGroupRoster() {
    if (!msgRosterList || !activeThread || activeThread.kind !== 'group' || !currentUser) return;
    const group = getActiveGroupRecord();
    if (!group) return;

    const myRole = getMyGroupRole(group);
    const isAdmin = myRole === 'admin';
    const isModerator = myRole === 'moderator';

    if (grpRosterCount) grpRosterCount.textContent = String(activeGroupMembers.length || group.memberCount || 0);
    msgRosterList.innerHTML = '';

    const roleRank = { admin: 0, editor: 1, moderator: 2, contributor: 3, member: 4 };
    const sorted = [...activeGroupMembers].sort((a, b) => {
      if (a.uid === group.createdByUid) return -1;
      if (b.uid === group.createdByUid) return 1;
      const diff = (roleRank[a.groupRole] ?? 5) - (roleRank[b.groupRole] ?? 5);
      if (diff !== 0) return diff;
      return (a.displayName || '').localeCompare(b.displayName || '');
    });

    sorted.forEach((member) => {
      const row = document.createElement('div');
      row.className = 'msg-roster-row';

      const left = document.createElement('div');
      left.className = 'msg-roster-left';

      const av = document.createElement('span');
      av.className = 'msg-roster-avatar';
      renderAvatarInto(av, member.photoURL, member.displayName);

      const meta = document.createElement('div');
      meta.className = 'msg-roster-meta';

      const nameRow = document.createElement('div');
      nameRow.className = 'msg-roster-name-row';
      const link = document.createElement('a');
      link.href = memberUrl(member.uid, member.displayName);
      link.className = 'msg-roster-link';
      link.textContent = member.displayName;
      nameRow.appendChild(link);

      if (onlineUids.has(member.uid)) {
        const dot = document.createElement('span');
        dot.className = 'msg-roster-online';
        dot.title = 'Online now';
        nameRow.appendChild(dot);
      }

      const sub = document.createElement('span');
      sub.className = 'msg-roster-sub';
      const isFounder = member.uid === group.createdByUid;
      sub.textContent = `${accountTypeLabel(member.accountType)} · ${isFounder ? 'Founder · Admin' : (GROUP_ROLE_META[member.groupRole]?.label || member.groupRole)}`;

      meta.appendChild(nameRow);
      meta.appendChild(sub);
      left.appendChild(av);
      left.appendChild(meta);
      row.appendChild(left);

      const controls = document.createElement('div');
      controls.className = 'msg-roster-controls';

      if (isAdmin && !isFounder) {
        const sel = document.createElement('select');
        sel.className = 'msg-role-select';
        sel.setAttribute('aria-label', `Role for ${member.displayName}`);
        ['admin', 'editor', 'moderator', 'contributor', 'member'].forEach((roleVal) => {
          const opt = document.createElement('option');
          opt.value = roleVal;
          opt.textContent = GROUP_ROLE_META[roleVal].label;
          if (member.groupRole === roleVal) opt.selected = true;
          sel.appendChild(opt);
        });
        sel.addEventListener('change', async () => {
          const nextRole = sel.value;
          sel.disabled = true;
          try {
            await window.FC_FIREBASE.updateGroupMemberRole(group.id, member.uid, nextRole);
          } catch (err) {
            showNotice(err && err.message ? err.message : 'Unable to update role.', true);
            sel.value = member.groupRole;
          } finally {
            sel.disabled = false;
          }
        });
        controls.appendChild(sel);
      }

      const canRemove =
        !isFounder &&
        member.uid !== currentUser.uid &&
        (isAdmin || (isModerator && (member.groupRole === 'member' || member.groupRole === 'contributor')));

      if (canRemove) {
        const remBtn = document.createElement('button');
        remBtn.type = 'button';
        remBtn.className = 'msg-roster-remove';
        remBtn.title = 'Remove member from group';
        remBtn.textContent = 'Remove';
        remBtn.addEventListener('click', async () => {
          remBtn.disabled = true;
          try {
            await window.FC_FIREBASE.removeGroupMember(group.id, member.uid);
          } catch (err) {
            showNotice(err && err.message ? err.message : 'Unable to remove member.', true);
            remBtn.disabled = false;
          }
        });
        controls.appendChild(remBtn);
      }

      if (controls.childElementCount > 0) row.appendChild(controls);
      msgRosterList.appendChild(row);
    });
  }

  // ==========================================================
  // Attachments Upload & Message Sending
  // ==========================================================
  function renderPendingAttachments() {
    if (!msgComposerAttachments) return;
    msgComposerAttachments.innerHTML = '';
    if (pendingAttachments.length === 0) {
      msgComposerAttachments.hidden = true;
      return;
    }
    msgComposerAttachments.hidden = false;
    pendingAttachments.forEach((att, idx) => {
      const chip = document.createElement('div');
      chip.className = 'msg-pending-chip';
      const span = document.createElement('span');
      span.textContent = `${att.name} (${formatBytes(att.size)})`;
      const rem = document.createElement('button');
      rem.type = 'button';
      rem.setAttribute('aria-label', `Remove ${att.name}`);
      rem.textContent = '×';
      rem.addEventListener('click', () => {
        pendingAttachments.splice(idx, 1);
        renderPendingAttachments();
      });
      chip.appendChild(span);
      chip.appendChild(rem);
      msgComposerAttachments.appendChild(chip);
    });
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error(`Unable to read ${file.name}.`));
      reader.readAsDataURL(file);
    });
  }

  async function uploadSelectedFiles(files) {
    if (!files || files.length === 0 || !window.FC_FIREBASE) return;
    if (pendingAttachments.length >= MAX_MSG_ATTACHMENTS) {
      showNotice(`You can attach up to ${MAX_MSG_ATTACHMENTS} files per message.`, true);
      return;
    }

    const token = await window.FC_FIREBASE.getIdToken();
    if (!token) {
      showNotice('Please sign in to upload attachments.', true);
      return;
    }

    const room = Array.from(files).slice(0, MAX_MSG_ATTACHMENTS - pendingAttachments.length);
    for (const file of room) {
      if (file.size > MAX_ATTACH_SIZE_BYTES) {
        showNotice(`"${file.name}" exceeds the 12 MB upload limit.`, true);
        continue;
      }
      if (msgUploadStatus) {
        msgUploadStatus.textContent = `Uploading ${file.name}...`;
        msgUploadStatus.hidden = false;
      }
      try {
        const dataBase64 = await fileToBase64(file);
        const resp = await fetch('/api/community/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            filename: file.name,
            mimeType: file.type || 'application/octet-stream',
            dataBase64
          })
        });
        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || `Failed to upload ${file.name}`);
        }
        pendingAttachments.push(data);
        renderPendingAttachments();
      } catch (err) {
        showNotice(err && err.message ? err.message : `Upload error for ${file.name}`, true);
      }
    }

    if (msgUploadStatus) {
      msgUploadStatus.hidden = true;
      msgUploadStatus.textContent = '';
    }
    if (msgFileInput) msgFileInput.value = '';
  }

  if (msgAttachBtn && msgFileInput) {
    msgAttachBtn.addEventListener('click', () => msgFileInput.click());
    msgFileInput.addEventListener('change', (e) => {
      void uploadSelectedFiles(e.target.files);
    });
  }

  if (msgComposerInput) {
    msgComposerInput.addEventListener('input', () => {
      const roomId = getWsRoomId();
      if (!roomId) return;
      const now = Date.now();
      if (now - lastTypingSentAt > 1800) {
        lastTypingSentAt = now;
        sendWs({ type: 'typing', roomId, isTyping: true });
      }
      if (typingStopTimer) clearTimeout(typingStopTimer);
      typingStopTimer = setTimeout(() => {
        sendWs({ type: 'typing', roomId, isTyping: false });
      }, 2200);
    });

    msgComposerInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (msgComposerForm) msgComposerForm.requestSubmit();
      }
    });
  }

  if (msgComposerForm) {
    msgComposerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!activeThread || !window.FC_FIREBASE || !currentUser) return;
      const text = (msgComposerInput ? msgComposerInput.value : '').trim();
      const attachments = [...pendingAttachments];
      if (!text && attachments.length === 0) return;

      const roomId = getWsRoomId();
      if (roomId) sendWs({ type: 'typing', roomId, isTyping: false });

      if (msgSendBtn) msgSendBtn.disabled = true;
      showNotice('', false);

      try {
        if (activeThread.kind === 'dm') {
          await window.FC_FIREBASE.sendDirectMessage(activeThread.id, text, attachments);
          const chat = directChats.find((c) => c.id === activeThread.id);
          if (roomId && chat) {
            sendWs({ type: 'ping:message', roomId, targetUids: chat.participantUids });
          }
        } else {
          const pin = Boolean(msgPinCheck && !msgPinCheckWrap.hidden && msgPinCheck.checked);
          await window.FC_FIREBASE.sendGroupMessage(activeThread.id, text, attachments, pin);
          const grp = getActiveGroupRecord();
          if (roomId && grp) {
            sendWs({ type: 'ping:message', roomId, targetUids: grp.allowedUids });
          }
          if (msgPinCheck) msgPinCheck.checked = false;
        }

        if (msgComposerInput) msgComposerInput.value = '';
        pendingAttachments = [];
        renderPendingAttachments();
      } catch (err) {
        showNotice(err && err.message ? err.message : 'Unable to send message.', true);
      } finally {
        if (msgSendBtn) msgSendBtn.disabled = false;
        if (msgComposerInput) msgComposerInput.focus();
      }
    });
  }

  // ==========================================================
  // Group Settings Save, Member Invite, Leave Group
  // ==========================================================
  if (msgGroupEditForm) {
    msgGroupEditForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!activeThread || activeThread.kind !== 'group' || !window.FC_FIREBASE) return;
      const grp = getActiveGroupRecord();
      if (!grp) return;
      const myRole = getMyGroupRole(grp);
      if (myRole !== 'admin' && myRole !== 'editor') return;

      const payload =
        myRole === 'admin'
          ? {
              name: grpEditName ? grpEditName.value : grp.name,
              topic: grpEditTopic ? grpEditTopic.value : '',
              pinnedNotice: grpEditNotice ? grpEditNotice.value : '',
              description: grpEditDescription ? grpEditDescription.value : '',
              visibility: grpEditVisibility ? grpEditVisibility.value : 'public'
            }
          : {
              topic: grpEditTopic ? grpEditTopic.value : '',
              pinnedNotice: grpEditNotice ? grpEditNotice.value : ''
            };

      if (grpEditSaveBtn) grpEditSaveBtn.disabled = true;
      if (msgGroupEditFeedback) {
        msgGroupEditFeedback.textContent = 'Saving...';
        msgGroupEditFeedback.className = 'profile-save-feedback';
      }

      try {
        await window.FC_FIREBASE.updateGroupDetails(grp.id, payload);
        if (msgGroupEditFeedback) {
          msgGroupEditFeedback.textContent = 'Room details updated.';
          msgGroupEditFeedback.classList.add('is-success');
        }
      } catch (err) {
        if (msgGroupEditFeedback) {
          msgGroupEditFeedback.textContent = err && err.message ? err.message : 'Unable to save details.';
          msgGroupEditFeedback.classList.add('is-error');
        }
      } finally {
        if (grpEditSaveBtn) grpEditSaveBtn.disabled = false;
      }
    });
  }

  if (grpInviteAddBtn) {
    grpInviteAddBtn.addEventListener('click', async () => {
      if (!activeThread || activeThread.kind !== 'group' || !window.FC_FIREBASE) return;
      const targetUid = grpInviteMemberSelect ? grpInviteMemberSelect.value : '';
      const role = grpInviteRoleSelect ? grpInviteRoleSelect.value : 'member';
      if (!targetUid) return;

      const peer = publicDirectory.find((p) => p.uid === targetUid);
      grpInviteAddBtn.disabled = true;
      if (grpInviteFeedback) {
        grpInviteFeedback.textContent = 'Adding...';
        grpInviteFeedback.className = 'profile-save-feedback';
      }

      try {
        await window.FC_FIREBASE.addMemberToGroup(activeThread.id, {
          uid: targetUid,
          displayName: peer ? peer.displayName : 'Colony Member',
          photoURL: peer ? peer.photoURL : '',
          accountType: peer ? peer.accountType : 'member',
          groupRole: role
        });
        if (grpInviteFeedback) {
          grpInviteFeedback.textContent = 'Member added to room.';
          grpInviteFeedback.classList.add('is-success');
        }
      } catch (err) {
        if (grpInviteFeedback) {
          grpInviteFeedback.textContent = err && err.message ? err.message : 'Could not add member.';
          grpInviteFeedback.classList.add('is-error');
        }
      } finally {
        grpInviteAddBtn.disabled = false;
      }
    });
  }

  if (msgLeaveGroupBtn) {
    msgLeaveGroupBtn.addEventListener('click', async () => {
      if (!activeThread || activeThread.kind !== 'group' || !window.FC_FIREBASE) return;
      msgLeaveGroupBtn.disabled = true;
      try {
        const leftId = activeThread.id;
        await window.FC_FIREBASE.leaveGroupChat(leftId);
        clearThreadListeners();
        activeThread = null;
        if (msgActivePanel) msgActivePanel.hidden = true;
        if (msgInfoDrawer) msgInfoDrawer.hidden = true;
        if (msgEmptyState) msgEmptyState.hidden = false;
        showMobileRailView();
      } catch (err) {
        showNotice(err && err.message ? err.message : 'Unable to leave group.', true);
      } finally {
        msgLeaveGroupBtn.disabled = false;
      }
    });
  }

  // ==========================================================
  // Modals: Create Group & Start New DM
  // ==========================================================
  function openCreateGroupModal() {
    if (!createGroupModal) return;
    if (newGrpFeedback) newGrpFeedback.textContent = '';
    createGroupModal.hidden = false;
    if (newGrpName) newGrpName.focus();
  }

  function closeCreateGroupModal() {
    if (createGroupModal) createGroupModal.hidden = true;
  }

  function renderDmPickerList() {
    if (!dmPickerList || !currentUser) return;
    const term = (dmPickerSearch ? dmPickerSearch.value : '').trim().toLowerCase();
    dmPickerList.innerHTML = '';

    const filtered = publicDirectory.filter((p) => {
      if (!p.uid || p.uid === currentUser.uid) return false;
      if (!term) return true;
      return (
        p.displayName.toLowerCase().includes(term) ||
        (p.headline || '').toLowerCase().includes(term) ||
        (p.skills || []).some((s) => s.toLowerCase().includes(term))
      );
    });

    if (filtered.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'msg-rail-empty';
      empty.textContent = term
        ? 'No verified members match that query.'
        : 'No other verified members published yet. Invite collaborators to register and appear here!';
      dmPickerList.appendChild(empty);
      return;
    }

    filtered.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'msg-dm-picker-row';

      const left = document.createElement('div');
      left.className = 'msg-roster-left';
      const av = document.createElement('span');
      av.className = 'msg-roster-avatar';
      renderAvatarInto(av, p.photoURL, p.displayName);

      const meta = document.createElement('div');
      meta.className = 'msg-roster-meta';
      const link = document.createElement('a');
      link.href = memberUrl(p.uid, p.displayName);
      link.className = 'msg-roster-link';
      link.textContent = `${p.displayName}${onlineUids.has(p.uid) ? ' ● Online' : ''}`;
      const sub = document.createElement('span');
      sub.className = 'msg-roster-sub';
      sub.textContent = `${accountTypeLabel(p.accountType)} · ${p.headline || 'Colony Member'}`;
      meta.appendChild(link);
      meta.appendChild(sub);
      left.appendChild(av);
      left.appendChild(meta);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-small';
      btn.textContent = 'Chat';
      btn.addEventListener('click', () => {
        closeNewDmModal();
        void startOrOpenDmWithUser(p);
      });

      row.appendChild(left);
      row.appendChild(btn);
      dmPickerList.appendChild(row);
    });
  }

  function openNewDmModal() {
    if (!newDmModal) return;
    newDmModal.hidden = false;
    void refreshDirectories().then(() => renderDmPickerList());
    if (dmPickerSearch) dmPickerSearch.focus();
  }

  function closeNewDmModal() {
    if (newDmModal) newDmModal.hidden = true;
  }

  if (createGroupForm) {
    createGroupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!window.FC_FIREBASE || !currentUser || !currentUser.emailVerified) return;
      if (newGrpSubmitBtn) newGrpSubmitBtn.disabled = true;
      if (newGrpFeedback) {
        newGrpFeedback.textContent = 'Creating room...';
        newGrpFeedback.className = 'profile-save-feedback';
      }

      try {
        const created = await window.FC_FIREBASE.createGroupChat({
          name: newGrpName ? newGrpName.value : '',
          topic: newGrpTopic ? newGrpTopic.value : '',
          description: newGrpDescription ? newGrpDescription.value : '',
          visibility: newGrpVisibility ? newGrpVisibility.value : 'public'
        });
        createGroupForm.reset();
        closeCreateGroupModal();
        setMode('group');
        openGroupThread(created);
        void refreshDirectories();
      } catch (err) {
        if (newGrpFeedback) {
          newGrpFeedback.textContent = err && err.message ? err.message : 'Unable to create group.';
          newGrpFeedback.classList.add('is-error');
        }
      } finally {
        if (newGrpSubmitBtn) newGrpSubmitBtn.disabled = false;
      }
    });
  }

  // Event Listeners
  modeTabs.forEach((btn) => {
    btn.addEventListener('click', () => setMode(btn.getAttribute('data-msg-mode') || 'dm'));
  });
  if (railSearchInput) railSearchInput.addEventListener('input', renderRail);
  if (dmPickerSearch) dmPickerSearch.addEventListener('input', renderDmPickerList);

  if (openNewDmModalBtn) openNewDmModalBtn.addEventListener('click', openNewDmModal);
  if (emptyNewDmBtn) emptyNewDmBtn.addEventListener('click', openNewDmModal);
  if (openCreateGroupModalBtn) openCreateGroupModalBtn.addEventListener('click', openCreateGroupModal);
  if (emptyNewGroupBtn) emptyNewGroupBtn.addEventListener('click', openCreateGroupModal);

  if (createGroupBackdrop) createGroupBackdrop.addEventListener('click', closeCreateGroupModal);
  if (createGroupClose) createGroupClose.addEventListener('click', closeCreateGroupModal);
  if (newDmBackdrop) newDmBackdrop.addEventListener('click', closeNewDmModal);
  if (newDmClose) newDmClose.addEventListener('click', closeNewDmModal);

  if (msgBackToRailBtn) msgBackToRailBtn.addEventListener('click', showMobileRailView);
  if (msgToggleInfoBtn) {
    msgToggleInfoBtn.addEventListener('click', () => {
      drawerOpen = !drawerOpen;
      if (msgInfoDrawer) msgInfoDrawer.hidden = !drawerOpen;
    });
  }
  if (msgCloseInfoBtn) {
    msgCloseInfoBtn.addEventListener('click', () => {
      drawerOpen = false;
      if (msgInfoDrawer) msgInfoDrawer.hidden = true;
    });
  }

  // ==========================================================
  // Deep Link Query Parameter Resolution (?dm=uid | ?group=id)
  // ==========================================================
  async function maybeHandleDeepLink() {
    if (handledDeepLink || !currentUser || !currentUser.emailVerified || !window.FC_FIREBASE) return;
    const params = new URLSearchParams(window.location.search);
    const dmUid = (params.get('dm') || '').trim();
    const dmName = (params.get('name') || '').trim();
    const groupId = (params.get('group') || '').trim();
    if (!dmUid && !groupId) {
      handledDeepLink = true;
      return;
    }

    handledDeepLink = true;

    if (dmUid) {
      if (STARTER_DEMO_IDS.has(dmUid)) {
        const displayName = dmName || dmUid;
        showNotice(
          `${displayName} is a featured Colony showcase profile. Use "New DM" to message any verified registered member directly, or open their dossier inquiry drawer.`,
          false
        );
        openNewDmModal();
        return;
      }

      if (dmUid === currentUser.uid) {
        showNotice('Choose another registered member to start a 1-on-1 direct message.', false);
        return;
      }

      try {
        const peerProfile = await window.FC_FIREBASE.getPublicProfile(dmUid);
        const chat = await window.FC_FIREBASE.getOrCreateDirectChat({
          targetUid: dmUid,
          targetName: peerProfile ? peerProfile.displayName : dmName || 'Colony Member',
          targetPhoto: peerProfile ? peerProfile.photoURL : '',
          targetRole: peerProfile ? peerProfile.accountType : 'member'
        });
        setMode('dm');
        openDirectThread(chat);
      } catch (err) {
        showNotice(err && err.message ? err.message : 'Unable to open direct thread.', true);
      }
      return;
    }

    if (groupId) {
      const targetGroup = myGroups.find((g) => g.id === groupId) || discoverableGroups.find((g) => g.id === groupId);
      if (targetGroup) {
        setMode('group');
        openGroupThread(targetGroup);
      }
    }
  }

  // ==========================================================
  // Auth State Binding
  // ==========================================================
  function applyAuthState(user) {
    currentUser = user || null;
    if (!currentUser) {
      clearAllListeners();
      disconnectWebSocket();
      activeThread = null;
      if (msgWorkspace) msgWorkspace.hidden = true;
      if (msgAuthGate) msgAuthGate.hidden = false;
      if (msgGateTitle) msgGateTitle.innerHTML = 'Real-Time <span class="orange-text">Messages &amp; Group Rooms</span>';
      if (msgGateDesc) {
        msgGateDesc.textContent =
          "Sign in with a verified Freelancer's Colony account to access private 1-on-1 direct threads and role-managed multi-user group rooms.";
      }
      if (msgGatePrimaryBtn) {
        msgGatePrimaryBtn.textContent = 'Sign In / Create Account';
        msgGatePrimaryBtn.href = 'auth.html?redirect=messages.html';
      }
      return;
    }

    if (!currentUser.emailVerified) {
      clearAllListeners();
      disconnectWebSocket();
      activeThread = null;
      if (msgWorkspace) msgWorkspace.hidden = true;
      if (msgAuthGate) msgAuthGate.hidden = false;
      if (msgGateTitle) msgGateTitle.innerHTML = 'Verify Email to Unlock <span class="orange-text">Live Messaging</span>';
      if (msgGateDesc) {
        msgGateDesc.textContent =
          'Your account is signed in, but real-time 1-on-1 DMs and group rooms require a verified email address. Complete verification in your Member Dashboard.';
      }
      if (msgGatePrimaryBtn) {
        msgGatePrimaryBtn.textContent = 'Go to Member Dashboard';
        msgGatePrimaryBtn.href = 'profile.html';
      }
      return;
    }

    if (msgAuthGate) msgAuthGate.hidden = true;
    if (msgWorkspace) msgWorkspace.hidden = false;
    startWorkspaceSubscriptions();
    void maybeHandleDeepLink();
  }

  if (window.FC_FIREBASE) {
    window.FC_FIREBASE.onAuthChange(applyAuthState);
    if (window.FC_FIREBASE.isReady()) {
      applyAuthState(window.FC_FIREBASE.getCurrentUser());
    }
  }
});
