import axios from 'axios';
import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const geminiClient = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash'];
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROMPT_TEMPLATE = `You are an emergency incident classifier for an NGO coordination system in India.
Analyze this image and the caption provided.
Respond ONLY with a valid JSON object, no markdown, no extra text:
{
  "need_type": "<one of: water, food, medical, shelter, flood, fire, other>",
  "severity": <integer 1-10>,
  "people_affected": <integer, estimate from context>,
  "summary": "<1 sentence description of the incident>",
  "urgency_reason": "<why this severity was assigned>"
}`;

function cleanJsonText(text) {
  const trimmed = text?.trim() || '{}';
  if (trimmed.startsWith('```')) {
    return trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  return trimmed;
}

function parseIncidentJson(rawText) {
  const primary = cleanJsonText(rawText);
  try {
    return JSON.parse(primary);
  } catch {
    const start = primary.indexOf('{');
    const end = primary.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(primary.slice(start, end + 1));
    }
    throw new Error('No JSON object found in model response');
  }
}

async function fetchImageAsBase64(imageUrl) {
  if (imageUrl?.startsWith('/uploads/')) {
    const localPath = path.join(__dirname, '..', imageUrl);
    const fileBuffer = await fs.readFile(localPath);
    const ext = path.extname(localPath).toLowerCase();
    const mimeType = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
    return { base64Data: fileBuffer.toString('base64'), mimeType };
  }

  const response = await axios.get(imageUrl, { responseType: 'arraybuffer' });
  const mimeType = response.headers['content-type'] || 'image/jpeg';
  const base64Data = Buffer.from(response.data).toString('base64');
  return { base64Data, mimeType };
}

export async function extractIncident(imageUrl, caption = '') {
  if (!geminiClient) {
    return {
      need_type: 'other',
      severity: 6,
      people_affected: 25,
      summary: caption || 'Community incident reported via WhatsApp.',
      urgency_reason: 'Mock AI response used because GEMINI_API_KEY is missing.',
    };
  }

  try {
    const { base64Data, mimeType } = await fetchImageAsBase64(imageUrl);
    let lastError = null;
    for (const modelName of GEMINI_MODELS) {
      try {
        const model = geminiClient.getGenerativeModel({ model: modelName });
        const geminiResponse = await model.generateContent([
          `${PROMPT_TEMPLATE}\n\nCaption: ${caption}`,
          {
            inlineData: {
              data: base64Data,
              mimeType,
            },
          },
        ]);

        const raw = geminiResponse.response?.text();
        const parsed = parseIncidentJson(raw);
        return {
          need_type: parsed.need_type || 'other',
          severity: Number(parsed.severity) || 5,
          people_affected: Number(parsed.people_affected) || 10,
          summary: parsed.summary || caption || 'Incident identified from incoming media.',
          urgency_reason: parsed.urgency_reason || 'Fallback urgency reason applied.',
        };
      } catch (modelError) {
        lastError = modelError;
        console.warn(`Gemini model ${modelName} failed: ${modelError.message}`);
      }
    }
    throw lastError || new Error('All Gemini models failed');
  } catch (error) {
    console.error('AI extraction failed:', error.message);
    return {
      need_type: 'other',
      severity: 5,
      people_affected: 10,
      summary: caption || 'Incident reported via WhatsApp.',
      urgency_reason: 'AI parsing failed; fallback values used.',
    };
  }
}
