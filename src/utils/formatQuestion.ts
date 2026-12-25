export function cleanQuestionText(raw: string): string {
  if (!raw) return "";
  let s = raw;

  // Convert HTML breaks and paragraphs to newlines
  s = s.replace(/<br\s*\/?>/gi, "\n");
  s = s.replace(/<\/p>\s*<p[^>]*>/gi, "\n\n");
  s = s.replace(/<p[^>]*>/gi, "");
  s = s.replace(/<\/p>/gi, "\n");

  // Replace broken relative wp-content or local images with a clean note
  s = s.replace(
    /<img[^>]*src=["']?(?:\/|wp-content)[^"'>\s]*["']?[^>]*>/gi,
    " [Diagram: open GateOverflow link below] "
  );
  // Remove remaining img tags cleanly if broken
  s = s.replace(/<img[^>]*>/gi, " [Diagram on GateOverflow] ");

  // Strip [latex]...[/latex] wrappers cleanly and prettify common commands
  s = s.replace(/\[latex\]([\s\S]*?)\[\/latex\]/gi, (_, inner: string) =>
    prettifyLatex(inner)
  );
  s = s.replace(/\$\$([\s\S]*?)\$\$/g, (_, inner: string) =>
    prettifyLatex(inner)
  );
  s = s.replace(/\$([^$\n]+)\$/g, (_, inner: string) => prettifyLatex(inner));

  // Prettify basic HTML tags
  s = s.replace(/<pre[^>]*>([\s\S]*?)<\/pre>/gi, "\n$1\n");
  s = s.replace(/<code[^>]*>([\s\S]*?)<\/code>/gi, "$1");
  s = s.replace(/<li[^>]*>/gi, "\n• ");
  s = s.replace(/<\/?(?:ul|ol|li|strong|b|em|i|span|div|sub|sup|table|tr|td|th|thead|tbody)[^>]*>/gi, "");

  // Decode common HTML entities
  s = s
    .replace(/&nbsp;/gi, " ")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&le;/gi, "≤")
    .replace(/&ge;/gi, "≥")
    .replace(/&ne;/gi, "≠")
    .replace(/&times;/gi, "×")
    .replace(/&rarr;/gi, "→")
    .replace(/&minus;/gi, "−");

  // Clean excessive whitespace/newlines
  s = s.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  return s;
}

function prettifyLatex(tex: string): string {
  return tex
    .replace(/\\text\{([^}]*)\}/g, "$1")
    .replace(/\\mathrm\{([^}]*)\}/g, "$1")
    .replace(/\\mathbf\{([^}]*)\}/g, "$1")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "($1)/($2)")
    .replace(/\\sqrt\{([^}]*)\}/g, "√($1)")
    .replace(/\\times/g, "×")
    .replace(/\\cdot/g, "·")
    .replace(/\\leq|\\le/g, "≤")
    .replace(/\\geq|\\ge/g, "≥")
    .replace(/\\lt/g, "<")
    .replace(/\\gt/g, ">")
    .replace(/\\neq|\\ne/g, "≠")
    .replace(/\\infty/g, "∞")
    .replace(/\\rightarrow|\\to/g, "→")
    .replace(/\\Rightarrow/g, "⇒")
    .replace(/\\in/g, "∈")
    .replace(/\\notin/g, "∉")
    .replace(/\\cup/g, "∪")
    .replace(/\\cap/g, "∩")
    .replace(/\\subseteq/g, "⊆")
    .replace(/\\subset/g, "⊂")
    .replace(/\\Theta/g, "Θ")
    .replace(/\\Omega/g, "Ω")
    .replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β")
    .replace(/\\lambda/g, "λ")
    .replace(/\\sum/g, "∑")
    .replace(/\\log/g, "log")
    .replace(/\\bmod|\\mod/g, "mod")
    .replace(/\\left|\\right/g, "")
    .replace(/\\\{/g, "{")
    .replace(/\\\}/g, "}")
    .replace(/\\\\/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
