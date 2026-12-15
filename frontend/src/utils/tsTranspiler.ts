import ts from 'typescript';

export interface TsDiagnosticItem {
  line: number | null;
  column: number | null;
  code: number;
  category: 'erro' | 'aviso' | 'info';
  message: string;
}

export interface TsTranspileResult {
  jsCode: string;
  diagnostics: TsDiagnosticItem[];
}

function mapCategory(category: ts.DiagnosticCategory): TsDiagnosticItem['category'] {
  if (category === ts.DiagnosticCategory.Error) return 'erro';
  if (category === ts.DiagnosticCategory.Warning) return 'aviso';
  return 'info';
}

export function transpileTypeScript(sourceCode: string): TsTranspileResult {
  const result = ts.transpileModule(sourceCode, {
    fileName: 'main.ts',
    reportDiagnostics: true,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.None,
      strict: true,
      removeComments: false,
    },
  });

  const diagnostics: TsDiagnosticItem[] = (result.diagnostics ?? []).map((diag) => {
    let line: number | null = null;
    let column: number | null = null;

    if (diag.file && typeof diag.start === 'number') {
      const pos = diag.file.getLineAndCharacterOfPosition(diag.start);
      line = pos.line + 1;
      column = pos.character + 1;
    }

    return {
      line,
      column,
      code: diag.code,
      category: mapCategory(diag.category),
      message: ts.flattenDiagnosticMessageText(diag.messageText, '\n'),
    };
  });

  return {
    jsCode: result.outputText,
    diagnostics,
  };
}
