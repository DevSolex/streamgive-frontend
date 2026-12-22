import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

import { LOCALES } from '../config';

const messagesDirectory = join(process.cwd(), 'messages');
const referenceLocale = 'en';

type Tree = Record<string, unknown>;

function loadLocale(locale: string): Tree {
  return JSON.parse(readFileSync(join(messagesDirectory, `${locale}.json`), 'utf8')) as Tree;
}

/** Flattens the messages into `path -> string`, walking objects and arrays. */
function flattenMessages(value: unknown, prefix = '', out: Record<string, string> = {}) {
  if (typeof value === 'string') {
    out[prefix] = value;
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => flattenMessages(item, `${prefix}[${index}]`, out));
  } else if (value !== null && typeof value === 'object') {
    for (const [key, child] of Object.entries(value as Tree)) {
      flattenMessages(child, prefix ? `${prefix}.${key}` : key, out);
    }
  }
  return out;
}

/** Index of the `}` that closes the `{` at `open`, or -1. */
function findClosingBrace(text: string, open: number): number {
  let depth = 0;
  for (let i = open; i < text.length; i += 1) {
    if (text[i] === '{') depth += 1;
    if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/** Splits `name, type, rest` at the first two top-level commas. */
function splitArgument(inner: string): [string, string | undefined, string] {
  const first = inner.indexOf(',');
  if (first === -1) return [inner.trim(), undefined, ''];
  const second = inner.indexOf(',', first + 1);
  if (second === -1) return [inner.slice(0, first).trim(), inner.slice(first + 1).trim(), ''];
  return [
    inner.slice(0, first).trim(),
    inner.slice(first + 1, second).trim(),
    inner.slice(second + 1),
  ];
}

/**
 * Lists every placeholder in an ICU message, such as `count:plural[one,other]`
 * or `name`, including the ones nested inside plural and select branches.
 */
function describePlaceholders(message: string, out = new Set<string>()): Set<string> {
  let i = 0;
  while (i < message.length) {
    if (message[i] !== '{') {
      i += 1;
      continue;
    }
    const close = findClosingBrace(message, i);
    if (close === -1) {
      out.add('<unbalanced brace>');
      break;
    }
    const [name, type, rest] = splitArgument(message.slice(i + 1, close));
    if (type === 'plural' || type === 'select' || type === 'selectordinal') {
      const forms: string[] = [];
      let j = 0;
      while (j < rest.length) {
        const open = rest.indexOf('{', j);
        if (open === -1) break;
        const form = rest.slice(j, open).trim();
        const end = findClosingBrace(rest, open);
        if (end === -1) break;
        forms.push(form);
        describePlaceholders(rest.slice(open + 1, end), out);
        j = end + 1;
      }
      out.add(`${name}:${type}[${[...forms].sort().join(',')}]`);
    } else {
      out.add(type ? `${name}:${type}` : name);
    }
    i = close + 1;
  }
  return out;
}

const sorted = (set: Set<string>) => [...set].sort();

describe('message placeholder parity', () => {
  const reference = flattenMessages(loadLocale(referenceLocale));

  const locales = readdirSync(messagesDirectory)
    .filter((file) => file.endsWith('.json'))
    .map((file) => file.replace(/\.json$/, ''))
    .filter(
      (locale) => locale !== referenceLocale && (LOCALES as readonly string[]).includes(locale),
    )
    .sort();

  it('uses the same placeholders and plural forms as en.json in every locale', () => {
    const mismatches: string[] = [];

    for (const locale of locales) {
      const messages = flattenMessages(loadLocale(locale));

      for (const [path, english] of Object.entries(reference)) {
        const translated = messages[path];
        if (translated === undefined) continue; // missing keys are the key parity test's job

        const expected = sorted(describePlaceholders(english));
        const actual = sorted(describePlaceholders(translated));

        if (expected.join('|') !== actual.join('|')) {
          mismatches.push(
            `${locale}.json ${path}\n    expected: ${expected.join(', ') || '(none)'}\n    actual:   ${actual.join(', ') || '(none)'}`,
          );
        }
      }
    }

    expect(
      mismatches,
      mismatches.length > 0 ? `Placeholder mismatches:\n${mismatches.join('\n')}` : undefined,
    ).toEqual([]);
  });
});
