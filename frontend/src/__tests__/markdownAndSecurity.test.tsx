import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkdownRenderer } from '../components/MarkdownRenderer';
import { buildSandboxSrcDoc } from '../utils/sandboxRunner';

describe('MarkdownRenderer (segurança XSS e elementos)', () => {
  it('renderiza títulos, listas, tabelas, citações e blocos de código com botão copiar', () => {
    const md = [
      '# Título Principal',
      '',
      '> Dica importante com **negrito** e `inline()`.',
      '',
      '- Item 1',
      '- Item 2',
      '',
      '| Recurso | Uso |',
      '|---|---|',
      '| const | Referência imutável |',
      '',
      '```js',
      'console.log("ok");',
      '```',
    ].join('\n');

    render(<MarkdownRenderer content={md} />);

    expect(screen.getByRole('heading', { name: 'Título Principal' })).toBeInTheDocument();
    expect(screen.getByText(/Dica importante com/)).toBeInTheDocument();
    expect(screen.getByText('negrito')).toBeInTheDocument();
    expect(screen.getByText('inline()')).toBeInTheDocument();
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Referência imutável')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copiar' })).toBeInTheDocument();
  });

  it('escapa HTML bruto e bloqueia links javascript: (zero XSS)', () => {
    const malicious = [
      '<script>window.__xss = true;</script>',
      '',
      '<img src="x" onerror="alert(1)" />',
      '',
      '[Clique aqui](javascript:alert(1)) e [Docs](https://developer.mozilla.org)',
    ].join('\n');

    const { container } = render(<MarkdownRenderer content={malicious} />);

    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('<script>window.__xss = true;</script>')).toBeInTheDocument();
    expect(screen.getByText('<img src="x" onerror="alert(1)" />')).toBeInTheDocument();

    // Link malicioso não vira <a href="javascript:...">
    expect(screen.queryByRole('link', { name: 'Clique aqui' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute(
      'href',
      'https://developer.mozilla.org/'
    );
  });

  it('gera srcDoc isolado com limite de 200 mensagens e escape de </style>', () => {
    const doc = buildSandboxSrcDoc({
      runId: 7,
      html: '<div id="box"></div>',
      css: 'body { color: red; }</style><script>alert(1)</script>',
      jsCode: 'console.log("oi");',
      domSelectors: ['#box'],
    });

    expect(doc).toContain('MAX_MESSAGES = 200');
    expect(doc).toContain('<\\/style>');
    expect(doc).toContain('postMessage');
  });
});
