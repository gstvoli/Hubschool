import React from 'react';
import { parseMarkdown, type InlineToken } from '../utils/markdown';
import { CopyButton } from './CopyButton';

interface MarkdownRendererProps {
  content: string;
}

function renderInlineTokens(tokens: InlineToken[], keyPrefix: string): React.ReactNode[] {
  return tokens.map((token, index) => {
    const key = `${keyPrefix}-${index}`;
    switch (token.type) {
      case 'code':
        return (
          <code
            key={key}
            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-brand-700"
          >
            {token.value}
          </code>
        );
      case 'bold':
        return (
          <strong key={key} className="font-semibold text-slate-900">
            {token.value}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic">
            {token.value}
          </em>
        );
      case 'link':
        return (
          <a
            key={key}
            href={token.href}
            target={token.href.startsWith('http') ? '_blank' : undefined}
            rel={token.href.startsWith('http') ? 'noopener noreferrer' : undefined}
            className="font-medium text-brand-600 underline decoration-brand-300 underline-offset-2 hover:text-brand-700"
          >
            {token.label}
          </a>
        );
      case 'text':
      default:
        return <React.Fragment key={key}>{token.value}</React.Fragment>;
    }
  });
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const blocks = parseMarkdown(content);

  return (
    <div className="space-y-4 text-sm leading-relaxed text-slate-700">
      {blocks.map((block, index) => {
        const key = `md-${index}`;
        switch (block.type) {
          case 'heading': {
            if (block.level === 1) {
              return (
                <h1 key={key} className="text-xl font-bold text-slate-900 pt-2">
                  {renderInlineTokens(block.tokens, key)}
                </h1>
              );
            }
            if (block.level === 2) {
              return (
                <h2
                  key={key}
                  className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-1 pt-2"
                >
                  {renderInlineTokens(block.tokens, key)}
                </h2>
              );
            }
            if (block.level === 3) {
              return (
                <h3 key={key} className="text-base font-semibold text-slate-900 pt-1">
                  {renderInlineTokens(block.tokens, key)}
                </h3>
              );
            }
            return (
              <h4 key={key} className="text-sm font-semibold text-slate-900">
                {renderInlineTokens(block.tokens, key)}
              </h4>
            );
          }

          case 'paragraph':
            return <p key={key}>{renderInlineTokens(block.tokens, key)}</p>;

          case 'blockquote':
            return (
              <blockquote
                key={key}
                className="border-l-4 border-brand-400 bg-brand-50/50 px-4 py-2.5 text-slate-700 rounded-r-lg space-y-1"
              >
                {block.lines.map((lineTokens, lineIdx) => (
                  <p key={`${key}-q-${lineIdx}`}>
                    {renderInlineTokens(lineTokens, `${key}-q-${lineIdx}`)}
                  </p>
                ))}
              </blockquote>
            );

          case 'list':
            if (block.ordered) {
              return (
                <ol key={key} className="list-decimal space-y-1.5 pl-5">
                  {block.items.map((itemTokens, itemIdx) => (
                    <li key={`${key}-li-${itemIdx}`}>
                      {renderInlineTokens(itemTokens, `${key}-li-${itemIdx}`)}
                    </li>
                  ))}
                </ol>
              );
            }
            return (
              <ul key={key} className="list-disc space-y-1.5 pl-5">
                {block.items.map((itemTokens, itemIdx) => (
                  <li key={`${key}-li-${itemIdx}`}>
                    {renderInlineTokens(itemTokens, `${key}-li-${itemIdx}`)}
                  </li>
                ))}
              </ul>
            );

          case 'code':
            return (
              <div
                key={key}
                className="overflow-hidden rounded-lg border border-slate-200 bg-slate-900 text-slate-100"
              >
                <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-3 py-1.5">
                  <span className="font-mono text-xs uppercase text-slate-400">
                    {block.language || 'código'}
                  </span>
                  <CopyButton
                    text={block.code}
                    className="!border-slate-700 !bg-slate-800 !text-slate-200 hover:!bg-slate-700"
                  />
                </div>
                <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">
                  <code>{block.code}</code>
                </pre>
              </div>
            );

          case 'table':
            return (
              <div key={key} className="overflow-x-auto rounded-lg border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                  <thead className="bg-slate-50">
                    <tr>
                      {block.headers.map((headerTokens, hIdx) => (
                        <th
                          key={`${key}-th-${hIdx}`}
                          className="px-3 py-2 font-semibold text-slate-700"
                        >
                          {renderInlineTokens(headerTokens, `${key}-th-${hIdx}`)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {block.rows.map((row, rIdx) => (
                      <tr key={`${key}-tr-${rIdx}`}>
                        {row.map((cellTokens, cIdx) => (
                          <td key={`${key}-td-${rIdx}-${cIdx}`} className="px-3 py-2 text-slate-600">
                            {renderInlineTokens(cellTokens, `${key}-td-${rIdx}-${cIdx}`)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'hr':
            return <hr key={key} className="border-slate-200" />;

          default:
            return null;
        }
      })}
    </div>
  );
}
