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
  where,
  limit,
  onSnapshot,
  type Unsubscribe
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

export type AccountType = 'freelancer' | 'client' | 'hybrid';

export interface PublicProfileData {
  uid: string;
  displayName: string;
  accountType: AccountType;
  headline: string;
  photoURL: string;
  bio: string;
  careerSummary: string;
  yearsExperience: number;
  availability: 'available' | 'limited' | 'booked';
  capacityHoursPerWeek: number;
  capacityNote: string;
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
  accountType: AccountType;
  headline: string;
  photoURL: string;
  bio: string;
  careerSummary: string;
  yearsExperience: number;
  availability: 'available' | 'limited' | 'booked';
  capacityHoursPerWeek: number;
  capacityNote: string;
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
const VALID_ACCOUNT_TYPES = new Set(['freelancer', 'client', 'hybrid']);
const PENDING_ACCOUNT_TYPE_KEY = 'fc_pending_account_type';

function sanitizeAccountType(raw: unknown): AccountType {
  if (typeof raw === 'string' && VALID_ACCOUNT_TYPES.has(raw)) {
    return raw as AccountType;
  }
  return 'freelancer';
}

function getPendingAccountType(): AccountType {
  try {
    const val = window.localStorage.getItem(PENDING_ACCOUNT_TYPE_KEY);
    return sanitizeAccountType(val);
  } catch {
    return 'freelancer';
  }
}

function setPendingAccountType(accountType: string): void {
  try {
    window.localStorage.setItem(PENDING_ACCOUNT_TYPE_KEY, sanitizeAccountType(accountType));
  } catch {
    // ignore storage errors
  }
}

function clearPendingAccountType(): void {
  try {
    window.localStorage.removeItem(PENDING_ACCOUNT_TYPE_KEY);
  } catch {
    // ignore storage errors
  }
}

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
  const accountType = sanitizeAccountType(raw.accountType);
  return {
    uid,
    displayName: String(raw.displayName || 'Freelancer').trim().slice(0, 100) || 'Freelancer',
    accountType,
    headline: typeof raw.headline === 'string' ? raw.headline.slice(0, 160) : '',
    photoURL: sanitizeSafeAssetUrl(raw.photoURL, 500),
    bio: typeof raw.bio === 'string' ? raw.bio.slice(0, 1200) : '',
    careerSummary: typeof raw.careerSummary === 'string' ? raw.careerSummary.slice(0, 1600) : '',
    yearsExperience:
      typeof raw.yearsExperience === 'number' && Number.isFinite(raw.yearsExperience)
        ? Math.min(80, Math.max(0, Math.round(raw.yearsExperience)))
        : 0,
    availability,
    capacityHoursPerWeek:
      typeof raw.capacityHoursPerWeek === 'number' && Number.isFinite(raw.capacityHoursPerWeek)
        ? Math.min(168, Math.max(0, Math.round(raw.capacityHoursPerWeek)))
        : 25,
    capacityNote: typeof raw.capacityNote === 'string' ? raw.capacityNote.slice(0, 160) : '',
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

  const pendingAccountType = getPendingAccountType();

  if (!userExists) {
    try {
      await setDoc(userRef, {
        uid: user.uid,
        displayName: sanitizeDisplayName(user),
        accountType: pendingAccountType,
        headline:
          pendingAccountType === 'client'
            ? 'Client & Project Sponsor'
            : pendingAccountType === 'hybrid'
              ? 'Freelancer & Client Member'
              : 'Independent Freelancer & Member',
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
        accountType: pendingAccountType,
        headline:
          pendingAccountType === 'client'
            ? 'Client & Project Sponsor'
            : pendingAccountType === 'hybrid'
              ? 'Freelancer & Client Member'
              : 'Independent Freelancer & Member',
        photoURL: sanitizeSafeAssetUrl(user.photoURL, 500),
        bio: '',
        careerSummary: '',
        yearsExperience: 0,
        availability: 'available',
        capacityHoursPerWeek: pendingAccountType === 'client' ? 0 : 25,
        capacityNote: pendingAccountType === 'client' ? 'Open to reviewing freelancer proposals' : 'Available for scoped client sprints',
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
      clearPendingAccountType();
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

async function listPublicProfiles(limitCount = 80): Promise<PublicProfileData[]> {
  const publicPath = 'publicProfiles';
  try {
    const q = query(
      collection(db, 'publicProfiles'),
      where('visibility', '==', 'public'),
      limit(Math.min(100, Math.max(1, limitCount)))
    );
    const snap = await getDocs(q);
    const profiles: PublicProfileData[] = [];
    snap.forEach((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      profiles.push(toPublicProfileRecord(sanitizeId(data.uid || docSnap.id), data));
    });
    return profiles;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, publicPath);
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
  const accountType = sanitizeAccountType(showcaseData.accountType || pubData.accountType);

  return {
    uid: user.uid,
    displayName: typeof pubData.displayName === 'string' ? pubData.displayName : sanitizeDisplayName(user),
    accountType,
    headline: parsedPublic.headline || (typeof pubData.headline === 'string' ? pubData.headline : ''),
    photoURL: parsedPublic.photoURL || sanitizeSafeAssetUrl(user.photoURL, 500),
    bio: parsedPublic.bio || (typeof pubData.bio === 'string' ? pubData.bio : ''),
    careerSummary: parsedPublic.careerSummary,
    yearsExperience: parsedPublic.yearsExperience,
    availability: parsedPublic.availability,
    capacityHoursPerWeek: parsedPublic.capacityHoursPerWeek,
    capacityNote: parsedPublic.capacityNote,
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
  accountType?: string;
  headline?: string;
  photoURL?: string;
  bio?: string;
  careerSummary?: string;
  yearsExperience?: number | string;
  availability?: string;
  capacityHoursPerWeek?: number | string;
  capacityNote?: string;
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
  const accountType = sanitizeAccountType(updates.accountType);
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
  const parsedCapacity = Number(updates.capacityHoursPerWeek);
  const capacityHoursPerWeek = Number.isFinite(parsedCapacity)
    ? Math.min(168, Math.max(0, Math.round(parsedCapacity)))
    : 25;
  const capacityNote = String(updates.capacityNote || '').trim().slice(0, 160);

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
      accountType,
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
    accountType,
    headline,
    photoURL,
    bio: bioFull,
    careerSummary,
    yearsExperience,
    availability,
    capacityHoursPerWeek,
    capacityNote,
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
    accountType,
    headline,
    photoURL,
    bio: bioFull,
    careerSummary,
    yearsExperience,
    availability,
    capacityHoursPerWeek,
    capacityNote,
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

// =====================================================================
// Freelancer Star Ratings & Trust Reviews
// =====================================================================

export interface ProfileReviewRecord {
  id: string;
  targetUid: string;
  authorUid: string;
  authorName: string;
  authorRole: 'client' | 'freelancer' | 'hybrid' | 'member';
  projectTitle: string;
  rating: number;
  comment: string;
  visibility: 'public';
  createdAt: number;
  updatedAt: number;
}

const VALID_REVIEW_AUTHOR_ROLES = new Set(['client', 'freelancer', 'hybrid', 'member']);

function toProfileReviewRecord(id: string, targetUid: string, d: Record<string, unknown>): ProfileReviewRecord {
  const createdAtTs = d.createdAt as { toMillis?: () => number } | undefined;
  const updatedAtTs = d.updatedAt as { toMillis?: () => number } | undefined;
  const authorRole =
    typeof d.authorRole === 'string' && VALID_REVIEW_AUTHOR_ROLES.has(d.authorRole)
      ? (d.authorRole as ProfileReviewRecord['authorRole'])
      : 'client';
  const rawRating = Number(d.rating);
  const rating = Number.isFinite(rawRating) ? Math.min(5, Math.max(1, Math.round(rawRating))) : 5;
  return {
    id,
    targetUid,
    authorUid: String(d.authorUid || ''),
    authorName: String(d.authorName || 'Member').slice(0, 100),
    authorRole,
    projectTitle: typeof d.projectTitle === 'string' ? d.projectTitle.slice(0, 120) : '',
    rating,
    comment: String(d.comment || '').slice(0, 1200),
    visibility: 'public',
    createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
    updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
  };
}

async function listProfileReviews(targetUid: string): Promise<ProfileReviewRecord[]> {
  const cleanTargetUid = sanitizeId(targetUid);
  if (!cleanTargetUid) return [];

  const pathStr = `publicProfiles/${cleanTargetUid}/reviews`;
  try {
    const q = query(
      collection(db, 'publicProfiles', cleanTargetUid, 'reviews'),
      where('visibility', '==', 'public')
    );
    const snap = await getDocs(q);
    const out: ProfileReviewRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      out.push(toProfileReviewRecord(sanitizeId(d.reviewId || docSnap.id), cleanTargetUid, d));
    });
    out.sort((a, b) => b.createdAt - a.createdAt);
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, pathStr);
  }
}

function subscribeProfileReviews(
  targetUid: string,
  onChange: (reviews: ProfileReviewRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const cleanTargetUid = sanitizeId(targetUid);
  if (!cleanTargetUid) {
    onChange([]);
    return () => {};
  }
  const pathStr = `publicProfiles/${cleanTargetUid}/reviews`;
  const q = query(
    collection(db, 'publicProfiles', cleanTargetUid, 'reviews'),
    where('visibility', '==', 'public')
  );
  return onSnapshot(
    q,
    (snap) => {
      const out: ProfileReviewRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        out.push(toProfileReviewRecord(sanitizeId(d.reviewId || docSnap.id), cleanTargetUid, d));
      });
      out.sort((a, b) => b.createdAt - a.createdAt);
      onChange(out);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, pathStr);
      } catch {
        // already logged
      }
    }
  );
}

async function saveProfileReview(payload: {
  targetUid: string;
  projectTitle?: string;
  rating: number;
  comment: string;
  authorRole?: string;
}): Promise<ProfileReviewRecord> {
  const user = requireVerifiedCurrentUser();
  await ensureUserDocuments(user);

  const cleanTargetUid = sanitizeId(payload.targetUid);
  if (!cleanTargetUid) throw new Error('Invalid member profile ID.');
  if (cleanTargetUid === user.uid) {
    throw new Error('You cannot rate or review your own profile.');
  }

  // Check if target exists in Firestore publicProfiles (starter demo IDs do not)
  const parentPath = `publicProfiles/${cleanTargetUid}`;
  let parentExists = false;
  try {
    const parentSnap = await getDoc(doc(db, 'publicProfiles', cleanTargetUid));
    parentExists = parentSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, parentPath);
  }

  if (!parentExists) {
    throw new Error('STARTER_PROFILE_LOCAL_FALLBACK');
  }

  const reviewId = sanitizeId(`review_${user.uid}`);
  const comment = String(payload.comment || '').trim().slice(0, 1200);
  if (!comment) throw new Error('Please write a brief review comment.');
  const rating = Math.min(5, Math.max(1, Math.round(Number(payload.rating) || 5)));
  const projectTitle = String(payload.projectTitle || '').trim().slice(0, 120);
  const authorRole =
    typeof payload.authorRole === 'string' && VALID_REVIEW_AUTHOR_ROLES.has(payload.authorRole)
      ? (payload.authorRole as ProfileReviewRecord['authorRole'])
      : 'client';
  const authorName = sanitizeDisplayName(user);

  const reviewPath = `publicProfiles/${cleanTargetUid}/reviews/${reviewId}`;
  const reviewRef = doc(db, 'publicProfiles', cleanTargetUid, 'reviews', reviewId);
  let exists = false;
  try {
    const snap = await getDoc(reviewRef);
    exists = snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, reviewPath);
  }

  if (exists) {
    try {
      await updateDoc(reviewRef, {
        authorName,
        authorRole,
        projectTitle,
        rating,
        comment,
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, reviewPath);
    }
  } else {
    try {
      await setDoc(reviewRef, {
        reviewId,
        targetUid: cleanTargetUid,
        authorUid: user.uid,
        authorName,
        authorRole,
        projectTitle,
        rating,
        comment,
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, reviewPath);
    }
  }

  return {
    id: reviewId,
    targetUid: cleanTargetUid,
    authorUid: user.uid,
    authorName,
    authorRole,
    projectTitle,
    rating,
    comment,
    visibility: 'public',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

async function deleteProfileReview(targetUid: string, reviewId: string): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanTargetUid = sanitizeId(targetUid);
  const cleanReviewId = sanitizeId(reviewId);
  if (!cleanTargetUid || !cleanReviewId) return;

  const reviewPath = `publicProfiles/${cleanTargetUid}/reviews/${cleanReviewId}`;
  try {
    await deleteDoc(doc(db, 'publicProfiles', cleanTargetUid, 'reviews', cleanReviewId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, reviewPath);
  }
}

// =====================================================================
// Dual Client & Freelancer Jobs / Capacity Marketplace
// =====================================================================

const VALID_LISTING_TYPES = new Set(['client_job', 'freelancer_capacity']);
const VALID_JOB_CATEGORIES = new Set([
  'development',
  'design',
  'content',
  'marketing',
  'strategy',
  'video-audio',
  'other'
]);
const VALID_BUDGET_TYPES = new Set(['fixed', 'hourly', 'retainer']);
const VALID_JOB_STATUS = new Set(['open', 'in_review', 'closed']);
const VALID_PROPOSAL_STATUS = new Set(['pending', 'accepted', 'declined']);

export interface MarketplaceJobRecord {
  id: string;
  listingType: 'client_job' | 'freelancer_capacity';
  ownerUid: string;
  ownerName: string;
  ownerPhotoUrl: string;
  ownerAccountType: AccountType;
  title: string;
  category: 'development' | 'design' | 'content' | 'marketing' | 'strategy' | 'video-audio' | 'other';
  description: string;
  budgetType: 'fixed' | 'hourly' | 'retainer';
  budgetMin: number;
  budgetMax: number;
  weeklyHours: number;
  timeline: string;
  skillsRequired: string[];
  location: string;
  status: 'open' | 'in_review' | 'closed';
  applicantsCount: number;
  visibility: 'public';
  createdAt: number;
  updatedAt: number;
}

export interface JobProposalRecord {
  id: string;
  listingId: string;
  listingOwnerUid: string;
  applicantUid: string;
  applicantName: string;
  applicantAccountType: AccountType;
  coverLetter: string;
  proposedRate: number;
  availabilityNote: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: number;
  updatedAt: number;
}

function toMarketplaceJobRecord(id: string, d: Record<string, unknown>): MarketplaceJobRecord {
  const createdAtTs = d.createdAt as { toMillis?: () => number } | undefined;
  const updatedAtTs = d.updatedAt as { toMillis?: () => number } | undefined;
  const listingType =
    typeof d.listingType === 'string' && VALID_LISTING_TYPES.has(d.listingType)
      ? (d.listingType as MarketplaceJobRecord['listingType'])
      : 'client_job';
  const category =
    typeof d.category === 'string' && VALID_JOB_CATEGORIES.has(d.category)
      ? (d.category as MarketplaceJobRecord['category'])
      : 'other';
  const budgetType =
    typeof d.budgetType === 'string' && VALID_BUDGET_TYPES.has(d.budgetType)
      ? (d.budgetType as MarketplaceJobRecord['budgetType'])
      : 'hourly';
  const status =
    typeof d.status === 'string' && VALID_JOB_STATUS.has(d.status)
      ? (d.status as MarketplaceJobRecord['status'])
      : 'open';
  const budgetMin = Math.min(1000000, Math.max(0, Number(d.budgetMin) || 0));
  const budgetMax = Math.min(1000000, Math.max(budgetMin, Number(d.budgetMax) || budgetMin));

  return {
    id,
    listingType,
    ownerUid: String(d.ownerUid || ''),
    ownerName: String(d.ownerName || 'Member').slice(0, 100),
    ownerPhotoUrl: sanitizeSafeAssetUrl(d.ownerPhotoUrl, 500),
    ownerAccountType: sanitizeAccountType(d.ownerAccountType),
    title: String(d.title || '').slice(0, 160),
    category,
    description: String(d.description || '').slice(0, 3000),
    budgetType,
    budgetMin,
    budgetMax,
    weeklyHours: Math.min(168, Math.max(0, Math.round(Number(d.weeklyHours) || 0))),
    timeline: typeof d.timeline === 'string' ? d.timeline.slice(0, 80) : '',
    skillsRequired: sanitizeStringArray(d.skillsRequired, 10, 40),
    location: typeof d.location === 'string' ? d.location.slice(0, 120) : '',
    status,
    applicantsCount: Math.min(5000, Math.max(0, Math.round(Number(d.applicantsCount) || 0))),
    visibility: 'public',
    createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
    updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
  };
}

function toJobProposalRecord(id: string, listingId: string, d: Record<string, unknown>): JobProposalRecord {
  const createdAtTs = d.createdAt as { toMillis?: () => number } | undefined;
  const updatedAtTs = d.updatedAt as { toMillis?: () => number } | undefined;
  const status =
    typeof d.status === 'string' && VALID_PROPOSAL_STATUS.has(d.status)
      ? (d.status as JobProposalRecord['status'])
      : 'pending';
  return {
    id,
    listingId,
    listingOwnerUid: String(d.listingOwnerUid || ''),
    applicantUid: String(d.applicantUid || ''),
    applicantName: String(d.applicantName || 'Member').slice(0, 100),
    applicantAccountType: sanitizeAccountType(d.applicantAccountType),
    coverLetter: String(d.coverLetter || '').slice(0, 2000),
    proposedRate: Math.min(1000000, Math.max(0, Number(d.proposedRate) || 0)),
    availabilityNote: typeof d.availabilityNote === 'string' ? d.availabilityNote.slice(0, 200) : '',
    status,
    createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
    updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
  };
}

async function listMarketplaceJobs(limitCount = 100): Promise<MarketplaceJobRecord[]> {
  const pathStr = 'marketplaceJobs';
  try {
    const q = query(
      collection(db, 'marketplaceJobs'),
      where('visibility', '==', 'public'),
      limit(Math.min(100, Math.max(1, limitCount)))
    );
    const snap = await getDocs(q);
    const out: MarketplaceJobRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      out.push(toMarketplaceJobRecord(sanitizeId(d.listingId || docSnap.id), d));
    });
    out.sort((a, b) => b.createdAt - a.createdAt);
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, pathStr);
  }
}

function subscribeMarketplaceJobs(
  onChange: (listings: MarketplaceJobRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const pathStr = 'marketplaceJobs';
  const q = query(collection(db, 'marketplaceJobs'), where('visibility', '==', 'public'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const out: MarketplaceJobRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        out.push(toMarketplaceJobRecord(sanitizeId(d.listingId || docSnap.id), d));
      });
      out.sort((a, b) => b.createdAt - a.createdAt);
      onChange(out);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, pathStr);
      } catch {
        // logged
      }
    }
  );
}

async function createMarketplaceJob(payload: {
  listingType: 'client_job' | 'freelancer_capacity';
  title: string;
  category: string;
  description: string;
  budgetType: string;
  budgetMin: number;
  budgetMax: number;
  weeklyHours: number;
  timeline?: string;
  skillsRequired?: string[] | string;
  location?: string;
  ownerAccountType?: AccountType;
}): Promise<MarketplaceJobRecord> {
  const user = requireVerifiedCurrentUser();
  await ensureUserDocuments(user);

  const profile = await getPublicProfile(user.uid);
  const listingId = sanitizeId(`job-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const listingType = VALID_LISTING_TYPES.has(payload.listingType)
    ? (payload.listingType as MarketplaceJobRecord['listingType'])
    : 'client_job';
  const title = String(payload.title || '').trim().slice(0, 160);
  const description = String(payload.description || '').trim().slice(0, 3000);
  if (title.length < 3 || description.length < 10) {
    throw new Error('Title (min 3 chars) and description (min 10 chars) are required.');
  }

  const category = VALID_JOB_CATEGORIES.has(payload.category)
    ? (payload.category as MarketplaceJobRecord['category'])
    : 'other';
  const budgetType = VALID_BUDGET_TYPES.has(payload.budgetType)
    ? (payload.budgetType as MarketplaceJobRecord['budgetType'])
    : 'hourly';
  const budgetMin = Math.min(1000000, Math.max(0, Math.round(Number(payload.budgetMin) || 0)));
  const budgetMax = Math.min(1000000, Math.max(budgetMin, Math.round(Number(payload.budgetMax) || budgetMin)));
  const weeklyHours = Math.min(168, Math.max(0, Math.round(Number(payload.weeklyHours) || 0)));
  const timeline = String(payload.timeline || '').trim().slice(0, 80);
  const skillsRequired = sanitizeStringArray(payload.skillsRequired, 10, 40);
  const location = String(payload.location || profile?.publicLocation || 'Remote').trim().slice(0, 120);
  const ownerName = profile?.displayName || sanitizeDisplayName(user);
  const ownerPhotoUrl = sanitizeSafeAssetUrl(profile?.photoURL || user.photoURL, 500);
  const ownerAccountType = sanitizeAccountType(payload.ownerAccountType || profile?.accountType);

  const pathStr = `marketplaceJobs/${listingId}`;
  try {
    await setDoc(doc(db, 'marketplaceJobs', listingId), {
      listingId,
      listingType,
      ownerUid: user.uid,
      ownerName,
      ownerPhotoUrl,
      ownerAccountType,
      title,
      category,
      description,
      budgetType,
      budgetMin,
      budgetMax,
      weeklyHours,
      timeline,
      skillsRequired,
      location,
      status: 'open',
      applicantsCount: 0,
      visibility: 'public',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, pathStr);
  }

  return {
    id: listingId,
    listingType,
    ownerUid: user.uid,
    ownerName,
    ownerPhotoUrl,
    ownerAccountType,
    title,
    category,
    description,
    budgetType,
    budgetMin,
    budgetMax,
    weeklyHours,
    timeline,
    skillsRequired,
    location,
    status: 'open',
    applicantsCount: 0,
    visibility: 'public',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

async function updateMarketplaceJob(
  listingId: string,
  updates: {
    status?: string;
    title?: string;
    description?: string;
    budgetMin?: number;
    budgetMax?: number;
    weeklyHours?: number;
    timeline?: string;
  }
): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanId = sanitizeId(listingId);
  if (!cleanId) throw new Error('Invalid listing ID.');

  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (typeof updates.status === 'string' && VALID_JOB_STATUS.has(updates.status)) {
    payload.status = updates.status;
  }
  if (typeof updates.title === 'string' && updates.title.trim().length >= 3) {
    payload.title = updates.title.trim().slice(0, 160);
  }
  if (typeof updates.description === 'string' && updates.description.trim().length >= 10) {
    payload.description = updates.description.trim().slice(0, 3000);
  }
  if (typeof updates.weeklyHours === 'number') {
    payload.weeklyHours = Math.min(168, Math.max(0, Math.round(updates.weeklyHours)));
  }
  if (typeof updates.timeline === 'string') {
    payload.timeline = updates.timeline.trim().slice(0, 80);
  }

  const pathStr = `marketplaceJobs/${cleanId}`;
  try {
    await updateDoc(doc(db, 'marketplaceJobs', cleanId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, pathStr);
  }
}

async function deleteMarketplaceJob(listingId: string): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanId = sanitizeId(listingId);
  if (!cleanId) return;
  const pathStr = `marketplaceJobs/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'marketplaceJobs', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, pathStr);
  }
}

async function listJobProposals(listingId: string, listingOwnerUid?: string): Promise<JobProposalRecord[]> {
  const user = auth.currentUser;
  const cleanListingId = sanitizeId(listingId);
  if (!user || !user.emailVerified || !cleanListingId) return [];

  let resolvedOwnerUid = listingOwnerUid || '';
  if (!resolvedOwnerUid) {
    const parentSnap = await getDoc(doc(db, 'marketplaceJobs', cleanListingId));
    if (parentSnap.exists()) {
      resolvedOwnerUid = String((parentSnap.data() as Record<string, unknown>).ownerUid || '');
    }
  }

  const isOwner = resolvedOwnerUid === user.uid;
  const pathStr = `marketplaceJobs/${cleanListingId}/proposals`;
  try {
    const q = query(
      collection(db, 'marketplaceJobs', cleanListingId, 'proposals'),
      where(isOwner ? 'listingOwnerUid' : 'applicantUid', '==', user.uid)
    );
    const snap = await getDocs(q);
    const out: JobProposalRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      out.push(toJobProposalRecord(sanitizeId(d.proposalId || docSnap.id), cleanListingId, d));
    });
    out.sort((a, b) => b.createdAt - a.createdAt);
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, pathStr);
  }
}

async function submitJobProposal(
  listingId: string,
  payload: {
    coverLetter: string;
    proposedRate: number;
    availabilityNote?: string;
  }
): Promise<JobProposalRecord> {
  const user = requireVerifiedCurrentUser();
  await ensureUserDocuments(user);

  const cleanListingId = sanitizeId(listingId);
  if (!cleanListingId) throw new Error('Invalid listing ID.');

  const parentPath = `marketplaceJobs/${cleanListingId}`;
  const parentRef = doc(db, 'marketplaceJobs', cleanListingId);
  let parentData: Record<string, unknown> | null = null;
  try {
    const parentSnap = await getDoc(parentRef);
    if (parentSnap.exists()) {
      parentData = parentSnap.data() as Record<string, unknown>;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, parentPath);
  }

  if (!parentData) throw new Error('Listing not found.');
  if (parentData.ownerUid === user.uid) throw new Error('You cannot submit a proposal to your own listing.');
  if (parentData.status === 'closed') throw new Error('This listing is already closed.');

  const coverLetter = String(payload.coverLetter || '').trim().slice(0, 2000);
  if (coverLetter.length < 5) throw new Error('Cover letter must be at least 5 characters.');
  const proposedRate = Math.min(1000000, Math.max(0, Math.round(Number(payload.proposedRate) || 0)));
  const availabilityNote = String(payload.availabilityNote || '').trim().slice(0, 200);

  const myProfile = await getPublicProfile(user.uid);
  const applicantName = myProfile?.displayName || sanitizeDisplayName(user);
  const applicantAccountType = sanitizeAccountType(myProfile?.accountType);
  const listingOwnerUid = String(parentData.ownerUid || '');
  const proposalId = sanitizeId(`prop_${user.uid}`);
  const proposalPath = `marketplaceJobs/${cleanListingId}/proposals/${proposalId}`;
  const proposalRef = doc(db, 'marketplaceJobs', cleanListingId, 'proposals', proposalId);

  let alreadyExists = false;
  try {
    const existingSnap = await getDoc(proposalRef);
    alreadyExists = existingSnap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, proposalPath);
  }

  if (alreadyExists) {
    throw new Error('You have already submitted a proposal to this listing.');
  }

  try {
    await setDoc(proposalRef, {
      proposalId,
      listingId: cleanListingId,
      listingOwnerUid,
      applicantUid: user.uid,
      applicantName,
      applicantAccountType,
      coverLetter,
      proposedRate,
      availabilityNote,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, proposalPath);
  }

  // Increment parent applicantsCount
  const currentCount = Math.max(0, Math.round(Number(parentData.applicantsCount) || 0));
  try {
    await updateDoc(parentRef, {
      applicantsCount: Math.min(5000, currentCount + 1),
      updatedAt: serverTimestamp()
    });
  } catch {
    // non-fatal counter update
  }

  return {
    id: proposalId,
    listingId: cleanListingId,
    listingOwnerUid,
    applicantUid: user.uid,
    applicantName,
    applicantAccountType,
    coverLetter,
    proposedRate,
    availabilityNote,
    status: 'pending',
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

async function updateProposalStatus(
  listingId: string,
  proposalId: string,
  status: 'accepted' | 'declined'
): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanListingId = sanitizeId(listingId);
  const cleanProposalId = sanitizeId(proposalId);
  if (!cleanListingId || !cleanProposalId) throw new Error('Invalid proposal ID.');

  const pathStr = `marketplaceJobs/${cleanListingId}/proposals/${cleanProposalId}`;
  try {
    await updateDoc(doc(db, 'marketplaceJobs', cleanListingId, 'proposals', cleanProposalId), {
      status,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, pathStr);
  }
}

async function withdrawJobProposal(listingId: string, proposalId: string): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanListingId = sanitizeId(listingId);
  const cleanProposalId = sanitizeId(proposalId);
  if (!cleanListingId || !cleanProposalId) return;

  const pathStr = `marketplaceJobs/${cleanListingId}/proposals/${cleanProposalId}`;
  try {
    await deleteDoc(doc(db, 'marketplaceJobs', cleanListingId, 'proposals', cleanProposalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, pathStr);
  }
}

// =====================================================================
// 1-on-1 Direct Messaging Threads
// =====================================================================

export interface DirectChatRecord {
  id: string;
  participantUids: string[];
  participantNames: string[];
  participantPhotos: string[];
  participantRoles: string[];
  lastMessage: string;
  lastSenderUid: string;
  lastMessageAt: number;
  createdAt: number;
  updatedAt: number;
}

export interface DirectMessageRecord {
  id: string;
  chatId: string;
  participantUids: string[];
  senderUid: string;
  senderName: string;
  text: string;
  attachments: CommunityAttachment[];
  createdAt: number;
  updatedAt: number;
}

function getDeterministicDmId(uidA: string, uidB: string): string {
  const sorted = [sanitizeId(uidA), sanitizeId(uidB)].sort();
  return sanitizeId(`dm_${sorted[0]}_${sorted[1]}`);
}

function toDirectChatRecord(id: string, d: Record<string, unknown>): DirectChatRecord {
  const lastAtTs = d.lastMessageAt as { toMillis?: () => number } | undefined;
  const createdAtTs = d.createdAt as { toMillis?: () => number } | undefined;
  const updatedAtTs = d.updatedAt as { toMillis?: () => number } | undefined;
  return {
    id,
    participantUids: Array.isArray(d.participantUids) ? d.participantUids.map(String).slice(0, 2) : [],
    participantNames: Array.isArray(d.participantNames) ? d.participantNames.map(String).slice(0, 2) : [],
    participantPhotos: Array.isArray(d.participantPhotos) ? d.participantPhotos.map(String).slice(0, 2) : [],
    participantRoles: Array.isArray(d.participantRoles) ? d.participantRoles.map(String).slice(0, 2) : [],
    lastMessage: String(d.lastMessage || '').slice(0, 400),
    lastSenderUid: typeof d.lastSenderUid === 'string' ? d.lastSenderUid : '',
    lastMessageAt: lastAtTs && typeof lastAtTs.toMillis === 'function' ? lastAtTs.toMillis() : Date.now(),
    createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
    updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
  };
}

function toDirectMessageRecord(id: string, chatId: string, d: Record<string, unknown>): DirectMessageRecord {
  const createdAtTs = d.createdAt as { toMillis?: () => number } | undefined;
  const updatedAtTs = d.updatedAt as { toMillis?: () => number } | undefined;
  return {
    id,
    chatId,
    participantUids: Array.isArray(d.participantUids) ? d.participantUids.map(String).slice(0, 2) : [],
    senderUid: String(d.senderUid || ''),
    senderName: String(d.senderName || 'Member').slice(0, 100),
    text: String(d.text || '').slice(0, 3000),
    attachments: sanitizeAttachments(d.attachments).slice(0, 4),
    createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
    updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
  };
}

async function getOrCreateDirectChat(target: {
  targetUid: string;
  targetName?: string;
  targetPhoto?: string;
  targetRole?: string;
}): Promise<DirectChatRecord> {
  const user = requireVerifiedCurrentUser();
  await ensureUserDocuments(user);

  const targetUid = sanitizeId(target.targetUid);
  if (!targetUid || targetUid === user.uid) {
    throw new Error('Please choose another registered member to start a direct chat.');
  }

  const chatId = getDeterministicDmId(user.uid, targetUid);
  const chatPath = `directChats/${chatId}`;
  const chatRef = doc(db, 'directChats', chatId);

  try {
    const existingSnap = await getDoc(chatRef);
    if (existingSnap.exists()) {
      return toDirectChatRecord(chatId, existingSnap.data() as Record<string, unknown>);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, chatPath);
  }

  const myProfile = await getPublicProfile(user.uid);
  const peerProfile = await getPublicProfile(targetUid);

  const meName = (myProfile?.displayName || sanitizeDisplayName(user)).slice(0, 100);
  const mePhoto = sanitizeSafeAssetUrl(myProfile?.photoURL || user.photoURL, 500);
  const meRole = sanitizeAccountType(myProfile?.accountType);

  const peerName = String(peerProfile?.displayName || target.targetName || 'Colony Member').trim().slice(0, 100) || 'Colony Member';
  const peerPhoto = sanitizeSafeAssetUrl(peerProfile?.photoURL || target.targetPhoto, 500);
  const peerRole = String(peerProfile?.accountType || target.targetRole || 'member').slice(0, 32);

  // Order deterministically matching UID sort
  const sorted = [
    { uid: user.uid, name: meName, photo: mePhoto, role: meRole },
    { uid: targetUid, name: peerName, photo: peerPhoto, role: peerRole }
  ].sort((a, b) => (a.uid < b.uid ? -1 : 1));

  try {
    await setDoc(chatRef, {
      chatId,
      participantUids: [sorted[0].uid, sorted[1].uid],
      participantNames: [sorted[0].name, sorted[1].name],
      participantPhotos: [sorted[0].photo, sorted[1].photo],
      participantRoles: [sorted[0].role, sorted[1].role],
      lastMessage: '',
      lastSenderUid: '',
      lastMessageAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, chatPath);
  }

  return {
    id: chatId,
    participantUids: [sorted[0].uid, sorted[1].uid],
    participantNames: [sorted[0].name, sorted[1].name],
    participantPhotos: [sorted[0].photo, sorted[1].photo],
    participantRoles: [sorted[0].role, sorted[1].role],
    lastMessage: '',
    lastSenderUid: '',
    lastMessageAt: Date.now(),
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

function subscribeDirectChats(
  onChange: (chats: DirectChatRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    onChange([]);
    return () => {};
  }
  const pathStr = 'directChats';
  const q = query(collection(db, 'directChats'), where('participantUids', 'array-contains', user.uid));
  return onSnapshot(
    q,
    (snap) => {
      const out: DirectChatRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        out.push(toDirectChatRecord(sanitizeId(d.chatId || docSnap.id), d));
      });
      out.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
      onChange(out);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, pathStr);
      } catch {
        // logged
      }
    }
  );
}

function subscribeDirectMessages(
  chatId: string,
  onChange: (messages: DirectMessageRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const user = auth.currentUser;
  const cleanChatId = sanitizeId(chatId);
  if (!user || !user.emailVerified || !cleanChatId) {
    onChange([]);
    return () => {};
  }
  const pathStr = `directChats/${cleanChatId}/messages`;
  const q = query(
    collection(db, 'directChats', cleanChatId, 'messages'),
    where('participantUids', 'array-contains', user.uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const out: DirectMessageRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        out.push(toDirectMessageRecord(sanitizeId(d.messageId || docSnap.id), cleanChatId, d));
      });
      out.sort((a, b) => a.createdAt - b.createdAt);
      onChange(out);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, pathStr);
      } catch {
        // logged
      }
    }
  );
}

async function sendDirectMessage(
  chatId: string,
  text: string,
  attachments: CommunityAttachment[] = []
): Promise<DirectMessageRecord> {
  const user = requireVerifiedCurrentUser();
  const cleanChatId = sanitizeId(chatId);
  if (!cleanChatId) throw new Error('Invalid chat thread ID.');

  const cleanText = String(text || '').trim().slice(0, 3000);
  const cleanAtt = sanitizeAttachments(attachments).slice(0, 4);
  if (!cleanText && cleanAtt.length === 0) {
    throw new Error('Please write a message or attach a file.');
  }

  const chatPath = `directChats/${cleanChatId}`;
  const chatRef = doc(db, 'directChats', cleanChatId);
  const chatSnap = await getDoc(chatRef);
  if (!chatSnap.exists()) throw new Error('Direct chat thread not found.');
  const chatData = chatSnap.data() as Record<string, unknown>;
  const participantUids = Array.isArray(chatData.participantUids) ? chatData.participantUids.map(String) : [];
  if (!participantUids.includes(user.uid)) {
    throw new Error('You are not a participant in this chat.');
  }

  const messageId = sanitizeId(`dm-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const senderName = sanitizeDisplayName(user);
  const msgPath = `directChats/${cleanChatId}/messages/${messageId}`;
  try {
    await setDoc(doc(db, 'directChats', cleanChatId, 'messages', messageId), {
      messageId,
      chatId: cleanChatId,
      participantUids,
      senderUid: user.uid,
      senderName,
      text: cleanText,
      attachments: cleanAtt,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, msgPath);
  }

  const preview = (cleanText || `[${cleanAtt[0]?.kind || 'file'}] ${cleanAtt[0]?.name || 'Attachment'}`).slice(0, 400);
  try {
    await updateDoc(chatRef, {
      lastMessage: preview,
      lastSenderUid: user.uid,
      lastMessageAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, chatPath);
  }

  return {
    id: messageId,
    chatId: cleanChatId,
    participantUids,
    senderUid: user.uid,
    senderName,
    text: cleanText,
    attachments: cleanAtt,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

async function deleteDirectMessage(chatId: string, messageId: string): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanChatId = sanitizeId(chatId);
  const cleanMsgId = sanitizeId(messageId);
  if (!cleanChatId || !cleanMsgId) return;
  const pathStr = `directChats/${cleanChatId}/messages/${cleanMsgId}`;
  try {
    await deleteDoc(doc(db, 'directChats', cleanChatId, 'messages', cleanMsgId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, pathStr);
  }
}

// =====================================================================
// Multi-User Group Chats with Granular RBAC
// =====================================================================

export type GroupRole = 'admin' | 'editor' | 'moderator' | 'contributor' | 'member';
const VALID_GROUP_ROLES = new Set(['admin', 'editor', 'moderator', 'contributor', 'member']);
const VALID_GROUP_VISIBILITY = new Set(['public', 'invite']);

function sanitizeGroupRole(raw: unknown): GroupRole {
  if (typeof raw === 'string' && VALID_GROUP_ROLES.has(raw)) {
    return raw as GroupRole;
  }
  return 'member';
}

export interface GroupChatRecord {
  id: string;
  name: string;
  description: string;
  topic: string;
  pinnedNotice: string;
  visibility: 'public' | 'invite';
  createdByUid: string;
  allowedUids: string[];
  memberCount: number;
  lastMessage: string;
  lastSenderName: string;
  createdAt: number;
  updatedAt: number;
}

export interface GroupMemberRecord {
  uid: string;
  groupId: string;
  adminUid: string;
  groupVisibility: 'public' | 'invite';
  displayName: string;
  photoURL: string;
  accountType: AccountType | 'member';
  groupRole: GroupRole;
  joinedAt: number;
  updatedAt: number;
}

export interface GroupMessageRecord {
  id: string;
  groupId: string;
  groupVisibility: 'public' | 'invite';
  allowedUids: string[];
  senderUid: string;
  senderName: string;
  senderGroupRole: GroupRole;
  text: string;
  attachments: CommunityAttachment[];
  isPinned: boolean;
  createdAt: number;
  updatedAt: number;
}

function toGroupChatRecord(id: string, d: Record<string, unknown>): GroupChatRecord {
  const createdAtTs = d.createdAt as { toMillis?: () => number } | undefined;
  const updatedAtTs = d.updatedAt as { toMillis?: () => number } | undefined;
  return {
    id,
    name: String(d.name || 'Colony Room').slice(0, 100),
    description: typeof d.description === 'string' ? d.description.slice(0, 500) : '',
    topic: typeof d.topic === 'string' ? d.topic.slice(0, 160) : '',
    pinnedNotice: typeof d.pinnedNotice === 'string' ? d.pinnedNotice.slice(0, 400) : '',
    visibility: d.visibility === 'invite' ? 'invite' : 'public',
    createdByUid: String(d.createdByUid || ''),
    allowedUids: Array.isArray(d.allowedUids) ? d.allowedUids.map(String).slice(0, 50) : [],
    memberCount: Math.max(1, Math.round(Number(d.memberCount) || 1)),
    lastMessage: String(d.lastMessage || '').slice(0, 400),
    lastSenderName: typeof d.lastSenderName === 'string' ? d.lastSenderName.slice(0, 100) : '',
    createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
    updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
  };
}

function toGroupMemberRecord(uid: string, groupId: string, d: Record<string, unknown>): GroupMemberRecord {
  const joinedAtTs = d.joinedAt as { toMillis?: () => number } | undefined;
  const updatedAtTs = d.updatedAt as { toMillis?: () => number } | undefined;
  return {
    uid,
    groupId,
    adminUid: String(d.adminUid || ''),
    groupVisibility: d.groupVisibility === 'invite' ? 'invite' : 'public',
    displayName: String(d.displayName || 'Member').slice(0, 100),
    photoURL: sanitizeSafeAssetUrl(d.photoURL, 500),
    accountType:
      d.accountType === 'client' || d.accountType === 'freelancer' || d.accountType === 'hybrid'
        ? d.accountType
        : 'member',
    groupRole: sanitizeGroupRole(d.groupRole),
    joinedAt: joinedAtTs && typeof joinedAtTs.toMillis === 'function' ? joinedAtTs.toMillis() : Date.now(),
    updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
  };
}

function toGroupMessageRecord(id: string, groupId: string, d: Record<string, unknown>): GroupMessageRecord {
  const createdAtTs = d.createdAt as { toMillis?: () => number } | undefined;
  const updatedAtTs = d.updatedAt as { toMillis?: () => number } | undefined;
  return {
    id,
    groupId,
    groupVisibility: d.groupVisibility === 'invite' ? 'invite' : 'public',
    allowedUids: Array.isArray(d.allowedUids) ? d.allowedUids.map(String).slice(0, 50) : [],
    senderUid: String(d.senderUid || ''),
    senderName: String(d.senderName || 'Member').slice(0, 100),
    senderGroupRole: sanitizeGroupRole(d.senderGroupRole),
    text: String(d.text || '').slice(0, 3000),
    attachments: sanitizeAttachments(d.attachments).slice(0, 4),
    isPinned: Boolean(d.isPinned),
    createdAt: createdAtTs && typeof createdAtTs.toMillis === 'function' ? createdAtTs.toMillis() : Date.now(),
    updatedAt: updatedAtTs && typeof updatedAtTs.toMillis === 'function' ? updatedAtTs.toMillis() : Date.now()
  };
}

async function listDiscoverableGroups(): Promise<GroupChatRecord[]> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return [];

  const pathStr = 'groupChats';
  try {
    const q = query(collection(db, 'groupChats'), where('visibility', '==', 'public'), limit(60));
    const snap = await getDocs(q);
    const out: GroupChatRecord[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data() as Record<string, unknown>;
      out.push(toGroupChatRecord(sanitizeId(d.groupId || docSnap.id), d));
    });
    out.sort((a, b) => b.updatedAt - a.updatedAt);
    return out;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, pathStr);
  }
}

function subscribeMyGroups(
  onChange: (groups: GroupChatRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    onChange([]);
    return () => {};
  }
  const pathStr = 'groupChats';
  const q = query(collection(db, 'groupChats'), where('allowedUids', 'array-contains', user.uid));
  return onSnapshot(
    q,
    (snap) => {
      const out: GroupChatRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        out.push(toGroupChatRecord(sanitizeId(d.groupId || docSnap.id), d));
      });
      out.sort((a, b) => b.updatedAt - a.updatedAt);
      onChange(out);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, pathStr);
      } catch {
        // logged
      }
    }
  );
}

async function createGroupChat(payload: {
  name: string;
  description?: string;
  topic?: string;
  visibility?: 'public' | 'invite';
}): Promise<GroupChatRecord> {
  const user = requireVerifiedCurrentUser();
  await ensureUserDocuments(user);

  const name = String(payload.name || '').trim().slice(0, 100);
  if (name.length < 2) throw new Error('Group name must be at least 2 characters.');
  const description = String(payload.description || '').trim().slice(0, 500);
  const topic = String(payload.topic || '').trim().slice(0, 160);
  const visibility: 'public' | 'invite' =
    typeof payload.visibility === 'string' && VALID_GROUP_VISIBILITY.has(payload.visibility)
      ? (payload.visibility as 'public' | 'invite')
      : 'public';
  const groupId = sanitizeId(`grp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const profile = await getPublicProfile(user.uid);
  const displayName = (profile?.displayName || sanitizeDisplayName(user)).slice(0, 100);
  const photoURL = sanitizeSafeAssetUrl(profile?.photoURL || user.photoURL, 500);
  const accountType = sanitizeAccountType(profile?.accountType);

  const groupPath = `groupChats/${groupId}`;
  try {
    await setDoc(doc(db, 'groupChats', groupId), {
      groupId,
      name,
      description,
      topic,
      pinnedNotice: '',
      visibility,
      createdByUid: user.uid,
      allowedUids: [user.uid],
      memberCount: 1,
      lastMessage: 'Group created',
      lastSenderName: displayName,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, groupPath);
  }

  const memberPath = `groupChats/${groupId}/members/${user.uid}`;
  try {
    await setDoc(doc(db, 'groupChats', groupId, 'members', user.uid), {
      uid: user.uid,
      groupId,
      adminUid: user.uid,
      groupVisibility: visibility,
      displayName,
      photoURL,
      accountType,
      groupRole: 'admin',
      joinedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, memberPath);
  }

  return {
    id: groupId,
    name,
    description,
    topic,
    pinnedNotice: '',
    visibility,
    createdByUid: user.uid,
    allowedUids: [user.uid],
    memberCount: 1,
    lastMessage: 'Group created',
    lastSenderName: displayName,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

async function joinPublicGroup(groupId: string): Promise<void> {
  const user = requireVerifiedCurrentUser();
  await ensureUserDocuments(user);
  const cleanGroupId = sanitizeId(groupId);
  if (!cleanGroupId) throw new Error('Invalid group ID.');

  const groupRef = doc(db, 'groupChats', cleanGroupId);
  const groupSnap = await getDoc(groupRef);
  if (!groupSnap.exists()) throw new Error('Group not found.');
  const gData = groupSnap.data() as Record<string, unknown>;
  if (gData.visibility !== 'public') throw new Error('This group is invite-only.');

  const allowedUids = Array.isArray(gData.allowedUids) ? gData.allowedUids.map(String) : [];
  if (!allowedUids.includes(user.uid) && allowedUids.length < 50) {
    const nextAllowed = [...allowedUids, user.uid];
    const nextCount = Math.max(nextAllowed.length, Math.round(Number(gData.memberCount) || 1) + 1);
    await updateDoc(groupRef, {
      allowedUids: nextAllowed,
      memberCount: nextCount,
      updatedAt: serverTimestamp()
    });
  }

  const memberRef = doc(db, 'groupChats', cleanGroupId, 'members', user.uid);
  const mSnap = await getDoc(memberRef);
  if (!mSnap.exists()) {
    const profile = await getPublicProfile(user.uid);
    await setDoc(memberRef, {
      uid: user.uid,
      groupId: cleanGroupId,
      adminUid: String(gData.createdByUid || ''),
      groupVisibility: 'public',
      displayName: (profile?.displayName || sanitizeDisplayName(user)).slice(0, 100),
      photoURL: sanitizeSafeAssetUrl(profile?.photoURL || user.photoURL, 500),
      accountType: sanitizeAccountType(profile?.accountType),
      groupRole: 'member',
      joinedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }
}

async function leaveGroupChat(groupId: string): Promise<void> {
  const user = requireVerifiedCurrentUser();
  const cleanGroupId = sanitizeId(groupId);
  if (!cleanGroupId) return;

  const groupRef = doc(db, 'groupChats', cleanGroupId);
  const groupSnap = await getDoc(groupRef);
  if (!groupSnap.exists()) return;
  const gData = groupSnap.data() as Record<string, unknown>;
  if (gData.createdByUid === user.uid) {
    throw new Error('As the group founder, delete the group or manage members instead of leaving.');
  }

  await deleteDoc(doc(db, 'groupChats', cleanGroupId, 'members', user.uid));
  const allowedUids = Array.isArray(gData.allowedUids) ? gData.allowedUids.map(String) : [];
  if (allowedUids.includes(user.uid)) {
    const nextAllowed = allowedUids.filter((u) => u !== user.uid);
    const nextCount = Math.max(1, Math.round(Number(gData.memberCount) || 1) - 1);
    await updateDoc(groupRef, {
      allowedUids: nextAllowed,
      memberCount: nextCount,
      updatedAt: serverTimestamp()
    });
  }
}

async function addMemberToGroup(
  groupId: string,
  member: {
    uid: string;
    displayName?: string;
    photoURL?: string;
    accountType?: string;
    groupRole?: GroupRole;
  }
): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanGroupId = sanitizeId(groupId);
  const targetUid = sanitizeId(member.uid);
  if (!cleanGroupId || !targetUid) throw new Error('Invalid group or member ID.');

  const groupRef = doc(db, 'groupChats', cleanGroupId);
  const groupSnap = await getDoc(groupRef);
  if (!groupSnap.exists()) throw new Error('Group not found.');
  const gData = groupSnap.data() as Record<string, unknown>;
  const allowedUids = Array.isArray(gData.allowedUids) ? gData.allowedUids.map(String) : [];
  const visibility: 'public' | 'invite' = gData.visibility === 'invite' ? 'invite' : 'public';

  if (!allowedUids.includes(targetUid)) {
    if (allowedUids.length >= 50) {
      throw new Error('Group participant limit (50) reached.');
    }
    const nextAllowed = [...allowedUids, targetUid];
    const nextCount = Math.max(nextAllowed.length, Math.round(Number(gData.memberCount) || 1) + 1);
    await updateDoc(groupRef, {
      allowedUids: nextAllowed,
      memberCount: nextCount,
      updatedAt: serverTimestamp()
    });
  }

  const peerProfile = await getPublicProfile(targetUid);
  const memberRef = doc(db, 'groupChats', cleanGroupId, 'members', targetUid);
  const existingMemberSnap = await getDoc(memberRef);
  const role = sanitizeGroupRole(member.groupRole || 'member');

  if (!existingMemberSnap.exists()) {
    await setDoc(memberRef, {
      uid: targetUid,
      groupId: cleanGroupId,
      adminUid: String(gData.createdByUid || ''),
      groupVisibility: visibility,
      displayName: String(peerProfile?.displayName || member.displayName || 'Colony Member').slice(0, 100),
      photoURL: sanitizeSafeAssetUrl(peerProfile?.photoURL || member.photoURL, 500),
      accountType: sanitizeAccountType(peerProfile?.accountType || member.accountType),
      groupRole: role,
      joinedAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }
}

function subscribeGroupMembers(
  groupId: string,
  groupVisibility: 'public' | 'invite',
  adminUid: string,
  allowedUids: string[],
  onChange: (members: GroupMemberRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const user = auth.currentUser;
  const cleanGroupId = sanitizeId(groupId);
  if (!user || !user.emailVerified || !cleanGroupId) {
    onChange([]);
    return () => {};
  }

  const pathStr = `groupChats/${cleanGroupId}/members`;
  if (groupVisibility === 'public' || adminUid === user.uid) {
    const q = query(
      collection(db, 'groupChats', cleanGroupId, 'members'),
      groupVisibility === 'public'
        ? where('groupVisibility', '==', 'public')
        : where('adminUid', '==', user.uid)
    );
    return onSnapshot(
      q,
      (snap) => {
        const out: GroupMemberRecord[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data() as Record<string, unknown>;
          out.push(toGroupMemberRecord(sanitizeId(d.uid || docSnap.id), cleanGroupId, d));
        });
        onChange(out);
      },
      (error) => {
        if (onError) onError(error);
        try {
          handleFirestoreError(error, OperationType.LIST, pathStr);
        } catch {
          // logged
        }
      }
    );
  }

  // Non-founder invite-group participants fetch allowed members via getDoc + listen to self doc
  let active = true;
  const loadAllowedRoster = async () => {
    try {
      const results = await Promise.all(
        allowedUids.slice(0, 50).map(async (uid) => {
          const cleanMemberUid = sanitizeId(uid);
          if (!cleanMemberUid) return null;
          const snap = await getDoc(doc(db, 'groupChats', cleanGroupId, 'members', cleanMemberUid));
          if (!snap.exists()) return null;
          return toGroupMemberRecord(cleanMemberUid, cleanGroupId, snap.data() as Record<string, unknown>);
        })
      );
      if (active) {
        onChange(results.filter((m): m is GroupMemberRecord => Boolean(m)));
      }
    } catch (error) {
      if (onError) onError(error);
    }
  };
  void loadAllowedRoster();
  const unsubSelf = onSnapshot(doc(db, 'groupChats', cleanGroupId, 'members', user.uid), () => {
    void loadAllowedRoster();
  });
  return () => {
    active = false;
    unsubSelf();
  };
}

async function updateGroupMemberRole(groupId: string, targetUid: string, newRole: GroupRole): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanGroupId = sanitizeId(groupId);
  const cleanTargetUid = sanitizeId(targetUid);
  if (!cleanGroupId || !cleanTargetUid) throw new Error('Invalid group or member ID.');

  const pathStr = `groupChats/${cleanGroupId}/members/${cleanTargetUid}`;
  try {
    await updateDoc(doc(db, 'groupChats', cleanGroupId, 'members', cleanTargetUid), {
      groupRole: sanitizeGroupRole(newRole),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, pathStr);
  }
}

async function removeGroupMember(groupId: string, targetUid: string): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanGroupId = sanitizeId(groupId);
  const cleanTargetUid = sanitizeId(targetUid);
  if (!cleanGroupId || !cleanTargetUid) return;

  const memberPath = `groupChats/${cleanGroupId}/members/${cleanTargetUid}`;
  try {
    await deleteDoc(doc(db, 'groupChats', cleanGroupId, 'members', cleanTargetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, memberPath);
  }

  try {
    const groupRef = doc(db, 'groupChats', cleanGroupId);
    const groupSnap = await getDoc(groupRef);
    if (groupSnap.exists()) {
      const gData = groupSnap.data() as Record<string, unknown>;
      const allowedUids = Array.isArray(gData.allowedUids) ? gData.allowedUids.map(String) : [];
      if (allowedUids.includes(cleanTargetUid)) {
        const nextAllowed = allowedUids.filter((u) => u !== cleanTargetUid);
        const nextCount = Math.max(1, Math.round(Number(gData.memberCount) || 1) - 1);
        await updateDoc(groupRef, {
          allowedUids: nextAllowed,
          memberCount: nextCount,
          updatedAt: serverTimestamp()
        });
      }
    }
  } catch {
    // Non-admin moderators can remove a member doc even if parent allowedUids stays untouched until admin sync
  }
}

async function updateGroupDetails(
  groupId: string,
  updates: {
    name?: string;
    description?: string;
    topic?: string;
    pinnedNotice?: string;
    visibility?: 'public' | 'invite';
  }
): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanGroupId = sanitizeId(groupId);
  if (!cleanGroupId) throw new Error('Invalid group ID.');

  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (typeof updates.name === 'string' && updates.name.trim().length >= 2) {
    payload.name = updates.name.trim().slice(0, 100);
  }
  if (typeof updates.description === 'string') {
    payload.description = updates.description.trim().slice(0, 500);
  }
  if (typeof updates.topic === 'string') {
    payload.topic = updates.topic.trim().slice(0, 160);
  }
  if (typeof updates.pinnedNotice === 'string') {
    payload.pinnedNotice = updates.pinnedNotice.trim().slice(0, 400);
  }
  if (typeof updates.visibility === 'string' && VALID_GROUP_VISIBILITY.has(updates.visibility)) {
    payload.visibility = updates.visibility;
  }

  const pathStr = `groupChats/${cleanGroupId}`;
  try {
    await updateDoc(doc(db, 'groupChats', cleanGroupId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, pathStr);
  }
}

function subscribeGroupMessages(
  groupId: string,
  groupVisibility: 'public' | 'invite',
  onChange: (messages: GroupMessageRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const user = auth.currentUser;
  const cleanGroupId = sanitizeId(groupId);
  if (!user || !user.emailVerified || !cleanGroupId) {
    onChange([]);
    return () => {};
  }

  const pathStr = `groupChats/${cleanGroupId}/messages`;
  const q = query(
    collection(db, 'groupChats', cleanGroupId, 'messages'),
    groupVisibility === 'public'
      ? where('groupVisibility', '==', 'public')
      : where('allowedUids', 'array-contains', user.uid)
  );
  return onSnapshot(
    q,
    (snap) => {
      const out: GroupMessageRecord[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        out.push(toGroupMessageRecord(sanitizeId(d.messageId || docSnap.id), cleanGroupId, d));
      });
      out.sort((a, b) => a.createdAt - b.createdAt);
      onChange(out);
    },
    (error) => {
      if (onError) onError(error);
      try {
        handleFirestoreError(error, OperationType.LIST, pathStr);
      } catch {
        // logged
      }
    }
  );
}

async function sendGroupMessage(
  groupId: string,
  text: string,
  attachments: CommunityAttachment[] = [],
  isPinned = false
): Promise<GroupMessageRecord> {
  const user = requireVerifiedCurrentUser();
  const cleanGroupId = sanitizeId(groupId);
  if (!cleanGroupId) throw new Error('Invalid group ID.');

  const cleanText = String(text || '').trim().slice(0, 3000);
  const cleanAtt = sanitizeAttachments(attachments).slice(0, 4);
  if (!cleanText && cleanAtt.length === 0) {
    throw new Error('Please write a message or attach a file.');
  }

  const groupRef = doc(db, 'groupChats', cleanGroupId);
  const groupSnap = await getDoc(groupRef);
  if (!groupSnap.exists()) throw new Error('Group chat not found.');
  const gData = groupSnap.data() as Record<string, unknown>;
  const groupVisibility: 'public' | 'invite' = gData.visibility === 'invite' ? 'invite' : 'public';
  const allowedUids = Array.isArray(gData.allowedUids) ? gData.allowedUids.map(String).slice(0, 50) : [user.uid];

  const myMemberSnap = await getDoc(doc(db, 'groupChats', cleanGroupId, 'members', user.uid));
  if (!myMemberSnap.exists()) {
    throw new Error('Join this group before sending messages.');
  }
  const memberData = myMemberSnap.data() as Record<string, unknown>;
  const senderGroupRole = sanitizeGroupRole(memberData.groupRole);
  const senderName = String(memberData.displayName || sanitizeDisplayName(user)).slice(0, 100);
  const pinnedAllowed = Boolean(isPinned) && (senderGroupRole === 'admin' || senderGroupRole === 'editor');

  const messageId = sanitizeId(`gmsg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
  const msgPath = `groupChats/${cleanGroupId}/messages/${messageId}`;
  try {
    await setDoc(doc(db, 'groupChats', cleanGroupId, 'messages', messageId), {
      messageId,
      groupId: cleanGroupId,
      groupVisibility,
      allowedUids,
      senderUid: user.uid,
      senderName,
      senderGroupRole,
      text: cleanText,
      attachments: cleanAtt,
      isPinned: pinnedAllowed,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, msgPath);
  }

  const preview = (cleanText || `[${cleanAtt[0]?.kind || 'file'}] ${cleanAtt[0]?.name || 'Attachment'}`).slice(0, 400);
  try {
    await updateDoc(groupRef, {
      lastMessage: preview,
      lastSenderName: senderName,
      updatedAt: serverTimestamp()
    });
  } catch {
    // non-fatal preview sync
  }

  return {
    id: messageId,
    groupId: cleanGroupId,
    groupVisibility,
    allowedUids,
    senderUid: user.uid,
    senderName,
    senderGroupRole,
    text: cleanText,
    attachments: cleanAtt,
    isPinned: pinnedAllowed,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
}

async function deleteGroupMessage(groupId: string, messageId: string): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanGroupId = sanitizeId(groupId);
  const cleanMessageId = sanitizeId(messageId);
  if (!cleanGroupId || !cleanMessageId) return;

  const pathStr = `groupChats/${cleanGroupId}/messages/${cleanMessageId}`;
  try {
    await deleteDoc(doc(db, 'groupChats', cleanGroupId, 'messages', cleanMessageId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, pathStr);
  }
}

async function togglePinGroupMessage(groupId: string, messageId: string, isPinned: boolean): Promise<void> {
  requireVerifiedCurrentUser();
  const cleanGroupId = sanitizeId(groupId);
  const cleanMessageId = sanitizeId(messageId);
  if (!cleanGroupId || !cleanMessageId) return;

  const pathStr = `groupChats/${cleanGroupId}/messages/${cleanMessageId}`;
  try {
    await updateDoc(doc(db, 'groupChats', cleanGroupId, 'messages', cleanMessageId), {
      isPinned: Boolean(isPinned),
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, pathStr);
  }
}

const FC_FIREBASE = {
  isReady: () => authReady,
  getCurrentUser: () => toUserSummary(auth.currentUser),
  getIdToken: async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken();
  },
  setPendingAccountType,
  getPendingAccountType,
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
  signUpWithEmail: async (displayName: string, email: string, password: string, accountType?: AccountType) => {
    if (accountType) setPendingAccountType(accountType);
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
  listPublicProfiles,
  saveProfile,
  listProfileReviews,
  subscribeProfileReviews,
  saveProfileReview,
  deleteProfileReview,
  listMarketplaceJobs,
  subscribeMarketplaceJobs,
  createMarketplaceJob,
  updateMarketplaceJob,
  deleteMarketplaceJob,
  listJobProposals,
  submitJobProposal,
  updateProposalStatus,
  withdrawJobProposal,
  getDeterministicDmId,
  getOrCreateDirectChat,
  subscribeDirectChats,
  subscribeDirectMessages,
  sendDirectMessage,
  deleteDirectMessage,
  listDiscoverableGroups,
  subscribeMyGroups,
  createGroupChat,
  joinPublicGroup,
  leaveGroupChat,
  addMemberToGroup,
  subscribeGroupMembers,
  updateGroupMemberRole,
  removeGroupMember,
  updateGroupDetails,
  subscribeGroupMessages,
  sendGroupMessage,
  deleteGroupMessage,
  togglePinGroupMessage,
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
