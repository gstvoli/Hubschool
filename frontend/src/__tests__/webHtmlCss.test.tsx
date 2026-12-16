import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WebPlaygroundStudio } from '../components/WebPlaygroundStudio';

describe('WebPlaygroundStudio modo web-html-css', () => {
  it('renderiza abas HTML/CSS/JS, preenche solutionHtml/solutionCss em Ver Solução e valida checks combinados', async () => {
    vi.useFakeTimers();
    const onChallengePassed = vi.fn().mockResolvedValue(undefined);

    render(
      <WebPlaygroundStudio
        mode="web-html-css"
        trackSlug="html-css"
        filename="index.html"
        initialHtml="<div class='box'>Inicial</div>"
        initialCss=".box { display: block; }"
        initialCode=""
        solutionHtml="<main class='grid-card'><h2>Título</h2></main>"
        solutionCss=".grid-card { display: grid; gap: 1rem; }"
        solutionCode=""
        checks={[
          { id: 'h1', description: 'Usa tag <main>', type: 'code-includes', target: '<main' },
          { id: 'c1', description: 'Usa display: grid', type: 'code-regex', target: 'display:\\s*grid' },
          { id: 'd1', description: 'Seletor .grid-card presente', type: 'dom-selector', target: '.grid-card' },
        ]}
        onChallengePassed={onChallengePassed}
      />
    );

    const iframe = screen.getByTitle('Preview Sandbox');
    expect(iframe).toHaveAttribute('sandbox', 'allow-scripts');
    expect(iframe.getAttribute('sandbox')).not.toContain('allow-same-origin');

    // Aplica solução multi-arquivo
    fireEvent.click(screen.getByRole('button', { name: 'Ver Solução' }));
    expect(screen.getByLabelText('Editor HTML')).toHaveValue(
      "<main class='grid-card'><h2>Título</h2></main>"
    );

    fireEvent.click(screen.getByRole('tab', { name: 'CSS' }));
    expect(screen.getByLabelText('Editor CSS')).toHaveValue(
      '.grid-card { display: grid; gap: 1rem; }'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Verificar Desafio' }));

    // runId inicial=2, Ver Solução=3, Verificar Desafio=4
    act(() => {
      window.dispatchEvent(
        new MessageEvent('message', {
          data: {
            source: 'hubschool-sandbox',
            runId: 4,
            type: 'dom-check-results',
            results: { '.grid-card': true },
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
});
