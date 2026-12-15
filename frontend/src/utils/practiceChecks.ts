import type { PracticeCheck } from '../types/hubschool';

export interface CheckEvaluationResult {
  id: string;
  description: string;
  type: PracticeCheck['type'];
  target: string;
  passed: boolean;
}

export interface PracticeEvaluationSummary {
  allPassed: boolean;
  results: CheckEvaluationResult[];
}

export function evaluatePracticeChecks(params: {
  checks: PracticeCheck[];
  code: string;
  consoleLines: string[];
  domResults?: Record<string, boolean>;
}): PracticeEvaluationSummary {
  const { checks, code, consoleLines, domResults = {} } = params;
  const fullConsole = consoleLines.join('\n');

  const results: CheckEvaluationResult[] = checks.map((check) => {
    let passed = false;

    switch (check.type) {
      case 'code-includes':
        passed = code.includes(check.target);
        break;
      case 'code-regex':
        try {
          passed = new RegExp(check.target, 'm').test(code);
        } catch {
          passed = false;
        }
        break;
      case 'output-includes':
        passed = fullConsole.includes(check.target);
        break;
      case 'dom-selector':
        passed = Boolean(domResults[check.target]);
        break;
      default:
        passed = false;
    }

    return {
      id: check.id,
      description: check.description,
      type: check.type,
      target: check.target,
      passed,
    };
  });

  return {
    allPassed: results.length > 0 && results.every((r) => r.passed),
    results,
  };
}
