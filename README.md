# Markdown Mixed-Font Editor

**Created with Claude Opus 4.6. **

Edit Markdown in a proportional (serif/sans-serif) font for comfortable prose reading, while tables, code blocks, and inline code are automatically rendered in a monospace font so column alignment holds.

This is **not** a WYSIWYG editor. Markdown symbols (`#`, `*`, `|`, etc.) remain visible as literal text. The extension only re-fonts width-sensitive regions.

## How it works

- On activation, the extension writes your configured proportional font into `[markdown].editor.fontFamily` so prose renders in a readable typeface.
- It parses the Markdown with `markdown-it` and applies a text decoration to tables, fenced code blocks, and indented code blocks, and scans lines for inline `` `code` `` spans.
- The monospace font is injected via the editor's `textDecoration` style, re-applied whenever the document changes.

## Settings

| Setting | Default | Purpose |
|---------|---------|---------|
| `markdownMixedFont.proportionalFont` | system sans-serif stack | Font applied to Markdown prose. |
| `markdownMixedFont.monospaceFont` | `Menlo, Monaco, "Courier New", monospace` | Font applied to width-sensitive ranges. |
| `markdownMixedFont.widthSensitiveElements` | all four | Subset of `tables`, `fencedCode`, `indentedCode`, `inlineCode` to decorate. |
| `markdownMixedFont.setBaseFont` | `true` | Whether the extension manages `[markdown].editor.fontFamily`. Disable if you want to set the base font yourself. |

## Development

```sh
npm install
npm run compile
```

Then press **F5** in VSCode to launch an Extension Development Host and open a Markdown file.

## Known limitations

- Per-range font changes use an unofficial `textDecoration` CSS-injection technique. A future VSCode release could break it.
- The editor's column grid is computed from the base font's metrics, so cursor positioning inside monospace regions may be slightly off. Alignment *within* a given table or code block (what matters for readability) is preserved.
- Inline-code detection is a regex pass rather than a full CommonMark parse, so unusual constructs may differ from VSCode's built-in Markdown preview.
