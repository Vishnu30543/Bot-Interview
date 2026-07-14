import { NextResponse } from 'next/server';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

const MAX_CHARS = 12000;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

// pdf2json is pure-Node, no DOM or canvas dependencies needed
function extractTextFromPdfBuffer(buffer: Buffer): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const PDFParser = require('pdf2json');

  return new Promise((resolve, reject) => {
    const parser = new PDFParser();

    parser.on('pdfParser_dataError', (err: { parserError: Error }) => {
      reject(err.parserError ?? new Error('PDF parse error'));
    });

    parser.on('pdfParser_dataReady', (pdfData: { Pages?: { Texts?: { R?: { T?: string }[] }[] }[] }) => {
      try {
        const pages = pdfData.Pages ?? [];
        const lines: string[] = [];

        for (const page of pages) {
          for (const textItem of page.Texts ?? []) {
            const fragments = textItem.R ?? [];
            const text = fragments
              .map((r) => decodeURIComponent(r.T ?? ''))
              .join('');
            if (text.trim()) lines.push(text);
          }
          lines.push('\n');
        }

        resolve(lines.join(' '));
      } catch (e) {
        reject(e);
      }
    });

    parser.parseBuffer(buffer);
  });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File too large. Maximum size is 5 MB.' }, { status: 400 });
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!['pdf', 'txt'].includes(ext ?? '')) {
      return NextResponse.json({ error: 'Only .pdf and .txt files are supported.' }, { status: 400 });
    }

    let text = '';

    if (ext === 'txt') {
      text = await file.text();
    } else if (ext === 'pdf') {
      const buffer = Buffer.from(await file.arrayBuffer());
      text = await extractTextFromPdfBuffer(buffer);
    }

    // Clean up excess whitespace
    text = text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();

    if (!text || text.length < 20) {
      return NextResponse.json(
        { error: 'Could not extract readable text from the file. Make sure the PDF contains selectable text (not a scanned image).' },
        { status: 400 },
      );
    }

    const truncated = text.length > MAX_CHARS;
    const finalText = truncated ? text.slice(0, MAX_CHARS) : text;

    return NextResponse.json({
      text: finalText,
      fileName: file.name,
      charCount: finalText.length,
      truncated,
    });
  } catch (error: any) {
    console.error('parse-kb error:', error?.message ?? error);
    return NextResponse.json(
      { error: 'Failed to parse file. Ensure the PDF is text-based, not a scanned image.' },
      { status: 500 },
    );
  }
}
