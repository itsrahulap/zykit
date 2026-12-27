import { parseBlocks, parseInline, type Inline } from '../features/richText';

function Inlines({ parts }: { parts: Inline[] }) {
  return parts.map((p, i) => {
    if (p.kind === 'bold') return <strong key={i} className="rounded-sm bg-amber-200/60 px-0.5 font-semibold text-slate-900 dark:bg-amber-400/20 dark:text-amber-50">{p.text}</strong>;
    if (p.kind === 'italic') return <em key={i}>{p.text}</em>;
    if (p.kind === 'code')
      return (
        <code key={i} className="rounded-md bg-violet-100 px-1.5 py-0.5 font-mono text-[0.85em] text-violet-800 dark:bg-violet-500/20 dark:text-violet-200">
          {p.text}
        </code>
      );
    return <span key={i}>{p.text}</span>;
  });
}

/** One line of lightly marked-up text (bullets, prompts, answers). */
export function InlineText({ text }: { text: string }) {
  return <Inlines parts={parseInline(text)} />;
}

/** Multi-paragraph lesson text with bullet lists. */
export function RichText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <div className={`space-y-5 text-[17px] leading-8 text-slate-700 dark:text-slate-300 ${className}`}>
      {parseBlocks(text).map((b, i) =>
        b.kind === 'list' ? (
          <ul key={i} className="list-disc space-y-1.5 pl-6 marker:text-sky-500 dark:marker:text-sky-400">
            {b.items.map((item, j) => (
              <li key={j}>
                <Inlines parts={item} />
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>
            <Inlines parts={b.inlines} />
          </p>
        ),
      )}
    </div>
  );
}
