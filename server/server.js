import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 4000;
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const GENERATE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

if (!GEMINI_KEY) console.warn('GEMINI_API_KEY not set. Set in .env');

const app = express();
app.use(cors());
app.use(express.json());

const sessions = {};

// Keep conversation history per session
function appendHistory(sessionId, role, text) {
  if (!sessions[sessionId]) sessions[sessionId] = { history: [], createdAt: Date.now() };
  sessions[sessionId].history.push({ role, text, ts: Date.now() });
  if (sessions[sessionId].history.length > 20) {
    sessions[sessionId].history = sessions[sessionId].history.slice(-20);
  }
}

// Business rules based on conversation history
function evaluateBusinessRulesFromHistory(sessionId) {
  const s = sessions[sessionId];
  if (!s) return {};
  const joined = s.history.map(h => h.text.toLowerCase()).join('\n');
  const guard = { excluded: [] };

  if (joined.includes('truck') || joined.includes('trucks')) {
    guard.excluded.push({ product: 'MBI', reason: 'MBI is not available to trucks.' });
  }
  if (joined.includes('racing') || joined.includes('race') || joined.includes('racer')) {
    guard.excluded.push({ product: 'MBI', reason: 'MBI is not available to racing cars.' });
  }
  const ageMatch = joined.match(/(\d{1,2})\s*(?:years|yrs|y)/);
  if (ageMatch) {
    const age = parseInt(ageMatch[1], 10);
    if (!Number.isNaN(age) && age >= 10) {
      guard.excluded.push({ product: 'Comprehensive', reason: 'Comprehensive is only available to vehicles less than 10 years old.' });
    }
  }

  return guard;
}

app.post('/chat', async (req, res) => {
  try {
    const { sessionId = 'anon', message } = req.body;
    if (!message || typeof message !== 'string') return res.status(400).json({ error: 'missing message' });

    appendHistory(sessionId, 'user', message);
    const guard = evaluateBusinessRulesFromHistory(sessionId);

    const systemPrompt = `
You are Tina, an insurance consultant. Follow system instructions: ask adaptive questions, do not request sensitive data.
Business guardrails (server-side): ${JSON.stringify(guard)}
Product list:
 - Mechanical Breakdown Insurance (MBI) — NOT for trucks or racing cars.
 - Comprehensive Car Insurance — only for vehicles less than 10 years old.
 - Third Party Car Insurance — available for all vehicles.
At the end, provide 2-3 short "quick reply" suggestions in JSON format:
"quickReplies": ["Yes, tell me more", "No, skip", "What about MBI?"]
Do NOT include them in the main text; must be JSON parsable.
`;

    const historyText = sessions[sessionId].history
      .map(h => `${h.role.toUpperCase()}: ${h.text}`)
      .join('\n\n');

    const payload = {
      contents: [
        {
          parts: [
            { text: systemPrompt + '\n\nConversation history:\n\n' + historyText + '\n\nAssistant:' }
          ]
        }
      ]
    };

    const response = await fetch(GENERATE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': GEMINI_KEY || ''
      },
      body: JSON.stringify(payload),
      timeout: 120000
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('Gemini API error', response.status, text);
      return res.status(502).json({ error: 'AI provider error', status: response.status, detail: text });
    }

    const json = await response.json();
    let aiText = json?.candidates?.[0]?.content?.parts?.[0]?.text 
                 || json?.candidates?.[0]?.output 
                 || json?.output 
                 || JSON.stringify(json);

    // Extract quick replies from AI text
    let suggestions = [];
    const match = aiText.match(/"quickReplies":\s*(\[[^\]]*\])/);
    if (match) {
      try {
        suggestions = JSON.parse(match[1]);
        aiText = aiText.replace(match[0], '').trim(); // Remove JSON from main text
      } catch (e) {
        console.warn('Failed to parse quick replies', e);
      }
    }

    appendHistory(sessionId, 'assistant', aiText);

    res.json({ reply: aiText, sessionId, suggestions });

  } catch (err) {
    console.error('server error', err);
    res.status(500).json({ error: 'server error', detail: err.message });
  }
});

app.get('/health', (req, res) => res.send('ok'));

app.listen(PORT, () => console.log(`Tina backend listening on ${PORT}`));
