// PDF, Word, texte et fichier de travail. Aucun envoi : chaque fichier est fabriqué ici.
import { FONTS, entries, esc, headings, lines, list } from './templates.js';
import { plain } from './ats.js';

const FILES = { 'Source Sans': 'sans', 'Source Serif': 'serif', Archivo: 'grotesk', Lora: 'lora' };
const PT = 0.75; // 1 px CSS = 0,75 pt
const cache = new Map();

export function save(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}

export const fileName = (d, kind, lang, ext) => {
  const who = String(d.name || 'CV').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'CV';
  return `${kind === 'letter' ? (lang === 'fr' ? 'Lettre' : 'Letter') : 'CV'}-${who}.${ext}`;
};

async function fontData(file) {
  if (!cache.has(file)) {
    const res = await fetch(`/fonts/${file}.ttf`);
    if (!res.ok) throw new Error(`Police ${file} indisponible`);
    const bytes = new Uint8Array(await res.arrayBuffer());
    let s = '';
    for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
    cache.set(file, btoa(s));
  }
  return cache.get(file);
}

function loadJsPdf() {
  if (window.jspdf) return Promise.resolve(window.jspdf);
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = '/vendor/jspdf.umd.min.js';
    s.onload = () => resolve(window.jspdf);
    s.onerror = () => { s.remove(); reject(new Error('jsPDF indisponible')); };
    document.head.append(s);
  });
}

const rgb = (c) => {
  const m = c.match(/[\d.]+/g)?.map(Number) ?? [0, 0, 0, 0];
  return { r: m[0], g: m[1], b: m[2], a: m[3] ?? 1 };
};
// Le PDF n'a pas de transparence ici : une couleur translucide est mélangée au fond.
const over = (c, bg) => [c.r, c.g, c.b].map((v, i) => Math.round(v * c.a + [bg.r, bg.g, bg.b][i] * (1 - c.a)));

async function cropped(img, box, round, bg) {
  await img.decode?.().catch(() => {});
  const c = document.createElement('canvas');
  const k = 3;
  c.width = Math.round(box.width * k);
  c.height = Math.round(box.height * k);
  const x = c.getContext('2d');
  x.fillStyle = `rgb(${bg.r},${bg.g},${bg.b})`;
  x.fillRect(0, 0, c.width, c.height);
  if (round) { x.beginPath(); x.ellipse(c.width / 2, c.height / 2, c.width / 2, c.height / 2, 0, 0, 7); x.clip(); }
  const s = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
  x.drawImage(img, (c.width - img.naturalWidth * s) / 2, (c.height - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
  return c.toDataURL('image/jpeg', 0.88);
}

/** Vrai PDF en texte, dessiné depuis les pages affichées. Renvoie null si un caractère manque dans la police. */
export async function pdf(pages, d, kind, lang, fontKey) {
  const family = FONTS[fontKey];
  const [{ jsPDF }, regular, bold] = await Promise.all([loadJsPdf(), fontData(`${FILES[family]}-400`), fontData(`${FILES[family]}-700`)]);
  const doc = new jsPDF({ unit: 'pt', format: 'a4', compress: true });
  doc.addFileToVFS('r.ttf', regular); doc.addFont('r.ttf', 'F', 'normal');
  doc.addFileToVFS('b.ttf', bold); doc.addFont('b.ttf', 'F', 'bold');
  doc.setFont('F', 'normal');
  const glyphs = doc.getFont().metadata.cmap.unicode.codeMap;
  const clean = (s) => s.replace(/[\u00a0\u202f\u2009]/g, ' ').replace(/[\u200b-\u200f\ufeff]/g, '');
  for (const p of pages) for (const ch of clean(p.textContent)) if (!/\s/.test(ch) && !glyphs[ch.codePointAt(0)]) return null;
  doc.setProperties({ title: fileName(d, kind, lang, 'pdf').replace('.pdf', ''), author: d.name || '', creator: 'CVFlow' });
  doc.setLanguage(lang);
  const ruler = document.createElement('canvas').getContext('2d');

  for (const [index, page] of pages.entries()) {
    if (index) doc.addPage();
    const origin = page.getBoundingClientRect();
    const fill = (x, y, w, h, color, bg) => { doc.setFillColor(...over(color, bg)); doc.rect(x * PT, y * PT, w * PT, h * PT, 'F'); };

    const walk = async (el, behind) => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none') return;
      const box = el.getBoundingClientRect();
      const x = box.left - origin.left;
      const y = box.top - origin.top;
      const own = rgb(cs.backgroundColor);
      let bg = behind;
      if (el.matches('.ph') && el.querySelector('img')) {
        doc.addImage(await cropped(el.querySelector('img'), box, cs.borderTopLeftRadius === '50%', behind), 'JPEG', x * PT, y * PT, box.width * PT, box.height * PT);
        return;
      }
      if (own.a > 0) { if (el !== page) fill(x, y, box.width, box.height, own, behind); bg = own; }
      const side = (n) => ({ w: parseFloat(cs[`border${n}Width`]), c: rgb(cs[`border${n}Color`]) });
      const [t, r, b, l] = ['Top', 'Right', 'Bottom', 'Left'].map(side);
      if (t.w) fill(x, y, box.width, t.w, t.c, bg);
      if (b.w) fill(x, y + box.height - b.w, box.width, b.w, b.c, bg);
      if (l.w) fill(x, y, l.w, box.height, l.c, bg);
      if (r.w) fill(x + box.width - r.w, y, r.w, box.height, r.c, bg);
      const before = getComputedStyle(el, '::before');
      if (before.content !== 'none' && before.position === 'absolute') fill(x + parseFloat(before.left), y + parseFloat(before.top), parseFloat(before.width), parseFloat(before.height), rgb(before.backgroundColor), bg);
      for (const node of el.childNodes) {
        if (node.nodeType === 1) await walk(node, bg);
        else if (node.nodeType === 3 && node.data.trim()) text(node, cs, bg);
      }
    };

    const text = (node, cs, bg) => {
      const size = parseFloat(cs.fontSize);
      const isBold = Number(cs.fontWeight) >= 600;
      ruler.font = `${isBold ? 700 : 400} ${size}px '${family}'`;
      const ascent = ruler.measureText('H').fontBoundingBoxAscent;
      const range = document.createRange();
      const runs = [];
      for (const m of node.data.matchAll(/\S+\s*/g)) {
        // Un mot trop long peut être coupé : on suit alors chaque caractère.
        range.setStart(node, m.index); range.setEnd(node, m.index + m[0].trimEnd().length);
        const units = range.getClientRects().length > 1 ? [...m[0]].reduce((a, ch) => [...a, [ch, a.length ? a.at(-1)[1] + a.at(-1)[0].length : m.index]], []) : [[m[0], m.index]];
        for (const [str, at] of units) {
          const visible = str.trimEnd();
          if (!visible) { if (runs.length) runs.at(-1).s += str; continue; }
          range.setStart(node, at); range.setEnd(node, at + visible.length);
          const rect = range.getBoundingClientRect();
          const last = runs.at(-1);
          if (last && Math.abs(last.top - rect.top) < 2) { last.s += str; last.right = rect.right; } else runs.push({ s: str, top: rect.top, left: rect.left, right: rect.right });
        }
      }
      doc.setFont('F', isBold ? 'bold' : 'normal');
      doc.setFontSize(size * PT);
      doc.setTextColor(...over(rgb(cs.color), bg));
      for (const run of runs) {
        let s = clean(run.s).replace(/\s+/g, ' ').trimEnd();
        if (cs.textTransform === 'uppercase') s = s.toLocaleUpperCase(lang);
        const spacing = parseFloat(cs.letterSpacing) || 0;
        const width = run.right - run.left - spacing;
        const natural = doc.getTextWidth(s) / PT;
        const charSpace = s.length > 1 ? ((width - natural) / (s.length - 1)) * PT : 0;
        const px = (run.left - origin.left) * PT;
        const py = (run.top - origin.top + ascent) * PT;
        // Une espace finale garde les mots séparés quand un logiciel extrait le texte.
        doc.text(/\s$/.test(node.data) || run !== runs.at(-1) ? `${s} ` : s, px, py, { charSpace: Math.abs(charSpace) < 0.004 ? 0 : charSpace });
        const url = /^[^\s@|]+@[^\s@|]+\.\w+$/.test(s) ? `mailto:${s}` : /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(s) && s === String(d.link).trim() ? (s.startsWith('http') ? s : `https://${s}`) : '';
        if (url) doc.link(px, (run.top - origin.top) * PT, width * PT, size * 1.3 * PT, { url });
      }
    };
    await walk(page, { r: 255, g: 255, b: 255, a: 1 });
  }
  return doc.output('blob');
}

/* Word : une archive .docx minimale, en une colonne, avec de vrais titres. */
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k += 1) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function zip(files) {
  const enc = new TextEncoder();
  const parts = []; const central = []; let offset = 0;
  for (const [name, content] of files) {
    const n = enc.encode(name); const data = enc.encode(content);
    let crc = 0xffffffff;
    for (const byte of data) crc = CRC[(crc ^ byte) & 255] ^ (crc >>> 8);
    crc = (crc ^ 0xffffffff) >>> 0;
    const common = new DataView(new ArrayBuffer(26));
    common.setUint16(0, 20, true); common.setUint16(2, 0x0800, true); common.setUint16(8, 0x21, true);
    common.setUint32(10, crc, true); common.setUint32(14, data.length, true); common.setUint32(18, data.length, true); common.setUint16(22, n.length, true);
    const local = [new Uint8Array([0x50, 0x4b, 3, 4]), new Uint8Array(common.buffer), n, data];
    const tail = new DataView(new ArrayBuffer(14)); tail.setUint32(10, offset, true);
    central.push(new Uint8Array([0x50, 0x4b, 1, 2, 20, 0]), new Uint8Array(common.buffer), new Uint8Array(tail.buffer), n);
    parts.push(...local);
    offset += 30 + n.length + data.length;
  }
  const size = central.reduce((a, p) => a + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}

export function docx(d, t, kind, lang, o) {
  const H = headings(lang);
  const color = o.color.replace('#', '').toUpperCase();
  const font = { sans: 'Calibri', grotesk: 'Arial', serif: 'Cambria', lora: 'Georgia' }[o.font];
  const x = (s) => esc(String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''));
  const r = (s, pr = '') => `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}<w:t xml:space="preserve">${x(s)}</w:t></w:r>`;
  const p = (inner, pr = '') => `<w:p>${pr ? `<w:pPr>${pr}</w:pPr>` : ''}${inner}</w:p>`;
  const style = (s) => `<w:pStyle w:val="${s}"/>`;
  const B = '<w:b/>';
  const body = [p(r(d.name), style('Title'))];
  if (d.title) body.push(p(r(d.title), style('Subtitle')));
  body.push(p(r([d.email, d.phone, d.city, d.link].filter((v) => v?.trim()).join(' | ')), '<w:spacing w:after="160"/>'));
  const entry = (e) => {
    body.push(p(r(e.role ?? e.degree, B) + (e.period ? `<w:r><w:tab/></w:r>${r(e.period)}` : ''), '<w:keepNext/><w:tabs><w:tab w:val="right" w:pos="9638"/></w:tabs><w:spacing w:before="100"/>'));
    const place = [e.org ?? e.school, e.place].filter(Boolean).join(', ');
    if (place) body.push(p(r(place)));
    for (const l of lines(e.bullets)) body.push(p(r(l), '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'));
  };
  if (kind === 'letter') {
    const l = d.letter;
    const to = l.recipient || (lang === 'fr' ? 'Madame, Monsieur' : 'Dear Hiring Manager');
    const gap = '<w:spacing w:after="180"/>';
    if (l.company) body.push(p(r(l.company, B), '<w:spacing w:before="300"/>'));
    if (l.place || l.date) body.push(p(r([l.place, l.date].filter(Boolean).join(', ')), gap));
    if (l.subject) body.push(p(r(`${H.subject}${lang === 'fr' ? ' ' : ''}: `, B) + r(l.subject), gap));
    body.push(p(r(`${to},`), gap));
    for (const para of String(l.body ?? '').split(/\n\s*\n/).filter((s) => s.trim())) body.push(p(para.trim().split('\n').map((s) => r(s)).join('<w:r><w:br/></w:r>'), gap));
    body.push(p(r(lang === 'fr' ? `Je vous prie d'agréer, ${to}, mes salutations distinguées.` : 'Sincerely,'), '<w:spacing w:after="400"/>'), p(r(d.name, B)));
  } else {
    for (const k of t.order ?? ['summary', 'exp', 'projects', 'edu', 'skills', 'certs', 'languages']) {
      const many = ['exp', 'projects', 'edu'].includes(k);
      if (many ? !entries(d[k]).length : !String(d[k] ?? '').trim()) continue;
      body.push(p(r(H[k]), style('Heading1')));
      if (many) entries(d[k]).forEach(entry);
      else body.push(p(r(k === 'summary' ? d.summary.trim() : list(d[k]).join(', '))));
    }
  }
  const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const st = (id, name, rpr, ppr) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr>${ppr}</w:pPr><w:rPr>${rpr}</w:rPr></w:style>`;
  const rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const pkg = 'http://schemas.openxmlformats.org/package/2006';
  const type = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
  return zip([
    ['[Content_Types].xml', `${head}<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${type}.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${type}.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="${type}.numbering+xml"/></Types>`],
    ['_rels/.rels', `${head}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/_rels/document.xml.rels', `${head}<Relationships xmlns="${pkg}/relationships"><Relationship Id="rId1" Type="${rel}/styles" Target="styles.xml"/><Relationship Id="rId2" Type="${rel}/numbering" Target="numbering.xml"/></Relationships>`],
    ['word/numbering.xml', `${head}<w:numbering ${W}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="340" w:hanging="227"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`],
    ['word/styles.xml', `${head}<w:styles ${W}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}" w:eastAsia="${font}"/><w:sz w:val="${kind === 'letter' ? 23 : 21}"/><w:lang w:val="${lang === 'fr' ? 'fr-FR' : 'en-GB'}"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>${
      st('Title', 'Title', '<w:b/><w:sz w:val="44"/>', '')}${st('Subtitle', 'Subtitle', `<w:color w:val="${color}"/><w:sz w:val="25"/>`, '<w:spacing w:after="60"/>')}${
      st('Heading1', 'heading 1', `<w:b/><w:color w:val="${color}"/><w:sz w:val="24"/>`, `<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="2" w:color="${color}"/></w:pBdr><w:spacing w:before="220" w:after="80"/><w:outlineLvl w:val="0"/>`)}</w:styles>`],
    ['word/document.xml', `${head}<w:document ${W}><w:body>${body.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1020" w:right="1134" w:bottom="1020" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`],
  ]);
}

export function txt(d, kind, lang) {
  if (kind !== 'letter') return `${plain(d, lang)}\n`;
  const l = d.letter;
  const to = l.recipient || (lang === 'fr' ? 'Madame, Monsieur' : 'Dear Hiring Manager');
  return [d.name, [d.email, d.phone, d.city].filter(Boolean).join(' | '), '', l.company, [l.place, l.date].filter(Boolean).join(', '), '', l.subject && `${headings(lang).subject}${lang === 'fr' ? ' ' : ''}: ${l.subject}`, '', `${to},`, '', l.body, '', lang === 'fr' ? `Je vous prie d'agréer, ${to}, mes salutations distinguées.` : 'Sincerely,', '', d.name].filter((s) => s !== undefined && s !== null).join('\n').replace(/\n{3,}/g, '\n\n');
}
