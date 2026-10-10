/**
 * Synthetic CLML, built in the test, so no publisher's document is ever committed.
 *
 * The shape follows what legislation.gov.uk serves for one section: a `Legislation` root in the
 * CLML namespace, `ukm:Metadata` with the edition and the unapplied effects, and a body that nests
 * the provision inside its Part and its heading group. The words are invented. Only the structure
 * is the publisher's, because the structure is what the model reads.
 */

export const CLML_NS = 'http://www.legislation.gov.uk/namespaces/legislation';
export const CITATION = 'https://www.example-legislation.test/ukpga/1999/1/section/24';
const DOC_URI = 'http://www.example-legislation.test/ukpga/1999/1/section/24';

export interface EffectSpec {
  id: string;
  type?: string;
  provisions?: string;
  requiresApplied?: boolean;
  inForce?: { date?: string; applied?: boolean; prospective?: boolean }[];
  /** Volatile attributes the publisher changes on its own; the model must ignore them. */
  row?: number;
  modified?: string;
}

export interface ClmlSpec {
  heading?: string;
  paras?: string[];
  extent?: string;
  /** Extent on the Part, used when the provision itself declares none. */
  partExtent?: string;
  part?: string;
  status?: string;
  match?: string;
  edition?: string;
  effects?: EffectSpec[];
  /** The DocumentURI the provision carries. */
  documentUri?: string;
  /** Replace the root element's opening tag. */
  rootOpen?: string;
  /** Text to prepend before the root, e.g. a DOCTYPE. */
  prologue?: string;
  /** Volatile metadata the publisher changes on its own. */
  modified?: string;
  repealed?: boolean;
}

const esc = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function effectXml(effect: EffectSpec): string {
  const attrs = [
    `EffectId="${esc(effect.id)}"`,
    `Type="${esc(effect.type ?? 'words substituted')}"`,
    effect.provisions === undefined ? '' : `AffectedProvisions="${esc(effect.provisions)}"`,
    `RequiresApplied="${effect.requiresApplied ?? true}"`,
    `Row="${effect.row ?? 1}"`,
    `Modified="${effect.modified ?? '2026-01-01T00:00:00Z'}"`,
  ]
    .filter(Boolean)
    .join(' ');
  const inForce = (effect.inForce ?? [])
    .map(
      (f) =>
        `<ukm:InForce${f.date ? ` Date="${f.date}"` : ''} Applied="${f.applied ?? false}" Prospective="${f.prospective ?? false}" Qualification=""/>`,
    )
    .join('');
  return `<ukm:UnappliedEffect ${attrs}><ukm:AffectedTitle>Example Act 1999</ukm:AffectedTitle><ukm:InForceDates>${inForce}</ukm:InForceDates></ukm:UnappliedEffect>`;
}

/** Build a provision document as a string. */
export function buildClml(spec: ClmlSpec = {}): string {
  const heading = spec.heading ?? 'Arrest without warrant: constables';
  const paras = spec.paras ?? [
    'A constable may arrest without a warrant anyone who is about to commit an offence.',
    'The power is exercisable only if the constable has reasonable grounds for believing it necessary.',
  ];
  const groupAttrs = [
    spec.extent ? `RestrictExtent="${spec.extent}"` : '',
    spec.match ? `Match="${spec.match}"` : '',
    spec.status ? `Status="${spec.status}"` : '',
  ]
    .filter(Boolean)
    .join(' ');
  const body = spec.repealed
    ? `<P1para><Text><CommentaryRef Ref="c1"/>. . . . . . . . . . . . . . . .</Text></P1para>`
    : paras
        .map(
          (p, k) =>
            `<P2><Pnumber>${k + 1}</Pnumber><P2para><Text><CommentaryRef Ref="c${k}"/>${esc(p)}</Text></P2para></P2>`,
        )
        .join('');
  const effects = (spec.effects ?? []).map(effectXml).join('');
  const root =
    spec.rootOpen ??
    `<Legislation xmlns="${CLML_NS}" xmlns:ukm="http://www.legislation.gov.uk/namespaces/metadata" DocumentURI="http://www.example-legislation.test/ukpga/1999/1" NumberOfProvisions="3">`;
  const rootClose = spec.rootOpen?.startsWith('<html') ? '</html>' : '</Legislation>';
  return `${spec.prologue ?? '<?xml version="1.0" encoding="UTF-8"?>'}
${root}
<ukm:Metadata>
<dc:modified xmlns:dc="http://purl.org/dc/elements/1.1/">${spec.modified ?? '2026-05-27'}</dc:modified>
<ukm:PrimaryMetadata><ukm:DocumentClassification><ukm:DocumentStatus Value="${spec.edition ?? 'revised'}"/></ukm:DocumentClassification></ukm:PrimaryMetadata>
<ukm:UnappliedEffects>${effects}</ukm:UnappliedEffects>
</ukm:Metadata>
<Primary><Body DocumentURI="http://www.example-legislation.test/ukpga/1999/1/body">
<Part DocumentURI="http://www.example-legislation.test/ukpga/1999/1/part/III" id="part-III"${spec.partExtent ? ` RestrictExtent="${spec.partExtent}"` : ''}><Number><CommentaryRef Ref="c9"/> ${spec.part ?? 'Part III'}</Number><Title>Arrest</Title>
<P1group ${groupAttrs}><Title>${esc(heading)}</Title>
<P1 DocumentURI="${spec.documentUri ?? DOC_URI}" id="section-24"><Pnumber>24</Pnumber>${body}</P1>
</P1group></Part></Body></Primary>
<Commentaries><Commentary id="c1" Type="F"><Para><Text>Words substituted by an amending Act.</Text></Para></Commentary></Commentaries>
${rootClose}`;
}
