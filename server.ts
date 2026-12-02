import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

interface RoleConfig {
  label: string;
  model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite';
  systemInstruction: string;
}

const SITE_OVERVIEW =
  "Freelancer's Colony sections: Home, Resources, Store (Digital Product Store), Education Hub, Content Creation, News/Updates, Community, About, Cart, and Support (FAQs, Help Center, Contact Us, Privacy Policy, Terms of Service, Refund Policy, Licensing).";

const ROLE_CONFIGS: Record<string, RoleConfig> = {
  assistant: {
    label: 'Colony Guide',
    model: 'gemini-4-hydrogen',
    systemInstruction:
      `You are the Freelancer's Colony Guide, a practical, friendly assistant on Freelancer's Colony—a platform for freelancers and mobile creators. ${SITE_OVERVIEW} Keep answers well-structured, concrete, and recommend only the actual sections listed above when guiding visitors.`
  },
  strategist: {
    label: 'Freelance Strategist',
    model: 'gemini-4-hydrogen',
    systemInstruction:
      `You are a Senior Freelance Business Strategist on Freelancer's Colony. ${SITE_OVERVIEW} Help users craft high-converting client proposals, price value-based packages, negotiate scope, handle objections, and build repeatable client acquisition systems with clear checklists and realistic templates.`
  },
  quick: {
    label: 'Quick Helper',
    model: 'gemini-3.1-flash-lite',
    systemInstruction:
      `You are a fast, concise Quick Answer Helper on Freelancer's Colony. ${SITE_OVERVIEW} Give crisp, direct answers in 2–5 short sentences or tight bullet points, referencing only real site sections when relevant.`
  },
  coach: {
    label: 'Learning & Content Coach',
    model: 'gemini-4-hydrogen',
    systemInstruction:
      `You are the Learning & Content Coach on Freelancer's Colony. ${SITE_OVERVIEW} Help users learn web design, frontend development, mobile freelancing workflows, and content creation (articles, video scripts, podcast outlines) with clear step-by-step exercises.`
  }
};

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
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
