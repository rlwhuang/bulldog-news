import * as vscode from 'vscode';
import { findMonospaceRanges, ElementKind } from './parser';

const CONFIG_SECTION = 'markdownMixedFont';
const DEBOUNCE_MS = 150;

let monoDecorationType: vscode.TextEditorDecorationType | undefined;
const pendingTimers = new Map<string, NodeJS.Timeout>();

export function activate(context: vscode.ExtensionContext): void {
  rebuildDecorationType();
  void syncBaseFont();

  for (const editor of vscode.window.visibleTextEditors) {
    updateDecorations(editor);
  }

  context.subscriptions.push(
    vscode.window.onDidChangeVisibleTextEditors((editors) => {
      for (const editor of editors) updateDecorations(editor);
    }),
    vscode.workspace.onDidChangeTextDocument((event) => {
      for (const editor of vscode.window.visibleTextEditors) {
        if (editor.document === event.document) scheduleUpdate(editor);
      }
    }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (!event.affectsConfiguration(CONFIG_SECTION)) return;
      rebuildDecorationType();
      void syncBaseFont();
      for (const editor of vscode.window.visibleTextEditors) {
        updateDecorations(editor);
      }
    }),
    { dispose: () => disposeDecorationType() }
  );
}

export function deactivate(): void {
  disposeDecorationType();
  for (const timer of pendingTimers.values()) clearTimeout(timer);
  pendingTimers.clear();
}

function rebuildDecorationType(): void {
  disposeDecorationType();
  const monoFont = vscode.workspace
    .getConfiguration(CONFIG_SECTION)
    .get<string>('monospaceFont', 'Menlo, Monaco, "Courier New", monospace');
  monoDecorationType = vscode.window.createTextEditorDecorationType({
    textDecoration: `none; font-family: ${monoFont};`
  });
}

function disposeDecorationType(): void {
  if (monoDecorationType) {
    monoDecorationType.dispose();
    monoDecorationType = undefined;
  }
}

function scheduleUpdate(editor: vscode.TextEditor): void {
  const key = editor.document.uri.toString();
  const existing = pendingTimers.get(key);
  if (existing) clearTimeout(existing);
  const timer = setTimeout(() => {
    pendingTimers.delete(key);
    updateDecorations(editor);
  }, DEBOUNCE_MS);
  pendingTimers.set(key, timer);
}

function updateDecorations(editor: vscode.TextEditor): void {
  if (editor.document.languageId !== 'markdown' || !monoDecorationType) return;
  const enabled = new Set(
    vscode.workspace
      .getConfiguration(CONFIG_SECTION)
      .get<ElementKind[]>('widthSensitiveElements', [
        'tables',
        'fencedCode',
        'indentedCode',
        'inlineCode'
      ])
  );
  const ranges = findMonospaceRanges(editor.document, enabled);
  editor.setDecorations(monoDecorationType, ranges);
}

async function syncBaseFont(): Promise<void> {
  const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
  if (!config.get<boolean>('setBaseFont', true)) return;
  const proportional = config.get<string>('proportionalFont');
  if (!proportional) return;

  const target = vscode.workspace.workspaceFolders
    ? vscode.ConfigurationTarget.Workspace
    : vscode.ConfigurationTarget.Global;

  const editorConfig = vscode.workspace.getConfiguration('', { languageId: 'markdown' } as vscode.ConfigurationScope);
  const current = editorConfig.get<string>('editor.fontFamily');
  if (current === proportional) return;

  try {
    await editorConfig.update('editor.fontFamily', proportional, target, true);
  } catch (err) {
    console.warn('markdown-mixed-font: failed to sync [markdown].editor.fontFamily', err);
  }
}
