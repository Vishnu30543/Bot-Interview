# AI Interview Assistant

A real-time voice-based AI interview platform built with Next.js. It features a conversational AI agent (via [Vapi](https://vapi.ai/)) that conducts interviews, followed by an automated performance evaluation using large language models (via [Groq](https://groq.com/) and [Gemini](https://ai.google.dev/)).

## Features

- **Real-time Voice Interviews:** Converse naturally with an AI interviewer using the Vapi Web SDK.
- **Knowledge Base Uploads:** Upload PDF documents (like a resume, job description, or rubric) which the AI will use to guide the conversation and evaluate the answers.
- **Automated Evaluations:** After the interview, click "Get Report" to generate a detailed JSON-based feedback report evaluating the candidate's answers.
- **Bring Your Own Keys (BYOK):** The platform features a generous 8-interview free trial. Afterwards, users can supply their own API keys via the sleek Settings UI to unlock unlimited access, bypassing global rate limits entirely.

## Tech Stack

- **Framework:** [Next.js](https://nextjs.org/) (React)
- **Voice AI:** [@vapi-ai/web](https://www.npmjs.com/package/@vapi-ai/web)
- **Language Models:**
  - `groq-sdk` (Primary logic & evaluation via Llama/Mixtral)
  - `@google/genai` (Fallback logic via Gemini)
- **PDF Parsing:** `pdf-parse`, `pdf2json`, `pdfjs-dist`
- **Icons:** `lucide-react`
- **Styling:** Vanilla CSS Modules

## Getting Started

### Prerequisites

You need Node.js installed on your machine.

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the root of the project with the following keys. (You can provide a default/trial key for the first 8 calls).

```env
NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_vapi_public_key_here
GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## How It Works

1. **Start Flow:** Upon clicking "Start Interview", the application consumes a "Free Trial" quota (tracked via `localStorage`). If exhausted, the user is prompted to input their own API keys.
2. **The Interview:** The Vapi client is instantiated dynamically with either the environment default key or the user's custom key. It maintains the conversation state and displays live transcripts.
3. **The Evaluation:** Once ended, the frontend sends the conversation history (and any parsed PDF text) to the `/api/evaluate` route. 
4. **Backend Processing:** The backend lazily instantiates the Groq or Gemini SDKs using either the custom keys passed from the client or the server environment defaults. It then returns a structured evaluation report.

## License

This project is private and intended for internal use.
