export const MAX_SANDBOX_CONSOLE_MESSAGES = 200;

export type SandboxConsoleLevel = 'log' | 'info' | 'warn' | 'error';

export interface SandboxConsoleEntry {
  id: string;
  level: SandboxConsoleLevel;
  text: string;
}

export interface BuildSandboxSrcDocParams {
  runId: number;
  html: string;
  css: string;
  jsCode: string;
  domSelectors: string[];
}

function escapeStyleTag(css: string): string {
  return css.replace(/<\/style/gi, '<\\/style');
}

function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

export function buildSandboxSrcDoc({
  runId,
  html,
  css,
  jsCode,
  domSelectors,
}: BuildSandboxSrcDocParams): string {
  const safeCss = escapeStyleTag(css);
  const serializedCode = safeJsonForScript(jsCode);
  const serializedSelectors = safeJsonForScript(domSelectors);
  const serializedRunId = safeJsonForScript(runId);

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0; padding: 12px; font-family: system-ui, -apple-system, sans-serif; color: #0f172a; background: #ffffff; }
    ${safeCss}
  </style>
</head>
<body>
  ${html}
  <script>
    (function () {
      var RUN_ID = ${serializedRunId};
      var MAX_MESSAGES = ${MAX_SANDBOX_CONSOLE_MESSAGES};
      var DOM_SELECTORS = ${serializedSelectors};
      var USER_CODE = ${serializedCode};
      var sentCount = 0;

      function formatArg(arg) {
        if (arg === null) return 'null';
        if (arg === undefined) return 'undefined';
        if (typeof arg === 'string') return arg;
        if (typeof arg === 'number' || typeof arg === 'boolean' || typeof arg === 'bigint') {
          return String(arg);
        }
        if (arg instanceof Error) {
          return arg.name + ': ' + arg.message;
        }
        try {
          return JSON.stringify(arg, null, 2);
        } catch (err) {
          return String(arg);
        }
      }

      function emit(payload) {
        if (payload.type === 'console') {
          if (sentCount >= MAX_MESSAGES) {
            if (sentCount === MAX_MESSAGES) {
              sentCount += 1;
              window.parent.postMessage({
                source: 'hubschool-sandbox',
                runId: RUN_ID,
                type: 'truncated',
                max: MAX_MESSAGES
              }, '*');
            }
            return;
          }
          sentCount += 1;
        }
        window.parent.postMessage(Object.assign({
          source: 'hubschool-sandbox',
          runId: RUN_ID
        }, payload), '*');
      }

      ['log', 'info', 'warn', 'error'].forEach(function (level) {
        var original = console[level];
        console[level] = function () {
          var args = Array.prototype.slice.call(arguments);
          var text = args.map(formatArg).join(' ');
          emit({ type: 'console', level: level, text: text });
          if (typeof original === 'function') {
            original.apply(console, args);
          }
        };
      });

      window.onerror = function (message, _source, lineno, colno) {
        emit({
          type: 'console',
          level: 'error',
          text: String(message) + (lineno ? ' (linha ' + lineno + ':' + colno + ')' : '')
        });
        return false;
      };

      window.addEventListener('unhandledrejection', function (event) {
        var reason = event && event.reason ? formatArg(event.reason) : 'Promise rejeitada sem tratamento';
        emit({
          type: 'console',
          level: 'error',
          text: 'UnhandledRejection: ' + reason
        });
      });

      function checkDomSelectors() {
        var results = {};
        for (var i = 0; i < DOM_SELECTORS.length; i += 1) {
          var selector = DOM_SELECTORS[i];
          try {
            results[selector] = document.querySelector(selector) !== null;
          } catch (e) {
            results[selector] = false;
          }
        }
        emit({ type: 'dom-check-results', results: results });
      }

      try {
        var runner = new Function(USER_CODE);
        runner();
      } catch (err) {
        emit({
          type: 'console',
          level: 'error',
          text: formatArg(err)
        });
      }

      checkDomSelectors();
      setTimeout(checkDomSelectors, 120);
      setTimeout(function () {
        emit({ type: 'execution-complete' });
      }, 150);
    })();
  </script>
</body>
</html>`;
}
