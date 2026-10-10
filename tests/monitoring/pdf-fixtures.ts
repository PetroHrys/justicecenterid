/**
 * Synthetic PDFs, built byte by byte in the test, so no official document is ever committed.
 *
 * Each is a minimal, well-formed PDF 1.4: a catalog, a page tree, pages whose content streams draw
 * text in the standard Helvetica font, and a cross-reference table with real byte offsets. The
 * shapes the extractor must refuse are built the same way and then broken on purpose — an
 * /Encrypt dictionary whose password checks fail, a page drawn with no text at all, bytes that
 * stop before the structure does.
 *
 * Text is ASCII on purpose: the standard-14 fonts carry WinAnsi encoding, and the point of these
 * fixtures is the extractor's behaviour, not font coverage. Unicode normalization is asserted
 * against the pure normalizer directly.
 */

export interface PdfSpec {
  /** One entry per page; each page is a list of lines. An empty list is a page with no text. */
  pages: readonly (readonly string[])[];
  /** Document information dictionary. Metadata, which must never reach evidence. */
  info?: Readonly<Record<string, string>>;
  /** A text annotation on the first page, which must never reach evidence either. */
  annotation?: string;
  /** Add a Standard-security /Encrypt dictionary whose empty-password checks fail. */
  encrypted?: boolean;
  /** Draw a filled rectangle on text-less pages, so they are not empty streams. */
  drawShapes?: boolean;
}

function escapePdfString(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function contentStream(lines: readonly string[], drawShapes: boolean): string {
  if (lines.length === 0) {
    return drawShapes ? '0.5 g 72 600 200 100 re f' : '';
  }
  const ops = ['BT', '/F1 12 Tf', '14 TL', '72 720 Td'];
  for (const line of lines) ops.push(`(${escapePdfString(line)}) Tj T*`);
  ops.push('ET');
  return ops.join('\n');
}

/** Build a PDF as bytes. Object numbers and offsets are computed, never hand-written. */
export function buildPdf(spec: PdfSpec): Uint8Array {
  const objects: string[] = [];
  const add = (body: string): number => {
    objects.push(body);
    return objects.length;
  };

  const catalog = add('PLACEHOLDER-CATALOG');
  const pagesRoot = add('PLACEHOLDER-PAGES');
  const font = add(
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
  );

  const pageIds: number[] = [];
  spec.pages.forEach((lines, index) => {
    const stream = contentStream(lines, spec.drawShapes ?? false);
    const content = add(
      `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`,
    );
    let annots = '';
    if (index === 0 && spec.annotation) {
      const annot = add(
        `<< /Type /Annot /Subtype /Text /Rect [100 100 120 120] /Contents (${escapePdfString(spec.annotation)}) >>`,
      );
      annots = ` /Annots [${annot} 0 R]`;
    }
    pageIds.push(
      add(
        `<< /Type /Page /Parent ${pagesRoot} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${font} 0 R >> >> /Contents ${content} 0 R${annots} >>`,
      ),
    );
  });

  objects[catalog - 1] = `<< /Type /Catalog /Pages ${pagesRoot} 0 R >>`;
  objects[pagesRoot - 1] =
    `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

  let infoId: number | undefined;
  if (spec.info) {
    const entries = Object.entries(spec.info)
      .map(([key, value]) => `/${key} (${escapePdfString(value)})`)
      .join(' ');
    infoId = add(`<< ${entries} >>`);
  }

  let encryptId: number | undefined;
  if (spec.encrypted) {
    /* RC4-40 standard handler, revision 2, with O and U values that match no password at all. */
    const o = 'A1'.repeat(32);
    const u = 'B2'.repeat(32);
    encryptId = add(`<< /Filter /Standard /V 1 /R 2 /Length 40 /P -4 /O <${o}> /U <${u}> >>`);
  }

  let out = '%PDF-1.4\n%âãÏÓ\n';
  const offsets: number[] = [];
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(out, 'latin1'));
    out += `${index + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xrefAt = Buffer.byteLength(out, 'latin1');
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) out += `${String(offset).padStart(10, '0')} 00000 n \n`;
  const trailer = [`/Size ${objects.length + 1}`, `/Root ${catalog} 0 R`];
  if (infoId) trailer.push(`/Info ${infoId} 0 R`);
  if (encryptId) {
    trailer.push(`/Encrypt ${encryptId} 0 R`);
    trailer.push(`/ID [<${'0123456789ABCDEF'.repeat(2)}> <${'0123456789ABCDEF'.repeat(2)}>]`);
  }
  out += `trailer\n<< ${trailer.join(' ')} >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(out, 'latin1'));
}

/** A well-formed document whose structure is cut off half-way. */
export function truncatedPdf(): Uint8Array {
  const whole = buildPdf({ pages: [['A sentence that never finishes being a document.']] });
  return whole.slice(0, Math.floor(whole.length / 3));
}

/** Bytes that are not a PDF at all, with a PDF's name in mind. */
export function htmlBytes(): Uint8Array {
  return new Uint8Array(
    Buffer.from('<!doctype html><title>Not found</title><p>Page not found</p>', 'utf8'),
  );
}
