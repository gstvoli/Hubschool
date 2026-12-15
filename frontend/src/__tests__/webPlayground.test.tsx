import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { WebPlaygroundStudio } from '../components/WebPlaygroundStudio';
import { transpileTypeScript } from '../utils/tsTranspiler';
import { evaluatePracticeChecks } from '../utils/practiceChecks';

describe('WebPlaygroundStudio + transpilação TS + sandbox', () => {
  it('transpila TypeScript para ES2022 removendo anotações e reportando diagnósticos de sintaxe', () => {
    const ok = transpileTypeScript(
      `interface User { name: string }\nconst u: User = { name: 'Ana' };\nconsole.log(u.name);`
    );
    expect(ok.diagnostics).toHaveLength(0);
    expect(ok.jsCode).not.toContain('interface User');
    expect(ok.jsCode).toContain("const u = { name: 'Ana' };");

    const broken = transpileTypeScript(`const x: number = ;`);
    expect(broken.diagnostics.length).toBeGreaterThan(0);
  });

  it('renderiza iframe com sandbox="allow-scripts" SEM allow-same-origin e exibe aba JS Transpilado', async () => {
    const user = userEvent.setup();
    render(
      <WebPlaygroundStudio
        mode="web-ts"
        trackSlug="typescript"
        filename="main.ts"
        initialCode={`const msg: string = 'Olá TS';\nconsole.log(msg);`}
        initialHtml='<div id="app"></div>'
        initialCss=""
      />
    );

    const iframe = screen.getByTitle('Preview Sandbox');
    expect(iframe).toHaveAttribute('sandbox', 'allow-scripts');
    expect(iframe.getAttribute('sandbox')).not.toContain('allow-same-origin');

    await user.click(screen.getByRole('tab', { name: 'JS Transpilado' }));
    const transpiled = screen.getByLabelText('Código JavaScript transpilado');
    expect(transpiled.textContent).toContain("const msg = 'Olá TS';");
    expect(transpiled.textContent).not.toContain(': string');
  });

  it('avalia checks (output-includes, code-includes, code-regex, dom-selector) e dispara onChallengePassed', async () => {
    vi.useFakeTimers();
    const onChallengePassed = vi.fn().mockResolvedValue(undefined);

    render(
      <WebPlaygroundStudio
        mode="web-js"
        trackSlug="javascript"
        filename="app.js"
        initialCode={`const el = document.querySelector('#app');\nel.textContent = 'Pronto';\nconsole.log('Resultado: 42');`}
        initialHtml='<div id="app"></div>'
        checks={[
          { id: 'c1', description: 'Imprime 42', type: 'output-includes', target: 'Resultado: 42' },
          { id: 'c2', description: 'Usa querySelector', type: 'code-includes', target: 'querySelector' },
          { id: 'c3', description: 'Usa const', type: 'code-regex', target: '^const\\s+el' },
          { id: 'c4', description: 'Elemento #app presente', type: 'dom-selector', target: '#app' },
        ]}
        onChallengePassed={onChallengePassed}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Verificar Desafio' }));

    // Simula retorno do iframe via postMessage usando o runId ativo (execução inicial = 2, clicar Verificar = 3)
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            source: 'hubschool-sandbox',
            runId: 3,
            type: 'console',
            level: 'log',
            text: 'Resultado: 42',
          },
        })
      );
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            source: 'hubschool-sandbox',
            runId: 3,
            type: 'dom-check-results',
            results: { '#app': true },
          },
        })
      );
    });

    await act(async () => {
      vi.advanceTimersByTime(250);
    });

    expect(onChallengePassed).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Desafio aprovado e progresso salvo!')).toBeInTheDocument();

    vi.useRealTimers();
  });

  it('evaluatePracticeChecks reprova quando falta output ou seletor DOM', () => {
    const res = evaluatePracticeChecks({
      checks: [
        { id: '1', description: 'Log', type: 'output-includes', target: 'OK' },
        { id: '2', description: 'DOM', type: 'dom-selector', target: '.card' },
      ],
      code: 'console.log("x")',
      consoleLines: ['x'],
      domResults: { '.card': false },
    });

    expect(res.allPassed).toBe(false);
    expect(res.results.every((r) => !r.passed)).toBe(true);
  });
});
