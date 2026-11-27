/**
 * [INPUT]: Pure regex tokenizer (zero external dependencies)
 * [OUTPUT]: tokenizeLine, CodeTokenKind, CodeToken
 * [POS]: packages/laper-design/src/ai/CodeBlock/tokenize.ts
 * [PROTOCOL]: Update this header on change.
 */

export type CodeTokenKind = 'plain' | 'literal' | 'keyword' | 'call';

export interface CodeToken {
  text: string;
  kind: CodeTokenKind;
}

const KEYWORDS = [
  'import', 'from', 'export', 'default', 'async', 'function', 'const', 'let', 'var', 'await', 'return',
  'if', 'else', 'for', 'while', 'new', 'throw', 'try', 'catch', 'null', 'true', 'false', 'undefined',
];
const KEYWORD_SET = new Set(KEYWORDS);

const TOKEN_PATTERN = new RegExp(
  [
    '"(?:\\\\.|[^"\\\\])*"',
    "'(?:\\\\.|[^'\\\\])*'",
    '`[^`]*`',
    '\\b\\d+(?:\\.\\d+)?\\b',
    `\\b(?:${KEYWORDS.join('|')})\\b`,
    '[A-Za-z_$][\\w$]*(?=\\s*\\()',
  ].join('|'),
  'g',
);

function classify(text: string): CodeTokenKind {
  if (/^["'`]/.test(text) || /^\d/.test(text)) return 'literal';
  if (KEYWORD_SET.has(text)) return 'keyword';
  return 'call';
}

export function tokenizeLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let last = 0;
  for (const match of line.matchAll(TOKEN_PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) tokens.push({ text: line.slice(last, index), kind: 'plain' });
    tokens.push({ text: match[0], kind: classify(match[0]) });
    last = index + match[0].length;
  }
  if (last < line.length) tokens.push({ text: line.slice(last), kind: 'plain' });
  return tokens;
}
