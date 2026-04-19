import * as vscode from 'vscode';
import MarkdownIt from 'markdown-it';

export type ElementKind = 'tables' | 'fencedCode' | 'indentedCode' | 'inlineCode';

const md = new MarkdownIt({ html: false, linkify: false, typographer: false });

export function findMonospaceRanges(
  document: vscode.TextDocument,
  enabled: Set<ElementKind>
): vscode.Range[] {
  const text = document.getText();
  const tokens = md.parse(text, {});
  const blockRanges: vscode.Range[] = [];

  for (const token of tokens) {
    if (!token.map) continue;
    const [startLine, endLineExclusive] = token.map;

    if (token.type === 'table_open' && enabled.has('tables')) {
      blockRanges.push(lineRange(document, startLine, endLineExclusive));
    } else if (token.type === 'fence' && enabled.has('fencedCode')) {
      blockRanges.push(lineRange(document, startLine, endLineExclusive));
    } else if (token.type === 'code_block' && enabled.has('indentedCode')) {
      blockRanges.push(lineRange(document, startLine, endLineExclusive));
    }
  }

  const blockLines = new Set<number>();
  for (const r of blockRanges) {
    for (let ln = r.start.line; ln <= r.end.line; ln++) blockLines.add(ln);
  }

  const inlineRanges: vscode.Range[] = [];
  if (enabled.has('inlineCode')) {
    const inlineRe = /(`+)((?:(?!\1)[^\n])+)\1/g;
    for (let line = 0; line < document.lineCount; line++) {
      if (blockLines.has(line)) continue;
      const lineText = document.lineAt(line).text;
      inlineRe.lastIndex = 0;
      let match: RegExpExecArray | null;
      while ((match = inlineRe.exec(lineText)) !== null) {
        const start = match.index;
        const end = match.index + match[0].length;
        inlineRanges.push(new vscode.Range(line, start, line, end));
      }
    }
  }

  return [...blockRanges, ...inlineRanges].sort((a, b) => {
    if (a.start.line !== b.start.line) return a.start.line - b.start.line;
    return a.start.character - b.start.character;
  });
}

function lineRange(
  document: vscode.TextDocument,
  startLine: number,
  endLineExclusive: number
): vscode.Range {
  const lastLine = Math.min(document.lineCount - 1, Math.max(startLine, endLineExclusive - 1));
  const endChar = document.lineAt(lastLine).text.length;
  return new vscode.Range(startLine, 0, lastLine, endChar);
}
