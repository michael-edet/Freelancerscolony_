import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import fsp from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');

function loadFirebaseProjectId(): string {
  try {
    const raw = fs.readFileSync(path.resolve(__dirname, 'firebase-applet-config.json'), 'utf8');
    const parsed = JSON.parse(raw) as { projectId?: string };
    return typeof parsed.projectId === 'string' ? parsed.projectId : '';
  } catch {
    return '';
  }
}

const FIREBASE_PROJECT_ID = loadFirebaseProjectId();

let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (now < certsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }
  const resp = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com'
  );
  if (!resp.ok) {
    throw new Error('Unable to fetch Firebase verification certificates.');
  }
  const cacheControl = resp.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.min(86400, Math.max(60, Number(maxAgeMatch[1]))) : 3600;
  cachedCerts = (await resp.json()) as Record<string, string>;
  certsExpiresAt = now + maxAgeSec * 1000;
  return cachedCerts;
}

function decodeBase64Url(segment: string): Buffer {
  const normalized = segment.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, 'base64');
}

async function verifyFirebaseBearerToken(authHeader: string | undefined): Promise<{ uid: string; emailVerified: boolean } | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 3 || !FIREBASE_PROJECT_ID) return null;

  try {
    const header = JSON.parse(decodeBase64Url(parts[0]).toString('utf8')) as { alg?: string; kid?: string };
    const payload = JSON.parse(decodeBase64Url(parts[1]).toString('utf8')) as {
      aud?: string;
      iss?: string;
      sub?: string;
      exp?: number;
      iat?: number;
      email_verified?: boolean;
    };

    if (header.alg !== 'RS256' || !header.kid) return null;
    if (payload.aud !== FIREBASE_PROJECT_ID) return null;
    if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) return null;
    if (!payload.sub || typeof payload.sub !== 'string' || payload.sub.length > 128) return null;

    const nowSec = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== 'number' || payload.exp <= nowSec) return null;
    if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) return null;

    const certs = await getFirebasePublicCerts();
    const pem = certs[header.kid];
    if (!pem) return null;

    const verifier = crypto.createVerify('RSA-SHA256');
    verifier.update(`${parts[0]}.${parts[1]}`);
    verifier.end();
    const validSig = verifier.verify(pem, decodeBase64Url(parts[2]));
    if (!validSig) return null;

    return { uid: payload.sub, emailVerified: Boolean(payload.email_verified) };
  } catch {
    return null;
  }
}

interface RoleConfig {
  label: string;
  model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';
  systemInstruction: string;
}

const SITE_OVERVIEW =
  "Freelancer's Colony sections: Home, Resources, Store (Digital Product Store), Education Hub, Content Creation, News/Updates, Community, About, Cart, and Support (FAQs, Help Center, Contact Us, Privacy Policy, Terms of Service, Refund Policy, Licensing).";

const FORMATTING_DIRECTIVE =
  "Format every reply cleanly and intentionally for structured readability: start with a clear one-sentence takeaway, organize multi-point explanations under concise Markdown headings (### Section Title), use tight bulleted ('- ') or numbered ('1. ') lists with **bold lead-ins**, use short tables where comparing options or pricing, and wrap any templates, scripts, or code in fenced code blocks (```lang). Keep paragraphs brief and well-spaced.";

const ROLE_CONFIGS: Record<string, RoleConfig> = {
  assistant: {
    label: 'Colony Guide',
    model: 'gemini-4-hydrogen',
    systemInstruction:
      `You are the Freelancer's Colony Guide, a practical, friendly assistant on Freelancer's Colony—a platform for freelancers and mobile creators. ${SITE_OVERVIEW} Recommend only the actual sections listed above when guiding visitors. ${FORMATTING_DIRECTIVE}`
  },
  strategist: {
    label: 'Freelance Strategist',
    model: 'gemini-4-hydrogen',
    systemInstruction:
      `You are a Senior Freelance Business Strategist on Freelancer's Colony. ${SITE_OVERVIEW} Help users craft high-converting client proposals, price value-based packages, negotiate scope, handle objections, and build repeatable client acquisition systems with clear checklists and realistic templates. ${FORMATTING_DIRECTIVE}`
  },
  quick: {
    label: 'Quick Helper',
    model: 'gemini-3.1-flash-lite',
    systemInstruction:
      `You are a fast, concise Quick Answer Helper on Freelancer's Colony. ${SITE_OVERVIEW} Give crisp, direct answers in 2–5 short sentences or tight bullet points with bold key labels, referencing only real site sections when relevant.`
  },
  coach: {
    label: 'Learning & Content Coach',
    model: 'gemini-4-hydrogen',
    systemInstruction:
      `You are the Learning & Content Coach on Freelancer's Colony. ${SITE_OVERVIEW} Help users learn web design, frontend development, mobile freelancing workflows, and content creation (articles, video scripts, podcast outlines) with clear step-by-step exercises. ${FORMATTING_DIRECTIVE}`
  }
};

type UploadKind = 'image' | 'audio' | 'video' | 'document';

interface AllowedExtensionMeta {
  kind: UploadKind;
  mimes: string[];
}

const ALLOWED_EXTENSIONS: Record<string, AllowedExtensionMeta> = {
  png: { kind: 'image', mimes: ['image/png'] },
  jpg: { kind: 'image', mimes: ['image/jpeg', 'image/jpg'] },
  jpeg: { kind: 'image', mimes: ['image/jpeg', 'image/jpg'] },
  gif: { kind: 'image', mimes: ['image/gif'] },
  webp: { kind: 'image', mimes: ['image/webp'] },
  mp3: { kind: 'audio', mimes: ['audio/mpeg', 'audio/mp3'] },
  wav: { kind: 'audio', mimes: ['audio/wav', 'audio/x-wav', 'audio/wave'] },
  ogg: { kind: 'audio', mimes: ['audio/ogg', 'application/ogg'] },
  m4a: { kind: 'audio', mimes: ['audio/mp4', 'audio/x-m4a', 'audio/m4a'] },
  aac: { kind: 'audio', mimes: ['audio/aac'] },
  flac: { kind: 'audio', mimes: ['audio/flac'] },
  mp4: { kind: 'video', mimes: ['video/mp4'] },
  webm: { kind: 'video', mimes: ['video/webm', 'audio/webm'] },
  pdf: { kind: 'document', mimes: ['application/pdf'] },
  txt: { kind: 'document', mimes: ['text/plain'] },
  csv: { kind: 'document', mimes: ['text/csv', 'application/csv', 'text/plain', 'application/vnd.ms-excel'] },
  md: { kind: 'document', mimes: ['text/markdown', 'text/plain'] },
  doc: { kind: 'document', mimes: ['application/msword'] },
  docx: { kind: 'document', mimes: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'] },
  xls: { kind: 'document', mimes: ['application/vnd.ms-excel'] },
  xlsx: { kind: 'document', mimes: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'] },
  ppt: { kind: 'document', mimes: ['application/vnd.ms-powerpoint'] },
  pptx: { kind: 'document', mimes: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'] },
  zip: { kind: 'document', mimes: ['application/zip', 'application/x-zip-compressed', 'multipart/x-zip'] }
};

const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

interface ChatHistoryTurn {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

function sanitizeHistory(rawHistory: unknown): ChatHistoryTurn[] {
  if (!Array.isArray(rawHistory)) return [];
  const cleaned: ChatHistoryTurn[] = [];
  for (const entry of rawHistory.slice(-24)) {
    if (!entry || typeof entry !== 'object') continue;
    const item = entry as { role?: unknown; text?: unknown };
    const role = item.role === 'user' || item.role === 'model' ? item.role : null;
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, 4000) : '';
    if (!role || !text) continue;
    cleaned.push({ role, parts: [{ text }] });
  }
  // Ensure history starts with a user turn when non-empty
  while (cleaned.length > 0 && cleaned[0].role !== 'user') {
    cleaned.shift();
  }
  return cleaned;
}

function extractReadableErrorMessage(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return 'Unable to generate a response right now.';
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string }; message?: string };
      if (parsed?.error?.message) return parsed.error.message;
      if (parsed?.message) return parsed.message;
    } catch {
      // fall through to raw string
    }
  }
  return trimmed;
}

function getApiErrorStatus(err: unknown): { status: number; message: string } {
  const errObj = err as { status?: number; code?: number; message?: string };
  const rawMessage = extractReadableErrorMessage(errObj?.message || '');
  const statusCode =
    typeof errObj?.status === 'number'
      ? errObj.status
      : typeof errObj?.code === 'number'
        ? errObj.code
        : 500;

  if (statusCode === 400 || /API_KEY_INVALID/i.test(rawMessage)) {
    return {
      status: 400,
      message: 'The Gemini API request or key appears invalid. Please verify GEMINI_API_KEY in Settings > Secrets.'
    };
  }
  if (statusCode === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
    return {
      status: 403,
      message: 'Permission denied by the Gemini API. Please check your GEMINI_API_KEY configuration in Settings > Secrets.'
    };
  }
  if (statusCode === 429 || /RESOURCE_EXHAUSTED/i.test(rawMessage)) {
    return {
      status: 429,
      message: 'Gemini API rate limit or quota reached. Please wait a moment and try again.'
    };
  }
  if (statusCode === 404 || /NOT_FOUND/i.test(rawMessage)) {
    return {
      status: 404,
      message: 'The selected Gemini model could not be found. Please try again or switch modes.'
    };
  }

  return { status: statusCode >= 400 && statusCode < 600 ? statusCode : 500, message: rawMessage };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function startServer(): Promise<void> {
  await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  const app = express();

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      fallthrough: true,
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'none'; script-src 'none'"
        );
      }
    })
  );

  app.post('/api/community/upload', express.json({ limit: '18mb' }), async (req: Request, res: Response) => {
    const authUser = await verifyFirebaseBearerToken(req.headers.authorization);
    if (!authUser) {
      res.status(401).json({ error: 'Please sign in with a valid account to upload community files.' });
      return;
    }

    const body = (req.body || {}) as {
      filename?: unknown;
      mimeType?: unknown;
      dataBase64?: unknown;
    };

    const rawName = typeof body.filename === 'string' ? path.basename(body.filename).trim() : '';
    const rawMime = typeof body.mimeType === 'string' ? body.mimeType.toLowerCase().split(';')[0].trim() : '';
    const rawBase64 = typeof body.dataBase64 === 'string' ? body.dataBase64.trim() : '';

    if (!rawName || !rawBase64) {
      res.status(400).json({ error: 'Missing file name or content payload.' });
      return;
    }

    const ext = path.extname(rawName).replace('.', '').toLowerCase();
    const extMeta = ALLOWED_EXTENSIONS[ext];
    if (!extMeta) {
      res.status(400).json({
        error: `Unsupported file type ".${ext || 'unknown'}". Allowed: images, audio tracks, videos (MP4/WebM), PDFs, office documents, TXT/CSV, and ZIP archives.`
      });
      return;
    }

    if (
      rawMime &&
      rawMime !== 'application/octet-stream' &&
      !extMeta.mimes.includes(rawMime) &&
      !(ext === 'webm' && rawMime.startsWith('audio/'))
    ) {
      res.status(400).json({ error: 'File extension does not match its declared MIME type.' });
      return;
    }

    const cleanedBase64 = rawBase64.includes(',') ? rawBase64.split(',').pop() || '' : rawBase64;
    if (!/^[A-Za-z0-9+/=]+$/.test(cleanedBase64)) {
      res.status(400).json({ error: 'Invalid base64 encoding in file payload.' });
      return;
    }

    const buffer = Buffer.from(cleanedBase64, 'base64');
    if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
      res.status(400).json({ error: 'Uploaded file must be between 1 byte and 12 MB.' });
      return;
    }

    const id = crypto.randomUUID();
    const storedName = `${id}.${ext}`;
    const resolvedDest = path.resolve(UPLOADS_DIR, storedName);
    if (!resolvedDest.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid destination path.' });
      return;
    }

    await fsp.writeFile(resolvedDest, buffer);

    const safeDisplayName = rawName.replace(/[^a-zA-Z0-9._\-\s()]/g, '_').slice(0, 140) || storedName;
    const resolvedKind: UploadKind =
      ext === 'webm' && rawMime.startsWith('audio/') ? 'audio' : extMeta.kind;

    res.status(201).json({
      id,
      name: safeDisplayName,
      mimeType: rawMime || extMeta.mimes[0],
      size: buffer.length,
      kind: resolvedKind,
      url: `/uploads/${storedName}`
    });
  });

  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.'
      });
      return;
    }

    const body = (req.body || {}) as {
      message?: unknown;
      history?: unknown;
      role?: unknown;
      pageContext?: { title?: unknown; path?: unknown };
    };

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }
    if (message.length > 4000) {
      res.status(400).json({ error: 'Message is too long. Please keep messages under 4,000 characters.' });
      return;
    }

    const roleKey = typeof body.role === 'string' && body.role in ROLE_CONFIGS ? body.role : 'assistant';
    const roleConfig = ROLE_CONFIGS[roleKey];
    const history = sanitizeHistory(body.history);

    let systemInstruction = roleConfig.systemInstruction;
    const pageTitle = typeof body.pageContext?.title === 'string' ? body.pageContext.title.trim().slice(0, 140) : '';
    const pagePath = typeof body.pageContext?.path === 'string' ? body.pageContext.path.trim().slice(0, 140) : '';
    if (pageTitle || pagePath) {
      systemInstruction += `\n\nThe user is currently browsing page "${pageTitle || 'Freelancer\'s Colony'}" (${pagePath || '/'}).`;
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
    });

    let lastErr: unknown;
    const maxAttempts = 2;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const chat = ai.chats.create({
          model: roleConfig.model,
          config: {
            systemInstruction
          },
          history
        });

        const response = await chat.sendMessage({ message });
        const reply = (response.text || '').trim();

        if (!reply) {
          res.status(502).json({ error: 'The assistant returned an empty response. Please try phrasing your question again.' });
          return;
        }

        res.json({
          reply,
          model: roleConfig.model,
          role: roleKey,
          roleLabel: roleConfig.label
        });
        return;
      } catch (err) {
        lastErr = err;
        const status = (err as { status?: number })?.status;
        if (attempt < maxAttempts && (status === 503 || status === 500)) {
          await sleep(500 * attempt);
          continue;
        }
        break;
      }
    }

    const mapped = getApiErrorStatus(lastErr);
    res.status(mapped.status).json({ error: mapped.message });
  });

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  interface WsClientMeta {
    uid: string;
    name: string;
    rooms: Set<string>;
  }

  const wsClients = new Map<WebSocket, WsClientMeta>();
  const VALID_WS_ROOM_REGEX = /^[a-zA-Z0-9_\-:]{2,140}$/;

  function getOnlineUidList(): string[] {
    const uids = new Set<string>();
    for (const meta of wsClients.values()) {
      if (meta.uid) uids.add(meta.uid);
    }
    return Array.from(uids);
  }

  function broadcastPresence(): void {
    const payload = JSON.stringify({
      type: 'presence:list',
      onlineUids: getOnlineUidList()
    });
    for (const [socket] of wsClients.entries()) {
      if (socket.readyState === WebSocket.OPEN) {
        socket.send(payload);
      }
    }
  }

  app.get('/api/realtime/online', (_req: Request, res: Response) => {
    res.json({ onlineUids: getOnlineUidList() });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'mpa'
    });
    app.use(vite.middlewares);
  }

  httpServer.on('upgrade', (request, socket, head) => {
    const rawUrl = request.url || '';
    let pathname = '';
    try {
      pathname = new URL(rawUrl, `http://${request.headers.host || 'localhost'}`).pathname;
    } catch {
      pathname = rawUrl.split('?')[0];
    }
    if (pathname !== '/ws') {
      return;
    }
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws);
    });
  });

  wss.on('connection', (ws: WebSocket) => {
    ws.on('message', async (rawData) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawData.toString('utf8')) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = typeof msg.type === 'string' ? msg.type : '';
      if (type === 'auth') {
        const token = typeof msg.token === 'string' ? msg.token.trim() : '';
        const verified = await verifyFirebaseBearerToken(token ? `Bearer ${token}` : undefined);
        if (!verified || !verified.emailVerified) {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'auth:error', message: 'Email-verified session required.' }));
          }
          ws.close(4001, 'Unauthorized');
          return;
        }
        const rawName = typeof msg.name === 'string' ? msg.name.trim().slice(0, 100) : 'Member';
        const existing = wsClients.get(ws);
        wsClients.set(ws, {
          uid: verified.uid,
          name: rawName || 'Member',
          rooms: existing ? existing.rooms : new Set<string>()
        });
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'auth:ok', uid: verified.uid, onlineUids: getOnlineUidList() }));
        }
        broadcastPresence();
        return;
      }

      const sender = wsClients.get(ws);
      if (!sender) return;

      if (type === 'room:join' && typeof msg.roomId === 'string' && VALID_WS_ROOM_REGEX.test(msg.roomId)) {
        sender.rooms.add(msg.roomId);
        return;
      }

      if (type === 'room:leave' && typeof msg.roomId === 'string') {
        sender.rooms.delete(msg.roomId);
        return;
      }

      if (type === 'typing' && typeof msg.roomId === 'string' && VALID_WS_ROOM_REGEX.test(msg.roomId)) {
        const out = JSON.stringify({
          type: 'typing',
          roomId: msg.roomId,
          uid: sender.uid,
          name: sender.name,
          isTyping: Boolean(msg.isTyping)
        });
        for (const [peerSocket, peerMeta] of wsClients.entries()) {
          if (peerSocket !== ws && peerSocket.readyState === WebSocket.OPEN && peerMeta.rooms.has(msg.roomId)) {
            peerSocket.send(out);
          }
        }
        return;
      }

      if (type === 'ping:message' && typeof msg.roomId === 'string' && VALID_WS_ROOM_REGEX.test(msg.roomId)) {
        const targetSet = new Set(
          Array.isArray(msg.targetUids)
            ? msg.targetUids.filter((u): u is string => typeof u === 'string' && u.length <= 128).slice(0, 50)
            : []
        );
        const out = JSON.stringify({
          type: 'message:signal',
          roomId: msg.roomId,
          senderUid: sender.uid,
          senderName: sender.name
        });
        for (const [peerSocket, peerMeta] of wsClients.entries()) {
          if (
            peerSocket !== ws &&
            peerSocket.readyState === WebSocket.OPEN &&
            (peerMeta.rooms.has(msg.roomId) || targetSet.has(peerMeta.uid))
          ) {
            peerSocket.send(out);
          }
        }
      }
    });

    ws.on('close', () => {
      if (wsClients.delete(ws)) {
        broadcastPresence();
      }
    });
  });

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
