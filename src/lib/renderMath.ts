/**
 * LaTeX in question HTML (JEE / NEET content): `\( ... \)` inline and `\[ ... \]` display.
 * KaTeX and its CSS load only when a block actually contains maths, so CAT pages pay nothing.
 */
const MATH = /\\\(|\\\[/;

export const hasMath = (html: string | null | undefined): boolean => !!html && MATH.test(html);

export async function renderMath(element: HTMLElement): Promise<void> {
  const [{ default: renderMathInElement }] = await Promise.all([
    import('katex/contrib/auto-render'),
    import('katex/dist/katex.min.css'),
  ]);
  renderMathInElement(element, {
    delimiters: [
      { left: '\\[', right: '\\]', display: true },
      { left: '\\(', right: '\\)', display: false },
    ],
    throwOnError: false,
  });
}
