import Anthropic from '@anthropic-ai/sdk';
import * as fs from 'fs-extra';
import * as path from 'path';
import { ConversionPrompt } from '../prompts/conversion';

const client = new Anthropic();

export interface ConversionResult {
  outputDir: string;
  filesCreated: string[];
  tokensUsed: number;
  rawResponse: string;
}

export async function convertWithClaude(
  prompt: ConversionPrompt,
  outputDir: string,
  onChunk?: (text: string) => void
): Promise<ConversionResult> {

  await fs.ensureDir(outputDir);

  let fullResponse = '';
  let inputTokens = 0;
  let outputTokens = 0;

  // Stream the response
  const stream = client.messages.stream({
    model: 'claude-opus-4-6',
    max_tokens: 16000,
    system: prompt.systemPrompt,
    messages: [{ role: 'user', content: prompt.userPrompt }],
  });

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      const chunk = event.delta.text;
      fullResponse += chunk;
      if (onChunk) onChunk(chunk);
    }
  }

  const finalMsg = await stream.finalMessage();
  inputTokens = finalMsg.usage.input_tokens;
  outputTokens = finalMsg.usage.output_tokens;

  // Save raw response for debugging
  await fs.writeFile(path.join(outputDir, '_claude_response.md'), fullResponse);

  // Parse and extract files from the response
  const filesCreated = await extractAndWriteFiles(fullResponse, outputDir);

  return {
    outputDir,
    filesCreated,
    tokensUsed: inputTokens + outputTokens,
    rawResponse: fullResponse,
  };
}

async function extractAndWriteFiles(response: string, outputDir: string): Promise<string[]> {
  const filesCreated: string[] = [];

  // Match code blocks with file paths: ```filepath/to/file.tsx or ```tsx\n// filename.tsx
  const patterns = [
    // Pattern 1: ```path/to/file.ext
    /```([^\n`]+\.[a-z]+)\n([\s\S]*?)```/g,
    // Pattern 2: // File: path/to/file.ext\n```lang\n...
    /\/\/ File: ([^\n]+)\n```[^\n]*\n([\s\S]*?)```/g,
    // Pattern 3: **path/to/file.ext**\n```lang\n...
    /\*\*([^*\n]+\.[a-z]+)\*\*\s*\n```[^\n]*\n([\s\S]*?)```/g,
  ];

  const extractedFiles = new Map<string, string>();

  for (const pattern of patterns) {
    let match;
    const regex = new RegExp(pattern.source, pattern.flags);
    while ((match = regex.exec(response)) !== null) {
      const filePath = match[1].trim();
      const content = match[2].trim();

      // Skip if not a valid file path
      if (!filePath.includes('.') || filePath.includes(' ') && !filePath.includes('/')) continue;

      // Normalize path
      const normalizedPath = filePath.replace(/^\//, '').replace(/^\.\//, '');
      if (!extractedFiles.has(normalizedPath)) {
        extractedFiles.set(normalizedPath, content);
      }
    }
  }

  // Write all extracted files
  for (const [filePath, content] of extractedFiles) {
    const fullPath = path.join(outputDir, filePath);
    await fs.ensureDir(path.dirname(fullPath));
    await fs.writeFile(fullPath, content, 'utf-8');
    filesCreated.push(filePath);
  }

  // If no files were parsed (response format varied), save everything as index guide
  if (filesCreated.length === 0) {
    const guidePath = path.join(outputDir, 'CONVERSION_OUTPUT.md');
    await fs.writeFile(guidePath, response, 'utf-8');
    filesCreated.push('CONVERSION_OUTPUT.md');
  }

  return filesCreated;
}
