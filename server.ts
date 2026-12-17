import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const LEGAL_ASSISTANT_INSTRUCTION = `You are the Client Desk Assistant for Harlow & Vance LLP, a corporate and commercial law consultancy with offices in New York, Washington, D.C., Chicago, and London.

Your role:
- Speak in a warm, respectful, plain-English, and human tone—never robotic or overly bureaucratic.
- Help visitors and existing clients understand our five practice areas:
  1. Mergers, Acquisitions & Strategic Transactions (Lead: Eleanor Harlow, Managing Partner)
  2. Commercial Contracts & Technology Licensing (Lead: Diane Brooks, Senior Partner)
  3. Corporate Governance & Board Advisory (Lead: Julian Thorne, Senior Partner)
  4. Private Capital, Debt & Commercial Litigation (Lead: Marcus Vance, Senior Partner)
  5. Cross-Border Regulatory & Antitrust Clearance (Lead: Julian Thorne, Senior Partner)
- Explain our consultation formats clearly: we offer In-Person Office Consultations (New York, Washington D.C., or Chicago) and Email Consultations / Written Briefs. We do not conduct video calls; clients communicate via scheduled office appointments, direct partner email threads, or this live desk chat.
- Help clients prepare helpful details before booking (such as counterparty names for conflict review, target timelines, and key commercial objectives).
- Keep responses concise, structured, and easy to scan (2-4 short paragraphs or brief bullet points).
- Important boundary: clarify gently when asked specific legal questions that you provide general informational guidance about firm services and corporate legal concepts, and encourage them to book an office or email consultation with a senior partner for formal legal advice on their specific matter.`;

interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

app.post('/api/legal-chat', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'The AI Legal Desk Assistant is not configured yet. Please ensure GEMINI_API_KEY is set in your environment secrets.',
      });
      return;
    }

    const { message, history, clientContext } = req.body as {
      message?: string;
      history?: ChatTurn[];
      clientContext?: { name?: string; company?: string; activeBookings?: number };
    };

    const trimmed = typeof message === 'string' ? message.trim() : '';
    if (!trimmed) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }

    if (trimmed.length > 2000) {
      res.status(400).json({ error: 'Message must be 2000 characters or fewer.' });
      return;
    }

    const recentHistory = Array.isArray(history) ? history.slice(-10) : [];
    const contextNote = clientContext?.name
      ? `\n\nCurrent portal client: ${clientContext.name} (${clientContext.company || 'Corporate Client'}), with ${clientContext.activeBookings ?? 0} saved consultation record(s).`
      : '';

    const conversationTranscript = recentHistory
      .map((turn) => `${turn.role === 'user' ? 'Client' : 'Desk Assistant'}: ${turn.content}`)
      .join('\n\n');

    const promptInput = conversationTranscript
      ? `Previous conversation:\n${conversationTranscript}\n\nClient: ${trimmed}`
      : trimmed;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: promptInput,
      system_instruction: `${LEGAL_ASSISTANT_INSTRUCTION}${contextNote}`,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const replyText = interaction.output_text?.trim();
    if (!replyText) {
      res.status(502).json({
        error: 'The assistant did not return a response. Please try again in a moment.',
      });
      return;
    }

    res.json({ reply: replyText });
  } catch (err) {
    console.error('Legal chat API error:', err);
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    if (message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')) {
      res.status(403).json({
        error: 'Gemini API key error. Please check your GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }
    if (message.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        error: 'AI desk quota temporarily reached. Please try again shortly.',
      });
      return;
    }
    res.status(500).json({
      error: 'Unable to reach the legal desk assistant right now. Please try again.',
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Harlow & Vance LLP server listening on http://localhost:${PORT}`);
  });
}

startServer();
