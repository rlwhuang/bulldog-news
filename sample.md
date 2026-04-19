# Mixed-Font Markdown Test

This is a paragraph of prose. It should render in a proportional (sans-serif) font. Notice how the letters *i* and *w* take different widths, which is the whole point of using a non-monospace font for reading long-form writing.

Some inline code in the middle of prose: use `const x = 42;` or ``echo `date` `` to run a command.

## Tables should be monospace

| Name      | Type    | Default |
|-----------|---------|---------|
| foo       | string  | "hello" |
| bar       | number  | 0       |
| baz       | boolean | false   |

The pipes above should line up vertically because the entire table is rendered in a fixed-width font.

## Fenced code blocks should be monospace

```ts
function greet(name: string): string {
  return `Hello, ${name}!`;
}

greet("world");
```

## Indented code blocks should also be monospace

    function indented() {
        return "this block uses 4-space indent";
    }

Back to prose — this sentence should render in the proportional font again.
