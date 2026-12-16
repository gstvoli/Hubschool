import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { ThemeProvider, THEME_STORAGE_KEY } from '../context/ThemeContext';
import { Layout } from '../components/Layout';

function renderWithTheme() {
  return render(
    <ThemeProvider>
      <MemoryRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<div>Conteúdo Inicial</div>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );
}

describe('ThemeProvider & Seletor de 7 Temas', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.classList.remove('dark');
  });

  it('alterna Claro/Escuro e seleciona Monokai/Dracula persistindo em localStorage', async () => {
    const user = userEvent.setup();
    renderWithTheme();

    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    // Abre menu de temas e escolhe Monokai
    await user.click(screen.getByRole('button', { name: 'Selecionar tema' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Monokai' }));

    expect(document.documentElement.getAttribute('data-theme')).toBe('monokai');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('monokai');

    // Botão rápido volta para Claro
    await user.click(screen.getByRole('button', { name: 'Alternar modo claro e escuro' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    // Botão rápido lembra último tema escuro (Monokai)
    await user.click(screen.getByRole('button', { name: 'Alternar modo claro e escuro' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('monokai');

    // Seleciona Dracula
    await user.click(screen.getByRole('button', { name: 'Selecionar tema' }));
    await user.click(screen.getByRole('menuitemradio', { name: 'Dracula' }));
    expect(document.documentElement.getAttribute('data-theme')).toBe('dracula');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dracula');
  });
});
