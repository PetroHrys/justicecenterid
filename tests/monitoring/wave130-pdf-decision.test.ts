import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Wave 130 — the PDF extraction decision is a record, and the record is load-bearing.
 *
 * ---------------------------------------------------------------------------
 * WHY A DOCUMENT GETS A GUARD
 * ---------------------------------------------------------------------------
 * The decision to parse untrusted remote binaries is the riskiest one this monitoring system has
 * taken, and the only thing standing between "we evaluated it" and "we had already built it" is the
 * order of two commits and the content of one file. If the file can silently lose a threat, a
 * licence review, the termination requirement or the name of whoever answers for upgrades, the
 * decision quietly becomes ceremony.
 *
 * So the record is parsed here, and two things are tied to it rather than to memory: every
 * dependency in package.json must be either one the repository already had or the one the record
 * approves, at exactly the version it approves.
 */

const RECORD = 'docs/research/wave-130-pdf-extraction-decision.md';
const record = readFileSync(RECORD, 'utf8');

/** The section of the record that starts at a heading and ends at the next one. */
function section(title: string): string {
  const start = record.indexOf(`## ${title}`);
  if (start === -1) return '';
  const next = record.indexOf('\n## ', start + 3);
  return next === -1 ? record.slice(start) : record.slice(start, next);
}

/** Rows of the FIRST markdown table in a block, split into trimmed cells. A block may hold more. */
function tableRows(block: string): string[][] {
  const lines = block.split('\n');
  const start = lines.findIndex((line) => line.startsWith('|'));
  if (start === -1) return [];
  const end = lines.findIndex((line, index) => index > start && !line.startsWith('|'));
  return lines
    .slice(start, end === -1 ? undefined : end)
    .filter((line) => !/^\|\s*-+/.test(line))
    .slice(1)
    .map((line) =>
      line
        .slice(1, -1)
        .split(/(?<!\\)\|/)
        .map((cell) => cell.trim()),
    );
}

const THREATS = [
  'Parser vulnerability',
  'Decompression bomb',
  'Oversized page tree',
  'Deeply nested objects',
  'Malformed cross-reference table',
  'Embedded files',
  'JavaScript and actions in the PDF',
  'External references',
  'Encrypted document',
  'Font and encoding attacks',
  'Infinite or pathological parsing',
  'CPU exhaustion',
  'Memory exhaustion',
  'Temporary-file safety',
  'Source-body retention',
  'Log leakage',
  'Licence and supply-chain risk',
] as const;

/** What the repository depended on before this programme, measured at b5fc16c. */
const INHERITED_RUNTIME = ['next', 'react', 'react-dom'];
const INHERITED_DEV = [
  '@playwright/test',
  '@tailwindcss/postcss',
  '@types/node',
  '@types/react',
  '@types/react-dom',
  'eslint',
  'eslint-config-next',
  'prettier',
  'tailwindcss',
  'typescript',
  'vitest',
];

/** The single approval the record grants, read from the record rather than restated here. */
function approval(): { name: string; version: string } | undefined {
  const match = /It approves exactly one package, `([^`]+)` at `([^`]+)`/.exec(
    section('8. What this decision does not do'),
  );
  return match ? { name: match[1]!, version: match[2]! } : undefined;
}

describe('the decision exists and says what it decided', () => {
  it('states one verdict, APPROVED or REJECTED, at the top', () => {
    const verdicts = record.match(/\*\*Decision: (APPROVED|REJECTED)\b/g) ?? [];
    expect(verdicts, 'exactly one decision line').toHaveLength(1);
  });

  it('classifies all nine PDF sources, and marks the mirror and the duplicate', () => {
    const rows = tableRows(section('1. The use case'));
    const ids = rows.map((row) => row[0]!.replace(/`/g, ''));
    for (const id of [
      'jp-npa-police-of-japan-2020',
      'it-legge-121-1981',
      'pt-loic',
      'nz-policing-act',
      'ng-constitution',
      'ie-garda-trainee-booklet-2024',
      'us-bjs-training-academies-2022',
      'ie-garda-eligibility-regulations',
      'no-politiet-ressursanalyse-2024',
    ]) {
      expect(ids, id).toContain(id);
    }
    const nz = rows.find((row) => row[0]!.includes('nz-policing-act'))!;
    expect(nz.join(' '), 'the mirror must be named as one').toMatch(/\*\*mirror\*\*/);
    const duplicate = rows.find((row) => row[0]!.includes('ie-garda-eligibility-regulations'))!;
    expect(duplicate.join(' '), 'the duplicate must be named as one').toMatch(/same URL/);
  });

  it('weighs all seven architecture options and gives each a verdict', () => {
    const rows = tableRows(section('2. Options'));
    expect(rows).toHaveLength(7);
    for (const row of rows) expect(row[2], row[1]).toMatch(/ADOPTED|REJECTED|RETAINED/);
  });
});

describe('the threat model names every threat and answers each one', () => {
  const rows = tableRows(section('5. Threat model'));
  for (const threat of THREATS) {
    it(`"${threat}" is in the model with a mitigation`, () => {
      const row = rows.find((cells) => cells[0] === threat);
      expect(row, `the threat model has lost "${threat}"`).toBeDefined();
      expect(row![2]!.length, `"${threat}" has no mitigation`).toBeGreaterThan(40);
    });
  }
});

describe('no dependency is approved without a licence review', () => {
  const rows = tableRows(section('3. Dependency assessment'));

  it('every candidate records its licence and whether that licence was reviewed', () => {
    expect(rows.length).toBeGreaterThanOrEqual(5);
    for (const row of rows) {
      const [name, , licence, reviewed] = row;
      expect(licence, `${name} has no licence recorded`).toMatch(/\S/);
      expect(reviewed, `${name}: licence review not recorded`).toMatch(/^yes\b/);
    }
  });

  it('exactly one candidate is selected, and it is the one §8 approves', () => {
    const selected = rows.filter((row) => /\bSELECTED\b/.test(row[row.length - 1]!));
    expect(selected).toHaveLength(1);
    const granted = approval();
    expect(granted, '§8 must name the approved package and version').toBeDefined();
    expect(selected[0]![0]!.replace(/`/g, '')).toBe(granted!.name);
    expect(selected[0]![1]).toBe(granted!.version);
  });

  it('every refused candidate says why', () => {
    for (const row of rows.filter((cells) => /REJECTED/.test(cells[cells.length - 1]!))) {
      const name = row[0]!.replace(/`/g, '');
      /* A reason is a bolded paragraph naming the package, outside the table. */
      const reason =
        record.includes(`**\`${name}\`**`) || record.includes(`Why \`${name}\` is rejected`);
      expect(reason, `${name} is rejected without a recorded reason`).toBe(true);
    }
  });
});

describe('the gate holds the requirements that make extraction safe', () => {
  const rows = tableRows(section('6. Decision gate'));

  it('termination is a requirement, and it is met by killing the process', () => {
    const row = rows.find((cells) => /timeout/i.test(cells[0]!) && /terminat/i.test(cells[0]!));
    expect(row, 'the gate has lost the termination requirement').toBeDefined();
    expect(row![1]).toMatch(/^PASS/);
    expect(row![2]).toMatch(/SIGKILL|kill/);
  });

  it('every requirement the brief names is in the gate', () => {
    const names = rows.map((cells) => cells[0]!.toLowerCase()).join(' | ');
    for (const needed of [
      'byte cap',
      'page cap',
      'character cap',
      'deterministic',
      'comparability',
      'network',
      'body storage',
      'failure outcomes',
      'tooling only',
      'fixtures',
      'maintenance ownership',
    ]) {
      expect(names, `the gate has lost "${needed}"`).toContain(needed);
    }
  });

  it('an APPROVED decision has no failed requirement', () => {
    if (!/\*\*Decision: APPROVED/.test(record)) return;
    for (const row of rows) expect(row[1], row[0]).toMatch(/^PASS/);
  });
});

describe('somebody owns the dependency after it lands', () => {
  const ownership = section('7. Maintenance ownership');

  it('names an owner, and what they do about advisories, upgrades, the Node floor and exit', () => {
    expect(ownership, 'the maintenance-ownership section is missing').not.toBe('');
    expect(ownership).toMatch(/The owner is \*\*[^*]+\*\*/);
    for (const duty of [
      '**Advisories.**',
      '**Upgrades.**',
      '**The Node floor.**',
      '**Exit.**',
    ]) {
      expect(ownership, `ownership has lost ${duty}`).toContain(duty);
    }
  });
});

describe('the dependency set is exactly what was inherited plus what was approved', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };
  const granted = approval();

  it('no runtime dependency was added', () => {
    expect(Object.keys(pkg.dependencies).sort()).toEqual([...INHERITED_RUNTIME].sort());
  });

  it('every development dependency is inherited or is the approved one, at the approved exact version', () => {
    for (const [name, spec] of Object.entries(pkg.devDependencies)) {
      if (INHERITED_DEV.includes(name)) continue;
      expect(granted?.name, `${name} is not approved by ${RECORD}`).toBe(name);
      expect(spec, `${name} must be pinned exactly to ${granted?.version}`).toBe(
        granted?.version,
      );
    }
  });

  it('the lockfile carries the approved package at that version and nothing that depends on it', () => {
    if (!granted || !(granted.name in pkg.devDependencies)) return;
    const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')) as {
      packages: Record<string, { version?: string; dependencies?: Record<string, string> }>;
    };
    expect(lock.packages[`node_modules/${granted.name}`]?.version).toBe(granted.version);
    for (const [path, entry] of Object.entries(lock.packages)) {
      if (path === '') continue;
      expect(
        entry.dependencies?.[granted.name],
        `${path} depends on ${granted.name}`,
      ).toBeUndefined();
    }
  });

  it('what the approval brought into the lockfile is exactly what §8 names, and none of it installs anything', () => {
    if (!granted || !(granted.name in pkg.devDependencies)) return;
    const lock = JSON.parse(readFileSync('package-lock.json', 'utf8')) as {
      packages: Record<
        string,
        { version?: string; dev?: boolean; optional?: boolean; hasInstallScript?: boolean }
      >;
    };
    const canvas = /`@napi-rs\/canvas`\s+(\d+\.\d+\.\d+)/.exec(
      section('8. What this decision does not do'),
    );
    expect(canvas, '§8 must name the optional canvas package and its version').not.toBeNull();
    const brought = Object.entries(lock.packages).filter(
      ([path]) =>
        path === `node_modules/${granted.name}` ||
        path.startsWith('node_modules/@napi-rs/canvas'),
    );
    expect(brought.length, 'pdf.js, the canvas package and its eleven platform binaries').toBe(
      13,
    );
    for (const [path, entry] of brought) {
      expect(entry.dev, `${path} is not a development dependency`).toBe(true);
      expect(entry.hasInstallScript, `${path} runs an install script`).toBeUndefined();
      if (path === `node_modules/${granted.name}`) continue;
      expect(entry.optional, `${path} is not optional`).toBe(true);
      expect(entry.version, path).toBe(canvas![1]);
    }
  });
});
