import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';
import Groq from 'groq-sdk';

// Clients will be instantiated lazily to avoid crashing on missing env vars

// ─── Groq models (primary) ────────────────────────────────────────────────────
const GROQ_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'gemma2-9b-it',
  'mixtral-8x7b-32768',
];

// ─── Gemini models (fallback) ─────────────────────────────────────────────────
const GEMINI_MODELS = [
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
  'gemini-1.5-flash-8b',
];

// ─── Local fallback evaluator ─────────────────────────────────────────────────
function localGenerateReport(conversation: { role: string; content: string }[]) {
  const technicalKeywords = [
    'algorithm', 'complexity', 'data structure', 'array', 'linked list', 'tree', 'graph',
    'dynamic programming', 'recursion', 'class', 'object', 'function', 'api', 'database',
    'sql', 'rest', 'http', 'async', 'promise', 'react', 'typescript', 'javascript', 'python',
    'design pattern', 'binary', 'search', 'sort', 'queue', 'stack', 'memory', 'cache', 'schema',
  ];

  // Pair questions with answers
  const pairs: { question: string; answer: string }[] = [];
  for (let i = 0; i < conversation.length - 1; i++) {
    if (conversation[i].role === 'assistant' && conversation[i + 1].role === 'user') {
      pairs.push({ question: conversation[i].content, answer: conversation[i + 1].content });
    }
  }

  const questions = pairs.map(({ question, answer }) => {
    const words = answer.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const lowerAnswer = answer.toLowerCase();
    const keywordsFound = technicalKeywords.filter((kw) => lowerAnswer.includes(kw));

    const keywordScore = Math.min(keywordsFound.length * 0.8, 4);
    let lengthScore = 0;
    if (wordCount >= 150) lengthScore = 3;
    else if (wordCount >= 80) lengthScore = 2.5;
    else if (wordCount >= 40) lengthScore = 2;
    else if (wordCount >= 15) lengthScore = 1;

    const score = Math.min(10, Math.max(4, Math.round(4 + keywordScore + lengthScore)));

    const strengths = wordCount >= 40
      ? ['Provided a detailed response']
      : ['Attempted to answer the question'];
    if (keywordsFound.length >= 2)
      strengths.push(`Used technical terminology (${keywordsFound.slice(0, 2).join(', ')})`);

    const weaknesses = wordCount < 40
      ? ['Could elaborate more with specific examples']
      : ['Consider adding concrete examples'];
    if (keywordsFound.length < 2)
      weaknesses.push('More technical vocabulary would improve the answer');

    return {
      question: question.slice(0, 200),
      answer: answer.slice(0, 300),
      score,
      strengths,
      weaknesses,
      feedback: score >= 7
        ? 'Good answer overall. Keep building on this depth.'
        : 'Solid attempt. Try to expand with more specifics next time.',
    };
  });

  const overallScore = questions.length > 0
    ? Math.round(questions.reduce((s, q) => s + q.score, 0) / questions.length)
    : 5;

  return {
    overallScore,
    overallFeedback: overallScore >= 7
      ? 'Strong performance overall. You demonstrated good technical knowledge throughout the interview.'
      : 'Good effort! Focus on expanding your answers with concrete examples and more technical depth.',
    strengths: ['Completed the interview', 'Engaged with all questions'],
    improvements: ['Add more specific examples', 'Use more precise technical terminology'],
    questions,
  };
}
// ──────────────────────────────────────────────────────────────────────────────

function parseReportJSON(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    const jsonMatch = text.match(/```(?:json)?\n?([\s\S]*?)\n?```/);
    if (jsonMatch) return JSON.parse(jsonMatch[1]);
    const objMatch = text.match(/\{[\s\S]*\}/);
    if (objMatch) return JSON.parse(objMatch[0]);
    throw new Error('Failed to parse report JSON');
  }
}

function buildPrompt(
  conversation: { role: string; content: string }[],
  kbText?: string | null,
) {
  const formatted = conversation
    .map((m) => `${m.role === 'user' ? 'Candidate' : 'Interviewer'}: ${m.content}`)
    .join('\n\n');

  let kbSection = '';
  if (kbText) {
    kbSection = `\n\nREFERENCE ANSWER KEY (from uploaded knowledge base):
Use the following expected answers / rubric to validate and score the candidate's responses more strictly.
Penalise answers that miss key concepts present in the answer key. Reference specific missing points in the feedback.

${kbText.slice(0, 8000)}
`;
  }

  return `You are an expert technical interviewer. Analyze the following interview transcript and produce a comprehensive evaluation report.${kbSection}

TRANSCRIPT:
${formatted}

Return ONLY a valid JSON object (no markdown, no extra text) with this exact schema:
{
  "overallScore": <integer 1-10>,
  "overallFeedback": "<2-3 sentence summary of the candidate's overall performance>",
  "strengths": ["<top strength 1>", "<top strength 2>", "<top strength 3>"],
  "improvements": ["<area to improve 1>", "<area to improve 2>", "<area to improve 3>"],
  "questions": [
    {
      "question": "<the interviewer's question, max 150 chars>",
      "answer": "<the candidate's answer, max 250 chars>",
      "score": <integer 1-10>,
      "strengths": ["<1-2 brief points>"],
      "weaknesses": ["<1-2 brief points>"],
      "feedback": "<1 sentence specific feedback>"
    }
  ]
}

Rules:
- Only include exchanges where the interviewer asked a substantive question and the candidate answered
- Be encouraging but honest
- Score generously (minimum 5 for any real attempt)${kbText ? '\n- Use the Reference Answer Key above to score with precision' : ''}
- Keep all text concise`;
}

// ─── PRIMARY: Groq ────────────────────────────────────────────────────────────
async function tryGroq(prompt: string, groqKey?: string | null): Promise<any | null> {
  const key = (groqKey || process.env.GROQ_API_KEY || '').trim();
  if (!key || key === 'your_groq_api_key_here') {
    console.warn('⚠ GROQ API key not configured — skipping Groq');
    return null;
  }

  const client = new Groq({ apiKey: key });

  for (const model of GROQ_MODELS) {
    try {
      const completion = await client.chat.completions.create({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4,
        max_tokens: 2048,
        response_format: { type: 'json_object' },
      });
      const text = completion.choices[0]?.message?.content ?? '';
      const report = parseReportJSON(text);
      console.log(`✓ Report generated with Groq/${model}`);
      return report;
    } catch (error: any) {
      const status = error?.status ?? error?.error?.code;
      const msg = error?.message ?? '';
      const is429 = status === 429 || msg.toLowerCase().includes('rate limit') || msg.toLowerCase().includes('quota');
      const is404 = status === 404 || msg.toLowerCase().includes('not found') || msg.toLowerCase().includes('does not exist');

      if (is404) { console.warn(`  [Groq/${model}] ✗ Not found — skipping`); continue; }
      if (is429) { console.warn(`  [Groq/${model}] ✗ Rate limited — trying next model`); continue; }
      console.warn(`  [Groq/${model}] ✗ Error (${status ?? 'unknown'}): ${msg.split('\n')[0]}`);
    }
  }

  console.warn('✗ All Groq models exhausted');
  return null;
}

// ─── FALLBACK: Gemini ─────────────────────────────────────────────────────────
async function tryGemini(prompt: string, geminiKey?: string | null): Promise<any | null> {
  const key = (geminiKey || process.env.GEMINI_API_KEY || '').trim();
  if (!key || key === 'your_gemini_api_key_here') {
    console.warn('⚠ GEMINI API key not configured — skipping Gemini');
    return null;
  }

  const client = new GoogleGenAI({ apiKey: key });

  for (const model of GEMINI_MODELS) {
    for (let attempt = 0; attempt <= 1; attempt++) {
      try {
        const response = await client.models.generateContent({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json' },
        });
        const report = parseReportJSON(response.text ?? '');
        console.log(`✓ Report generated with Gemini/${model}`);
        return report;
      } catch (error: any) {
        const status = error?.status ?? error?.httpStatus;
        const msg = error?.message ?? '';
        const is429 = status === 429 || msg.includes('RESOURCE_EXHAUSTED');
        const is404 = status === 404 || msg.includes('NOT_FOUND');
        const isLastAttempt = attempt === 1;

        if (is404) { console.warn(`  [Gemini/${model}] ✗ Not found — skipping`); break; }
        if (is429 && !isLastAttempt) {
          console.warn(`  [Gemini/${model}] ✗ Quota — retrying in 2s`);
          await new Promise((r) => setTimeout(r, 2000));
        } else if (is429 && isLastAttempt) {
          console.warn(`  [Gemini/${model}] ✗ Quota exceeded — trying next model`); break;
        } else {
          console.warn(`  [Gemini/${model}] ✗ Error (${status ?? 'unknown'}): ${msg.split('\n')[0]}`); break;
        }
      }
    }
  }

  console.warn('✗ All Gemini models exhausted');
  return null;
}

// ─── Route handler ────────────────────────────────────────────────────────────
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const conversation: { role: string; content: string }[] = body.conversation ?? [];
    const kbText: string | null = body.kbText ?? null;
    const groqKey: string | null = body.groqKey ?? null;
    const geminiKey: string | null = body.geminiKey ?? null;

    if (!conversation || conversation.length === 0) {
      return NextResponse.json({ error: 'Missing conversation' }, { status: 400 });
    }

    const userMessages = conversation.filter((m) => m.role === 'user');
    if (userMessages.length === 0) {
      return NextResponse.json({ error: 'No candidate answers found in conversation' }, { status: 400 });
    }

    const prompt = buildPrompt(conversation, kbText);

    // 1️⃣ Try Groq first
    let report = await tryGroq(prompt, groqKey);
    let provider = 'groq';

    // 2️⃣ Fallback to Gemini
    if (!report) {
      report = await tryGemini(prompt, geminiKey);
      provider = 'gemini';
    }

    // 3️⃣ Last resort: local rule-based report
    if (!report) {
      console.log('→ Using local rule-based report generator as final fallback');
      report = localGenerateReport(conversation);
      provider = 'local';
    }

    return NextResponse.json({
      report,
      ...(provider !== 'groq' ? { fallback: provider } : {}),
    });
  } catch (error: any) {
    console.error(`✗ Evaluate route error: ${error?.message?.split('\n')[0] ?? error}`);
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 });
  }
}
