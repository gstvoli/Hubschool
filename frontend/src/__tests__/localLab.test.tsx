import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { LocalLabStudio } from '../components/LocalLabStudio';

describe('LocalLabStudio (Laboratório Guiado PC Node.js & PHP)', () => {
  it('verifica código estático e chama onChallengePassed quando todos os checks passam', async () => {
    const user = userEvent.setup();
    const onChallengePassed = vi.fn().mockResolvedValue(undefined);

    render(
      <LocalLabStudio
        mode="local-node"
        trackSlug="nodejs"
        filename="servidor.mjs"
        initialCode={`import http from 'node:http';`}
        solutionCode={`import http from 'node:http';\nconst server = http.createServer((req, res) => res.end('ok'));`}
        expectedConsoleOutput={['Servidor ativo em http://127.0.0.1:3000']}
        checks={[
          { id: '1', description: 'Importa node:http', type: 'code-includes', target: 'node:http' },
          { id: '2', description: 'Usa createServer', type: 'code-regex', target: 'createServer\\s*\\(' },
        ]}
        localLab={{
          prerequisites: ['Node.js 22+'],
          quickCreatePowerShell: '',
          quickCreateBash: '',
          runCommand: 'node servidor.mjs',
          howToVerifyLocally: ['Acesse http://127.0.0.1:3000'],
          troubleshooting: ['Porta ocupada'],
        }}
        onChallengePassed={onChallengePassed}
      />
    );

    // Código inicial não tem createServer -> falha
    await user.click(screen.getByRole('button', { name: 'Verificar Código do Desafio' }));
    expect(onChallengePassed).not.toHaveBeenCalled();
    expect(screen.getByText('Pendente')).toBeInTheDocument();

    // Carrega solução -> passa
    await user.click(screen.getByRole('button', { name: 'Ver Solução' }));
    await user.click(screen.getByRole('button', { name: 'Verificar Código do Desafio' }));
    expect(onChallengePassed).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Código aprovado e progresso salvo!')).toBeInTheDocument();
  });

  it('gera comandos PowerShell e Bash dinamicamente com o código atual do editor PHP', async () => {
    const user = userEvent.setup();

    render(
      <LocalLabStudio
        mode="local-php"
        trackSlug="php"
        filename="app.php"
        initialCode={`<?php\ndeclare(strict_types=1);\necho "Inicial";`}
        localLab={{
          prerequisites: ['PHP 8.3+'],
          quickCreatePowerShell: '',
          quickCreateBash: '',
          runCommand: 'php app.php',
          howToVerifyLocally: ['Veja a saída no terminal'],
          troubleshooting: ['Verifique o PATH'],
        }}
      />
    );

    const editor = screen.getByLabelText('Editor app.php');
    fireEvent.change(editor, {
      target: { value: '<?php\ndeclare(strict_types=1);\necho "CodigoDoAluno123";' },
    });

    await user.click(screen.getByRole('tab', { name: 'Guia Prático para Rodar no PC' }));

    const psPre = screen.getByLabelText('Comando PowerShell gerado');
    const bashPre = screen.getByLabelText('Comando Bash gerado');

    expect(psPre.textContent).toContain('CodigoDoAluno123');
    expect(psPre.textContent).toContain('php app.php');
    expect(bashPre.textContent).toContain('CodigoDoAluno123');
    expect(bashPre.textContent).toContain('php app.php');
  });
});
