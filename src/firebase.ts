import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  type User
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  serverTimestamp,
  query,
  where
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const VALID_ROLES = new Set(['assistant', 'strategist', 'quick', 'coach']);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write'
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email
        })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export interface UserProfileData {
  uid: string;
  displayName: string;
  headline: string;
  bio: string;
  skills: string[];
  hourlyRate: number;
  role: 'member';
  email: string;
  location: string;
  website: string;
}

export interface CloudCartItem {
  id: string;
  title: string;
  price: string;
  qty: number;
}

export interface ChatMessageEntry {
  role: 'user' | 'model';
  text: string;
  roleLabel?: string;
}

export interface CloudChatSession {
  id: string;
  title: string;
  role: 'assistant' | 'strategist' | 'quick' | 'coach';
  messages: ChatMessageEntry[];
  createdAt?: number;
  updatedAt?: number;
}

function sanitizeId(raw: unknown, fallback = ''): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .slice(0, 128);
  if (cleaned && VALID_ID_REGEX.test(cleaned)) {
    return cleaned;
  }
  return fallback;
}

function sanitizeDisplayName(user: User, preferredName?: string): string {
  const candidate = (preferredName || user.displayName || user.email?.split('@')[0] || 'Freelancer').trim();
  return (candidate || 'Freelancer').slice(0, 100);
}

function sanitizeCartItem(raw: Partial<CloudCartItem>): CloudCartItem | null {
  const id = sanitizeId(raw.id);
  const title = String(raw.title || '').trim().slice(0, 200);
  const price = String(raw.price || '$0.00').trim().slice(0, 40) || '$0.00';
  const rawQty = Math.round(Number(raw.qty) || 1);
  const qty = Math.min(99, Math.max(1, rawQty));
  if (!id || !title) return null;
  return { id, title, price, qty };
}

function sanitizeMessages(rawMessages: unknown): ChatMessageEntry[] {
  if (!Array.isArray(rawMessages)) return [];
  const out: ChatMessageEntry[] = [];
  for (const entry of rawMessages.slice(-60)) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as { role?: unknown; text?: unknown; roleLabel?: unknown };
    const role = item.role === 'user' || item.role === 'model' ? item.role : null;
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, 4000) : '';
    if (!role || !text) continue;
    const cleaned: ChatMessageEntry = { role, text };
    if (role === 'model' && typeof item.roleLabel === 'string' && item.roleLabel.trim()) {
      cleaned.roleLabel = item.roleLabel.trim().slice(0, 60);
    }
    out.push(cleaned);
  }
  return out;
}

function toUserSummary(user: User | null) {
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email || '',
    displayName: user.displayName || user.email?.split('@')[0] || 'Member',
    photoURL: user.photoURL || '',
    emailVerified: Boolean(user.emailVerified),
    providerIds: user.providerData.map((p) => p.providerId)
  };
}

function requireVerifiedCurrentUser(): User {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Please sign in first.');
  }
  if (!user.emailVerified) {
    throw new Error('Please verify your email address before syncing to cloud storage.');
  }
  return user;
}

async function ensureUserDocuments(user: User): Promise<void> {
  if (!user.emailVerified) return;

  const userPath = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  let userExists = false;

  try {
    const snap = await getDoc(userRef);
    userExists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!userExists) {
    try {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: sanitizeDisplayName(user),
        headline: 'Independent Freelancer & Member',
        bio: '',
        skills: [],
        hourlyRate: 0,
        role: 'member',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, userPath);
    }
  }

  const privatePath = `users/${user.uid}/private/info`;
  const privateRef = doc(db, 'users', user.uid, 'private', 'info');
  let privateExists = false;

  try {
    const privateSnap = await getDoc(privateRef);
    privateExists = privateSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  if (!privateExists) {
    const safeEmail = (user.email || `${user.uid}@users.freelancerscolony.local`).slice(0, 200);
    try {
      await setDoc(privateRef, {
        uid: user.uid,
        email: safeEmail,
        location: '',
        website: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, privatePath);
    }
  }
}

async function getProfile(): Promise<UserProfileData | null> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return null;

  await ensureUserDocuments(user);

  const userPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;
  let pubData: Record<string, unknown> = {};
  let privData: Record<string, unknown> = {};

  try {
    const pubSnap = await getDoc(doc(db, 'users', user.uid));
    if (pubSnap.exists()) pubData = pubSnap.data() as Record<string, unknown>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  try {
    const privSnap = await getDoc(doc(db, 'users', user.uid, 'private', 'info'));
    if (privSnap.exists()) privData = privSnap.data() as Record<string, unknown>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  return {
    uid: user.uid,
    displayName: typeof pubData.displayName === 'string' ? pubData.displayName : sanitizeDisplayName(user),
    headline: typeof pubData.headline === 'string' ? pubData.headline : '',
    bio: typeof pubData.bio === 'string' ? pubData.bio : '',
    skills: Array.isArray(pubData.skills) ? pubData.skills.filter((s): s is string => typeof s === 'string').slice(0, 10) : [],
    hourlyRate: typeof pubData.hourlyRate === 'number' && Number.isFinite(pubData.hourlyRate) ? pubData.hourlyRate : 0,
    role: 'member',
    email: typeof privData.email === 'string' ? privData.email : (user.email || ''),
    location: typeof privData.location === 'string' ? privData.location : '',
    website: typeof privData.website === 'string' ? privData.website : ''
  };
}

async function saveProfile(updates: {
  displayName?: string;
  headline?: string;
  bio?: string;
  skills?: string[] | string;
  hourlyRate?: number | string;
  location?: string;
  website?: string;
}): Promise<UserProfileData> {
  const user = requireVerifiedCurrentUser();
  await ensureUserDocuments(user);

  const displayName = sanitizeDisplayName(user, updates.displayName);
  const headline = String(updates.headline || '').trim().slice(0, 160);
  const bio = String(updates.bio || '').trim().slice(0, 600);
  const rawSkills = Array.isArray(updates.skills)
    ? updates.skills
    : String(updates.skills || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  const skills = rawSkills.map((s) => String(s).trim().slice(0, 40)).filter(Boolean).slice(0, 10);

  const parsedRate = Number(updates.hourlyRate);
  const hourlyRate = Number.isFinite(parsedRate) ? Math.min(10000, Math.max(0, Math.round(parsedRate))) : 0;

  const location = String(updates.location || '').trim().slice(0, 120);
  const website = String(updates.website || '').trim().slice(0, 250);
  const safeEmail = (user.email || `${user.uid}@users.freelancerscolony.local`).slice(0, 200);

  const userPath = `users/${user.uid}`;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      displayName,
      headline,
      bio,
      skills,
      hourlyRate,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, userPath);
  }

  const privatePath = `users/${user.uid}/private/info`;
  try {
    await updateDoc(doc(db, 'users', user.uid, 'private', 'info'), {
      email: safeEmail,
      location,
      website,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, privatePath);
  }

  if (displayName && displayName !== user.displayName) {
    try {
      await updateProfile(user, { displayName });
    } catch {
      // Non-critical Auth profile sync
    }
  }

  return {
    uid: user.uid,
    displayName,
    headline,
    bio,
    skills,
    hourlyRate,
    role: 'member',
    email: safeEmail,
    location,
    website
  };
}

async function loadCloudCart(): Promise<CloudCartItem[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];

  const cartPath = `users/${user.uid}/cart`;
  try {
    const q = query(collection(db, 'users', user.uid, 'cart'), where('uid', '==', user.uid));
    const snap = await getDocs(q);
    const items: CloudCartItem[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const clean = sanitizeCartItem({
        id: typeof data.productId === 'string' ? data.productId : docSnap.id,
        title: typeof data.title === 'string' ? data.title : '',
        price: typeof data.price === 'string' ? data.price : '$0.00',
        qty: typeof data.qty === 'number' ? data.qty : 1
      });
      if (clean) items.push(clean);
    });
    return items;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, cartPath);
  }
}

async function syncCartToCloud(cartItems: CloudCartItem[]): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  await ensureUserDocuments(user);

  const cleanedMap = new Map<string, CloudCartItem>();
  for (const raw of Array.isArray(cartItems) ? cartItems : []) {
    const clean = sanitizeCartItem(raw);
    if (clean) {
      const prev = cleanedMap.get(clean.id);
      if (prev) {
        cleanedMap.set(clean.id, { ...clean, qty: Math.min(99, prev.qty + clean.qty) });
      } else {
        cleanedMap.set(clean.id, clean);
      }
    }
  }

  const cartColPath = `users/${user.uid}/cart`;
  const existingIds = new Set<string>();
  try {
    const q = query(collection(db, 'users', user.uid, 'cart'), where('uid', '==', user.uid));
    const snap = await getDocs(q);
    snap.forEach((d) => existingIds.add(d.id));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, cartColPath);
  }

  // Delete removed items
  for (const existingId of existingIds) {
    if (!cleanedMap.has(existingId)) {
      const itemPath = `users/${user.uid}/cart/${existingId}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'cart', existingId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, itemPath);
      }
    }
  }

  // Create or update active items
  for (const item of cleanedMap.values()) {
    const itemPath = `users/${user.uid}/cart/${item.id}`;
    const itemRef = doc(db, 'users', user.uid, 'cart', item.id);
    if (existingIds.has(item.id)) {
      try {
        await updateDoc(itemRef, {
          title: item.title,
          price: item.price,
          qty: item.qty,
          updatedAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, itemPath);
      }
    } else {
      try {
        await setDoc(itemRef, {
          uid: user.uid,
          productId: item.id,
          title: item.title,
          price: item.price,
          qty: item.qty,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, itemPath);
      }
    }
  }
}

async function loadCloudChatSessions(): Promise<CloudChatSession[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];

  const sessionsPath = `users/${user.uid}/chatSessions`;
  try {
    const q = query(collection(db, 'users', user.uid, 'chatSessions'), where('uid', '==', user.uid));
    const snap = await getDocs(q);
    const sessions: CloudChatSession[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      const sessionId = sanitizeId(data.sessionId || docSnap.id);
      if (!sessionId) return;
      const role = typeof data.role === 'string' && VALID_ROLES.has(data.role)
        ? (data.role as CloudChatSession['role'])
        : 'assistant';
      const title = typeof data.title === 'string' && data.title.trim()
        ? data.title.trim().slice(0, 160)
        : 'Colony Chat';
      const messages = sanitizeMessages(data.messages);
      const createdAtTs = data.createdAt as { toMillis?: () => number } | undefined;
      const updatedAtTs = data.updatedAt as { toMillis?: () => number } | undefined;
      sessions.push({
        id: sessionId,
        title,
        role,
        messages,
        createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
        updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
      });
    });
    sessions.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return sessions;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, sessionsPath);
  }
}

async function syncChatSessionToCloud(session: CloudChatSession): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;

  const sessionId = sanitizeId(session.id);
  if (!sessionId) return;

  await ensureUserDocuments(user);

  const title = String(session.title || 'Colony Chat').trim().slice(0, 160) || 'Colony Chat';
  const role = VALID_ROLES.has(session.role) ? session.role : 'assistant';
  const messages = sanitizeMessages(session.messages);

  const sessionPath = `users/${user.uid}/chatSessions/${sessionId}`;
  const sessionRef = doc(db, 'users', user.uid, 'chatSessions', sessionId);

  let exists = false;
  try {
    const snap = await getDoc(sessionRef);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, sessionPath);
  }

  if (exists) {
    try {
      await updateDoc(sessionRef, {
        title,
        role,
        messages,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, sessionPath);
    }
  } else {
    try {
      await setDoc(sessionRef, {
        uid: user.uid,
        sessionId,
        title,
        role,
        messages,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, sessionPath);
    }
  }
}

async function deleteCloudChatSession(sessionId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  const cleanId = sanitizeId(sessionId);
  if (!cleanId) return;

  const sessionPath = `users/${user.uid}/chatSessions/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'users', user.uid, 'chatSessions', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, sessionPath);
  }
}

let authReady = false;
const authListeners = new Set<(user: ReturnType<typeof toUserSummary>) => void>();

onAuthStateChanged(auth, async (user) => {
  authReady = true;
  if (user && user.emailVerified) {
    try {
      await ensureUserDocuments(user);
    } catch (err) {
      console.error('Failed to ensure user profile documents:', err);
    }
  }
  const summary = toUserSummary(user);
  authListeners.forEach((cb) => {
    try {
      cb(summary);
    } catch {
      // ignore listener exceptions
    }
  });
  window.dispatchEvent(new CustomEvent('fc-auth-changed', { detail: { user: summary } }));
});

const FC_FIREBASE = {
  isReady: () => authReady,
  getCurrentUser: () => toUserSummary(auth.currentUser),
  onAuthChange: (cb: (user: ReturnType<typeof toUserSummary>) => void) => {
    authListeners.add(cb);
    if (authReady) {
      cb(toUserSummary(auth.currentUser));
    }
    return () => authListeners.delete(cb);
  },
  signInWithGoogle: async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    if (cred.user && cred.user.emailVerified) {
      await ensureUserDocuments(cred.user);
    }
    return toUserSummary(cred.user);
  },
  signInWithEmail: async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (cred.user && cred.user.emailVerified) {
      await ensureUserDocuments(cred.user);
    }
    return toUserSummary(cred.user);
  },
  signUpWithEmail: async (displayName: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    const cleanName = String(displayName || '').trim().slice(0, 100);
    if (cleanName) {
      await updateProfile(cred.user, { displayName: cleanName });
    }
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email may fail if restricted; user can retry from profile page
    }
    if (cred.user.emailVerified) {
      await ensureUserDocuments(cred.user);
    }
    return toUserSummary(cred.user);
  },
  resendVerification: async () => {
    if (!auth.currentUser) throw new Error('Please sign in first.');
    await sendEmailVerification(auth.currentUser);
  },
  reloadUser: async () => {
    if (!auth.currentUser) return null;
    await auth.currentUser.reload();
    if (auth.currentUser.emailVerified) {
      await ensureUserDocuments(auth.currentUser);
    }
    const summary = toUserSummary(auth.currentUser);
    authListeners.forEach((cb) => cb(summary));
    window.dispatchEvent(new CustomEvent('fc-auth-changed', { detail: { user: summary } }));
    return summary;
  },
  signOut: async () => {
    await firebaseSignOut(auth);
  },
  getProfile,
  saveProfile,
  loadCloudCart,
  syncCartToCloud,
  loadCloudChatSessions,
  syncChatSessionToCloud,
  deleteCloudChatSession
};

declare global {
  interface Window {
    FC_FIREBASE?: typeof FC_FIREBASE;
  }
}

window.FC_FIREBASE = FC_FIREBASE;
export default FC_FIREBASE;
