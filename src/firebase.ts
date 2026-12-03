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

export interface PublicExperienceEntry {
  id: string;
  role: string;
  company: string;
  period: string;
  summary: string;
}

export interface PublicProjectEntry {
  id: string;
  title: string;
  category: string;
  year: string;
  role: string;
  summary: string;
  outcome: string;
  coverUrl: string;
  liveUrl: string;
}

export interface PublicSocialLinks {
  website: string;
  linkedin: string;
  github: string;
  twitter: string;
  behance: string;
}

export interface PublicProfileData {
  uid: string;
  displayName: string;
  headline: string;
  photoURL: string;
  bio: string;
  careerSummary: string;
  yearsExperience: number;
  availability: 'available' | 'limited' | 'booked';
  publicLocation: string;
  languages: string[];
  skills: string[];
  hourlyRate: number;
  projectRateMin: number;
  education: string[];
  experience: PublicExperienceEntry[];
  projects: PublicProjectEntry[];
  socialLinks: PublicSocialLinks;
  visibility: 'public';
}

export interface UserProfileData {
  uid: string;
  displayName: string;
  headline: string;
  photoURL: string;
  bio: string;
  careerSummary: string;
  yearsExperience: number;
  availability: 'available' | 'limited' | 'booked';
  publicLocation: string;
  languages: string[];
  skills: string[];
  hourlyRate: number;
  projectRateMin: number;
  education: string[];
  experience: PublicExperienceEntry[];
  projects: PublicProjectEntry[];
  socialLinks: PublicSocialLinks;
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

const VALID_AVAILABILITY = new Set(['available', 'limited', 'booked']);

function sanitizeSafeAssetUrl(raw: unknown, maxLen = 500): string {
  const val = String(raw || '').trim().slice(0, maxLen);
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

function sanitizeSafeExternalUrl(raw: unknown, maxLen = 300): string {
  const val = String(raw || '').trim().slice(0, maxLen);
  if (!val) return '';
  if (val.startsWith('https://') || val.startsWith('http://')) {
    return val;
  }
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(val)) {
    return `https://${val}`.slice(0, maxLen);
  }
  return '';
}

function sanitizeStringArray(raw: unknown, maxItems: number, maxLen: number): string[] {
  const arr = Array.isArray(raw)
    ? raw
    : String(raw || '')
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of arr) {
    const clean = String(item || '').trim().slice(0, maxLen);
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      out.push(clean);
      if (out.length >= maxItems) break;
    }
  }
  return out;
}

function sanitizeExperienceList(raw: unknown): PublicExperienceEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: PublicExperienceEntry[] = [];
  for (const item of raw.slice(0, 8)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const role = String(obj.role || '').trim().slice(0, 120);
    const company = String(obj.company || '').trim().slice(0, 120);
    const period = String(obj.period || '').trim().slice(0, 60) || 'Present';
    const summary = String(obj.summary || '').trim().slice(0, 400);
    if (!role || !company) continue;
    const id = sanitizeId(obj.id, `exp-${out.length + 1}`).slice(0, 64);
    out.push({ id, role, company, period, summary });
  }
  return out;
}

function sanitizeProjectsList(raw: unknown): PublicProjectEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: PublicProjectEntry[] = [];
  for (const item of raw.slice(0, 8)) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const title = String(obj.title || '').trim().slice(0, 140);
    const category = String(obj.category || '').trim().slice(0, 60) || 'Case Study';
    const summary = String(obj.summary || '').trim().slice(0, 600);
    if (!title || !summary) continue;
    const id = sanitizeId(obj.id, `proj-${out.length + 1}`).slice(0, 64);
    const year = String(obj.year || '').trim().slice(0, 20);
    const role = String(obj.role || '').trim().slice(0, 100);
    const outcome = String(obj.outcome || '').trim().slice(0, 180);
    const coverUrl = sanitizeSafeAssetUrl(obj.coverUrl, 500);
    const liveUrl = sanitizeSafeExternalUrl(obj.liveUrl, 400);
    out.push({ id, title, category, year, role, summary, outcome, coverUrl, liveUrl });
  }
  return out;
}

function sanitizeSocialLinks(raw: unknown): PublicSocialLinks {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    website: sanitizeSafeExternalUrl(obj.website, 300),
    linkedin: sanitizeSafeExternalUrl(obj.linkedin, 300),
    github: sanitizeSafeExternalUrl(obj.github, 300),
    twitter: sanitizeSafeExternalUrl(obj.twitter, 300),
    behance: sanitizeSafeExternalUrl(obj.behance, 300)
  };
}

function toPublicProfileRecord(uid: string, raw: Record<string, unknown>): PublicProfileData {
  const availability =
    typeof raw.availability === 'string' && VALID_AVAILABILITY.has(raw.availability)
      ? (raw.availability as PublicProfileData['availability'])
      : 'available';
  return {
    uid,
    displayName: String(raw.displayName || 'Freelancer').trim().slice(0, 100) || 'Freelancer',
    headline: typeof raw.headline === 'string' ? raw.headline.slice(0, 160) : '',
    photoURL: sanitizeSafeAssetUrl(raw.photoURL, 500),
    bio: typeof raw.bio === 'string' ? raw.bio.slice(0, 1200) : '',
    careerSummary: typeof raw.careerSummary === 'string' ? raw.careerSummary.slice(0, 1600) : '',
    yearsExperience:
      typeof raw.yearsExperience === 'number' && Number.isFinite(raw.yearsExperience)
        ? Math.min(80, Math.max(0, Math.round(raw.yearsExperience)))
        : 0,
    availability,
    publicLocation: typeof raw.publicLocation === 'string' ? raw.publicLocation.slice(0, 120) : '',
    languages: sanitizeStringArray(raw.languages, 6, 40),
    skills: sanitizeStringArray(raw.skills, 12, 40),
    hourlyRate:
      typeof raw.hourlyRate === 'number' && Number.isFinite(raw.hourlyRate)
        ? Math.min(10000, Math.max(0, Math.round(raw.hourlyRate)))
        : 0,
    projectRateMin:
      typeof raw.projectRateMin === 'number' && Number.isFinite(raw.projectRateMin)
        ? Math.min(500000, Math.max(0, Math.round(raw.projectRateMin)))
        : 0,
    education: sanitizeStringArray(raw.education, 6, 160),
    experience: sanitizeExperienceList(raw.experience),
    projects: sanitizeProjectsList(raw.projects),
    socialLinks: sanitizeSocialLinks(raw.socialLinks),
    visibility: 'public'
  };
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

  const publicProfilePath = `publicProfiles/${user.uid}`;
  const publicProfileRef = doc(db, 'publicProfiles', user.uid);
  let publicProfileExists = false;

  try {
    const publicProfileSnap = await getDoc(publicProfileRef);
    publicProfileExists = publicProfileSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, publicProfilePath);
  }

  if (!publicProfileExists) {
    try {
      await setDoc(publicProfileRef, {
        uid: user.uid,
        displayName: sanitizeDisplayName(user),
        headline: 'Independent Freelancer & Member',
        photoURL: sanitizeSafeAssetUrl(user.photoURL, 500),
        bio: '',
        careerSummary: '',
        yearsExperience: 0,
        availability: 'available',
        publicLocation: '',
        languages: ['English'],
        skills: [],
        hourlyRate: 0,
        projectRateMin: 0,
        education: [],
        experience: [],
        projects: [],
        socialLinks: {
          website: '',
          linkedin: '',
          github: '',
          twitter: '',
          behance: ''
        },
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, publicProfilePath);
    }
  }
}

async function getPublicProfile(uid: string): Promise<PublicProfileData | null> {
  const cleanUid = sanitizeId(uid);
  if (!cleanUid) return null;

  const publicPath = `publicProfiles/${cleanUid}`;
  try {
    const snap = await getDoc(doc(db, 'publicProfiles', cleanUid));
    if (!snap.exists()) return null;
    return toPublicProfileRecord(cleanUid, snap.data() as Record<string, unknown>);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, publicPath);
  }
}

async function getProfile(): Promise<UserProfileData | null> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return null;

  await ensureUserDocuments(user);

  const userPath = `users/${user.uid}`;
  const privatePath = `users/${user.uid}/private/info`;
  const publicPath = `publicProfiles/${user.uid}`;
  let pubData: Record<string, unknown> = {};
  let privData: Record<string, unknown> = {};
  let showcaseData: Record<string, unknown> = {};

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

  try {
    const showcaseSnap = await getDoc(doc(db, 'publicProfiles', user.uid));
    if (showcaseSnap.exists()) showcaseData = showcaseSnap.data() as Record<string, unknown>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, publicPath);
  }

  const parsedPublic = toPublicProfileRecord(user.uid, showcaseData);
  const fallbackSkills = Array.isArray(pubData.skills)
    ? pubData.skills.filter((s): s is string => typeof s === 'string').slice(0, 12)
    : [];

  return {
    uid: user.uid,
    displayName: typeof pubData.displayName === 'string' ? pubData.displayName : sanitizeDisplayName(user),
    headline: parsedPublic.headline || (typeof pubData.headline === 'string' ? pubData.headline : ''),
    photoURL: parsedPublic.photoURL || sanitizeSafeAssetUrl(user.photoURL, 500),
    bio: parsedPublic.bio || (typeof pubData.bio === 'string' ? pubData.bio : ''),
    careerSummary: parsedPublic.careerSummary,
    yearsExperience: parsedPublic.yearsExperience,
    availability: parsedPublic.availability,
    publicLocation: parsedPublic.publicLocation || (typeof privData.location === 'string' ? privData.location : ''),
    languages: parsedPublic.languages.length ? parsedPublic.languages : ['English'],
    skills: parsedPublic.skills.length ? parsedPublic.skills : fallbackSkills,
    hourlyRate:
      parsedPublic.hourlyRate ||
      (typeof pubData.hourlyRate === 'number' && Number.isFinite(pubData.hourlyRate) ? pubData.hourlyRate : 0),
    projectRateMin: parsedPublic.projectRateMin,
    education: parsedPublic.education,
    experience: parsedPublic.experience,
    projects: parsedPublic.projects,
    socialLinks: parsedPublic.socialLinks,
    role: 'member',
    email: typeof privData.email === 'string' ? privData.email : (user.email || ''),
    location: typeof privData.location === 'string' ? privData.location : '',
    website: typeof privData.website === 'string' ? privData.website : ''
  };
}

async function saveProfile(updates: {
  displayName?: string;
  headline?: string;
  photoURL?: string;
  bio?: string;
  careerSummary?: string;
  yearsExperience?: number | string;
  availability?: string;
  publicLocation?: string;
  languages?: string[] | string;
  skills?: string[] | string;
  hourlyRate?: number | string;
  projectRateMin?: number | string;
  education?: string[] | string;
  experience?: PublicExperienceEntry[];
  projects?: PublicProjectEntry[];
  socialLinks?: Partial<PublicSocialLinks>;
  location?: string;
  website?: string;
}): Promise<UserProfileData> {
  const user = requireVerifiedCurrentUser();
  await ensureUserDocuments(user);

  const displayName = sanitizeDisplayName(user, updates.displayName);
  const headline = String(updates.headline || '').trim().slice(0, 160);
  const photoURL = sanitizeSafeAssetUrl(updates.photoURL ?? user.photoURL, 500);
  const bioFull = String(updates.bio || '').trim().slice(0, 1200);
  const bioCompact = bioFull.slice(0, 600);
  const careerSummary = String(updates.careerSummary || '').trim().slice(0, 1600);
  const parsedYears = Number(updates.yearsExperience);
  const yearsExperience = Number.isFinite(parsedYears) ? Math.min(80, Math.max(0, Math.round(parsedYears))) : 0;
  const availability: PublicProfileData['availability'] =
    typeof updates.availability === 'string' && VALID_AVAILABILITY.has(updates.availability)
      ? (updates.availability as PublicProfileData['availability'])
      : 'available';

  const location = String(updates.location ?? updates.publicLocation ?? '').trim().slice(0, 120);
  const publicLocation = String(updates.publicLocation ?? updates.location ?? '').trim().slice(0, 120);
  const website = String(updates.website ?? updates.socialLinks?.website ?? '').trim().slice(0, 250);
  const languages = sanitizeStringArray(updates.languages, 6, 40);
  const skills = sanitizeStringArray(updates.skills, 12, 40);

  const parsedRate = Number(updates.hourlyRate);
  const hourlyRate = Number.isFinite(parsedRate) ? Math.min(10000, Math.max(0, Math.round(parsedRate))) : 0;
  const parsedProjectRate = Number(updates.projectRateMin);
  const projectRateMin = Number.isFinite(parsedProjectRate)
    ? Math.min(500000, Math.max(0, Math.round(parsedProjectRate)))
    : 0;

  const education = sanitizeStringArray(updates.education, 6, 160);
  const experience = sanitizeExperienceList(updates.experience);
  const projects = sanitizeProjectsList(updates.projects);
  const socialLinks = sanitizeSocialLinks({
    ...(updates.socialLinks || {}),
    website: updates.socialLinks?.website || website
  });
  const safeEmail = (user.email || `${user.uid}@users.freelancerscolony.local`).slice(0, 200);

  const userPath = `users/${user.uid}`;
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      displayName,
      headline,
      bio: bioCompact,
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

  const publicProfilePath = `publicProfiles/${user.uid}`;
  const publicProfileRef = doc(db, 'publicProfiles', user.uid);
  let publicExists = false;
  try {
    const snap = await getDoc(publicProfileRef);
    publicExists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, publicProfilePath);
  }

  const publicPayload = {
    displayName,
    headline,
    photoURL,
    bio: bioFull,
    careerSummary,
    yearsExperience,
    availability,
    publicLocation,
    languages,
    skills,
    hourlyRate,
    projectRateMin,
    education,
    experience,
    projects,
    socialLinks,
    updatedAt: serverTimestamp()
  };

  if (publicExists) {
    try {
      await updateDoc(publicProfileRef, publicPayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, publicProfilePath);
    }
  } else {
    try {
      await setDoc(publicProfileRef, {
        uid: user.uid,
        ...publicPayload,
        visibility: 'public',
        createdAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, publicProfilePath);
    }
  }

  const authProfileUpdates: { displayName?: string; photoURL?: string } = {};
  if (displayName && displayName !== user.displayName) {
    authProfileUpdates.displayName = displayName;
  }
  if (photoURL && photoURL !== user.photoURL && (photoURL.startsWith('https://') || photoURL.startsWith('http://'))) {
    authProfileUpdates.photoURL = photoURL;
  }
  if (Object.keys(authProfileUpdates).length > 0) {
    try {
      await updateProfile(user, authProfileUpdates);
    } catch {
      // Non-critical Auth profile sync
    }
  }

  return {
    uid: user.uid,
    displayName,
    headline,
    photoURL,
    bio: bioFull,
    careerSummary,
    yearsExperience,
    availability,
    publicLocation,
    languages,
    skills,
    hourlyRate,
    projectRateMin,
    education,
    experience,
    projects,
    socialLinks,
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

const VALID_CATEGORIES = new Set(['discussion', 'showcase', 'opportunity', 'resource', 'audio', 'question']);
const VALID_ATTACHMENT_KINDS = new Set(['image', 'audio', 'video', 'document']);

export interface CommunityAttachment {
  id: string;
  name: string;
  url: string;
  mimeType: string;
  kind: 'image' | 'audio' | 'video' | 'document';
  size: number;
}

export interface CommunityPostRecord {
  id: string;
  authorUid: string;
  authorName: string;
  authorHeadline: string;
  visibility: 'public';
  category: 'discussion' | 'showcase' | 'opportunity' | 'resource' | 'audio' | 'question';
  title: string;
  body: string;
  attachments: CommunityAttachment[];
  tags: string[];
  likedBy: string[];
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  createdAt: number;
  updatedAt: number;
}

export interface CommunityCommentRecord {
  id: string;
  postId: string;
  authorUid: string;
  authorName: string;
  visibility: 'public';
  text: string;
  createdAt: number;
  updatedAt: number;
}

function sanitizeAttachments(rawAttachments: unknown): CommunityAttachment[] {
  if (!Array.isArray(rawAttachments)) return [];
  const out: CommunityAttachment[] = [];
  for (const raw of rawAttachments.slice(0, 8)) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    const id = sanitizeId(item.id, `att-${out.length + 1}`);
    const name = String(item.name || '').trim().slice(0, 200);
    const url = String(item.url || '').trim().slice(0, 600);
    const mimeType = String(item.mimeType || 'application/octet-stream').trim().slice(0, 120);
    const kind = typeof item.kind === 'string' && VALID_ATTACHMENT_KINDS.has(item.kind)
      ? (item.kind as CommunityAttachment['kind'])
      : 'document';
    const size = Math.min(15728640, Math.max(0, Math.round(Number(item.size) || 0)));
    if (!id || !name || !url) continue;
    // Allow only safe relative /uploads paths or http(s) URLs (no data: or javascript: stored in Firestore)
    if (!(url.startsWith('/uploads/') || url.startsWith('https://') || url.startsWith('http://'))) continue;
    out.push({ id, name, url, mimeType, kind, size });
  }
  return out;
}

function sanitizeTags(rawTags: unknown): string[] {
  if (!Array.isArray(rawTags)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of rawTags) {
    const clean = String(t || '').replace(/^#/, '').trim().slice(0, 40);
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      out.push(clean);
      if (out.length >= 8) break;
    }
  }
  return out;
}

function toCommunityPostRecord(id: string, data: Record<string, unknown>): CommunityPostRecord {
  const createdAtTs = data.createdAt as { toMillis?: () => number } | undefined;
  const updatedAtTs = data.updatedAt as { toMillis?: () => number } | undefined;
  const likedBy = Array.isArray(data.likedBy)
    ? data.likedBy.filter((u): u is string => typeof u === 'string' && VALID_ID_REGEX.test(u)).slice(0, 500)
    : [];
  const category = typeof data.category === 'string' && VALID_CATEGORIES.has(data.category)
    ? (data.category as CommunityPostRecord['category'])
    : 'discussion';
  return {
    id,
    authorUid: String(data.authorUid || ''),
    authorName: String(data.authorName || 'Member').slice(0, 100),
    authorHeadline: typeof data.authorHeadline === 'string' ? data.authorHeadline.slice(0, 160) : '',
    visibility: 'public',
    category,
    title: String(data.title || '').slice(0, 180),
    body: String(data.body || '').slice(0, 5000),
    attachments: sanitizeAttachments(data.attachments),
    tags: sanitizeTags(data.tags),
    likedBy,
    likesCount: typeof data.likesCount === 'number' ? Math.max(0, Math.round(data.likesCount)) : likedBy.length,
    commentsCount: typeof data.commentsCount === 'number' ? Math.max(0, Math.round(data.commentsCount)) : 0,
    sharesCount: typeof data.sharesCount === 'number' ? Math.max(0, Math.round(data.sharesCount)) : 0,
    createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
    updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
  };
}

async function listCommunityPosts(): Promise<CommunityPostRecord[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];

  const pathStr = 'communityPosts';
  try {
    const q = query(collection(db, 'communityPosts'), where('visibility', '==', 'public'));
    const snap = await getDocs(q);
    const posts: CommunityPostRecord[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      posts.push(toCommunityPostRecord(sanitizeId(data.postId || docSnap.id), data));
    });
    posts.sort((a, b) => b.createdAt - a.createdAt);
    return posts;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, pathStr);
  }
}

async function createCommunityPost(payload: {
  postId: string;
  title: string;
  body: string;
  category: string;
  authorHeadline?: string;
  attachments?: CommunityAttachment[];
  tags?: string[];
}): Promise<CommunityPostRecord> {
  const user = requireVerifiedCurrentUser();
  await ensureUserDocuments(user);

  const postId = sanitizeId(payload.postId, `post-${Date.now()}`);
  const title = String(payload.title || '').trim().slice(0, 180);
  const body = String(payload.body || '').trim().slice(0, 5000);
  if (!title || !body) {
    throw new Error('Post title and content are required.');
  }
  const category = VALID_CATEGORIES.has(payload.category)
    ? (payload.category as CommunityPostRecord['category'])
    : 'discussion';
  const authorName = sanitizeDisplayName(user);
  const authorHeadline = String(payload.authorHeadline || 'Community Member').trim().slice(0, 160);
  const attachments = sanitizeAttachments(payload.attachments);
  const tags = sanitizeTags(payload.tags);

  const postPath = `communityPosts/${postId}`;
  try {
    await setDoc(doc(db, 'communityPosts', postId), {
      postId,
      authorUid: user.uid,
      authorName,
      authorHeadline,
      visibility: 'public',
      category,
      title,
      body,
      attachments,
      tags,
      likedBy: [],
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, postPath);
  }

  return {
    id: postId,
    authorUid: user.uid,
    authorName,
    authorHeadline,
    visibility: 'public',
    category,
    title,
    body,
    attachments,
    tags,
    likedBy: [],
    likesCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

async function updateCommunityPost(postId: string, updates: {
  title: string;
  body: string;
  category: string;
  attachments?: CommunityAttachment[];
  tags?: string[];
}): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanId = sanitizeId(postId);
  if (!cleanId) throw new Error('Invalid post ID.');
  const title = String(updates.title || '').trim().slice(0, 180);
  const body = String(updates.body || '').trim().slice(0, 5000);
  if (!title || !body) throw new Error('Post title and content are required.');
  const category = VALID_CATEGORIES.has(updates.category) ? updates.category : 'discussion';
  const attachments = sanitizeAttachments(updates.attachments);
  const tags = sanitizeTags(updates.tags);

  const postPath = `communityPosts/${cleanId}`;
  try {
    await updateDoc(doc(db, 'communityPosts', cleanId), {
      title,
      body,
      category,
      attachments,
      tags,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, postPath);
  }
}

async function deleteCommunityPost(postId: string): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanId = sanitizeId(postId);
  if (!cleanId) return;
  const postPath = `communityPosts/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'communityPosts', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, postPath);
  }
}

async function toggleLikeCommunityPost(postId: string): Promise<{ likedBy: string[]; likesCount: number }> {
  const user = requireVerifiedCurrentUser();
  const cleanId = sanitizeId(postId);
  if (!cleanId) throw new Error('Invalid post ID.');

  const postPath = `communityPosts/${cleanId}`;
  const postRef = doc(db, 'communityPosts', cleanId);
  let snap;
  try {
    snap = await getDoc(postRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, postPath);
  }

  if (!snap || !snap.exists()) {
    throw new Error('Post does not exist on cloud.');
  }

  const data = snap.data() as Record<string, unknown>;
  const currentLikes = Array.isArray(data.likedBy)
    ? data.likedBy.filter((u): u is string => typeof u === 'string' && VALID_ID_REGEX.test(u))
    : [];
  const existsIdx = currentLikes.indexOf(user.uid);
  const nextLikes = existsIdx >= 0
    ? currentLikes.filter((u) => u !== user.uid)
    : [...currentLikes, user.uid].slice(0, 500);

  try {
    await updateDoc(postRef, {
      likedBy: nextLikes,
      likesCount: nextLikes.length,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, postPath);
  }

  return { likedBy: nextLikes, likesCount: nextLikes.length };
}

async function incrementShareCommunityPost(postId: string): Promise<number> {
  requireVerifiedCurrentUser();
  const cleanId = sanitizeId(postId);
  if (!cleanId) return 0;

  const postPath = `communityPosts/${cleanId}`;
  const postRef = doc(db, 'communityPosts', cleanId);
  let snap;
  try {
    snap = await getDoc(postRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, postPath);
  }
  if (!snap || !snap.exists()) return 0;

  const data = snap.data() as Record<string, unknown>;
  const currentShares = typeof data.sharesCount === 'number' ? Math.max(0, Math.round(data.sharesCount)) : 0;
  const nextShares = Math.min(100000, currentShares + 1);
  try {
    await updateDoc(postRef, {
      sharesCount: nextShares,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, postPath);
  }
  return nextShares;
}

async function listCommunityComments(postId: string): Promise<CommunityCommentRecord[]> {
  const user = auth.currentUser;
  const cleanPostId = sanitizeId(postId);
  if (!user || !user.emailVerified || !cleanPostId) return [];

  const pathStr = `communityPosts/${cleanPostId}/comments`;
  try {
    const q = query(
      collection(db, 'communityPosts', cleanPostId, 'comments'),
      where('visibility', '==', 'public')
    );
    const snap = await getDocs(q);
    const out: CommunityCommentRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      const createdAtTs = d.createdAt as { toMillis?: () => number } | undefined;
      const updatedAtTs = d.updatedAt as { toMillis?: () => number } | undefined;
      out.push({
        id: sanitizeId(d.commentId || docSnap.id),
        postId: cleanPostId,
        authorUid: String(d.authorUid || ''),
        authorName: String(d.authorName || 'Member').slice(0, 100),
        visibility: 'public',
        text: String(d.text || '').slice(0, 1500),
        createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
        updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
      });
    });
    out.sort((a, b) => a.createdAt - b.createdAt);
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, pathStr);
  }
}

async function addCommunityComment(postId: string, commentId: string, text: string): Promise<CommunityCommentRecord> {
  const user = requireVerifiedCurrentUser();
  const cleanPostId = sanitizeId(postId);
  const cleanCommentId = sanitizeId(commentId, `c-${Date.now()}`);
  const cleanText = String(text || '').trim().slice(0, 1500);
  if (!cleanPostId || !cleanText) {
    throw new Error('Comment text cannot be empty.');
  }

  const authorName = sanitizeDisplayName(user);
  const commentPath = `communityPosts/${cleanPostId}/comments/${cleanCommentId}`;
  try {
    await setDoc(doc(db, 'communityPosts', cleanPostId, 'comments', cleanCommentId), {
      commentId: cleanCommentId,
      postId: cleanPostId,
      authorUid: user.uid,
      authorName,
      visibility: 'public',
      text: cleanText,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, commentPath);
  }

  // Update parent comments count
  const postPath = `communityPosts/${cleanPostId}`;
  try {
    const postRef = doc(db, 'communityPosts', cleanPostId);
    const postSnap = await getDoc(postRef);
    if (postSnap.exists()) {
      const prevCount = Number((postSnap.data() as Record<string, unknown>).commentsCount || 0);
      await updateDoc(postRef, {
        commentsCount: Math.min(5000, Math.max(0, Math.round(prevCount) + 1)),
        updatedAt: serverTimestamp()
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, postPath);
  }

  return {
    id: cleanCommentId,
    postId: cleanPostId,
    authorUid: user.uid,
    authorName,
    visibility: 'public',
    text: cleanText,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

async function deleteCommunityComment(postId: string, commentId: string): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanPostId = sanitizeId(postId);
  const cleanCommentId = sanitizeId(commentId);
  if (!cleanPostId || !cleanCommentId) return;

  const commentPath = `communityPosts/${cleanPostId}/comments/${cleanCommentId}`;
  try {
    await deleteDoc(doc(db, 'communityPosts', cleanPostId, 'comments', cleanCommentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, commentPath);
  }
}

const FC_FIREBASE = {
  isReady: () => authReady,
  getCurrentUser: () => toUserSummary(auth.currentUser),
  getIdToken: async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  },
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
  getPublicProfile,
  saveProfile,
  loadCloudCart,
  syncCartToCloud,
  loadCloudChatSessions,
  syncChatSessionToCloud,
  deleteCloudChatSession,
  listCommunityPosts,
  createCommunityPost,
  updateCommunityPost,
  deleteCommunityPost,
  toggleLikeCommunityPost,
  incrementShareCommunityPost,
  listCommunityComments,
  addCommunityComment,
  deleteCommunityComment
};

declare global {
  interface Window {
    FC_FIREBASE?: typeof FC_FIREBASE;
  }
}

window.FC_FIREBASE = FC_FIREBASE;
export default FC_FIREBASE;
