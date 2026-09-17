/**
 * Source with comments removed, and nothing else removed.
 *
 * ---------------------------------------------------------------------------
 * WHY THIS IS A SCANNER AND NOT FIVE REGULAR EXPRESSIONS
 * ---------------------------------------------------------------------------
 * The purity guards previously sanitised their input with a chain of replaces: block comments,
 * line comments, then single-, double- and backtick-quoted strings. A mutation that added
 * `return fetch(u)` to `src/monitoring/normalize.ts` did not fail the "opens no socket" guard,
 * and the reason was the sanitiser rather than the pattern. That file contains regular
 * expressions holding an odd number of quote characters; the string-stripping replace treated
 * one of them as the start of a literal and ran to the next quote thousands of characters
 * later, taking 84% of the file with it — every exported function included. The guard had been
 * inspecting a sixth of the file it claimed to inspect.
 *
 * Stripping string literals was also wrong on its own terms. The disk and network patterns look
 * for `node:fs`, `node:https`, `node:net` and `node:dns`, and those appear ONLY inside a string
 * — an import specifier is a string literal. A sanitiser that removes string literals removes
 * the only place those can occur, so those four checks could never have fired at all.
 *
 * So: comments go, because the prose in this codebase is long and a guard must not match a
 * paragraph describing what the code declines to do. Strings stay, because that is where an
 * import specifier lives. Regular expression literals are replaced by an empty `//`, because
 * their contents are pattern text rather than behaviour, and a pattern that happens to spell
 * `fetch(` is not a network call.
 */

type Mode = 'code' | 'block' | 'line' | 'single' | 'double' | 'template' | 'regex';

/**
 * Whether a `/` at this point starts a regular expression rather than a division.
 *
 * The standard heuristic: a regex may begin where an expression may begin. Anything else is
 * division. Getting this wrong in the division direction leaks a pattern's text into the
 * scanned output, which can only produce a false positive a human then reads — the safe
 * direction. Getting it wrong the other way would hide code, which is the failure this file
 * exists to prevent.
 */
function regexMayStart(prevChar: string, prevWord: string): boolean {
  if (prevChar === '') return true;
  if ('(,=:[!&|?{};+-*%~^<>'.includes(prevChar)) return true;
  return [
    'return',
    'typeof',
    'case',
    'in',
    'of',
    'new',
    'delete',
    'void',
    'do',
    'yield',
    'await',
  ].includes(prevWord);
}

export function stripComments(text: string): string {
  let out = '';
  let mode: Mode = 'code';
  let prevChar = '';
  let prevWord = '';
  let i = 0;

  const remember = (c: string) => {
    if (/\s/.test(c)) return;
    prevChar = c;
    prevWord = /[A-Za-z0-9_$]/.test(c) ? prevWord + c : '';
  };

  while (i < text.length) {
    const c = text[i]!;
    const d = text[i + 1] ?? '';

    if (mode === 'code') {
      if (c === '/' && d === '*') {
        mode = 'block';
        i += 2;
        out += ' ';
        continue;
      }
      if (c === '/' && d === '/') {
        mode = 'line';
        i += 2;
        out += ' ';
        continue;
      }
      if (c === '/' && regexMayStart(prevChar, prevWord)) {
        mode = 'regex';
        i += 1;
        out += '//';
        continue;
      }
      if (c === "'") mode = 'single';
      else if (c === '"') mode = 'double';
      else if (c === '`') mode = 'template';
      out += c;
      remember(c);
      i += 1;
      continue;
    }

    if (mode === 'block') {
      if (c === '*' && d === '/') {
        mode = 'code';
        i += 2;
        prevChar = ' ';
        prevWord = '';
        continue;
      }
      i += 1;
      continue;
    }

    if (mode === 'line') {
      if (c === '\n') {
        mode = 'code';
        out += '\n';
        prevChar = '\n';
        prevWord = '';
      }
      i += 1;
      continue;
    }

    /* Inside a string, a template or a regex: escapes are opaque, and a newline ends nothing. */
    if (c === '\\') {
      if (mode !== 'regex') out += text.slice(i, i + 2);
      i += 2;
      continue;
    }
    if (mode === 'regex' && c === '[') {
      /* A character class may hold an unescaped `/`, which does not close the literal. */
      const end = text.indexOf(']', i + 1);
      i = end === -1 ? text.length : end + 1;
      continue;
    }
    const closes =
      (mode === 'single' && c === "'") ||
      (mode === 'double' && c === '"') ||
      (mode === 'template' && c === '`') ||
      (mode === 'regex' && c === '/');
    if (closes) {
      mode = 'code';
      if (mode === 'code' && c !== '/') out += c;
      prevChar = c === '/' ? ')' : c;
      prevWord = '';
      i += 1;
      continue;
    }
    if (mode !== 'regex') out += c;
    i += 1;
  }

  return out;
}
