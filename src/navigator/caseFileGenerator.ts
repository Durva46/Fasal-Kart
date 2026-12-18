import type {
  DeterministicAssessment,
  ReferralContact,
  ServicePack,
  SupportedLang,
} from '../pack/schema';
import { pickLocalized } from '../pack/validator';
import { sanitizePackPassage } from './grounding';
import {
  formatFactValueForReadback,
  type NavigatorSessionState,
} from './stateMachine';

export interface BilingualEntry {
  local: string;
  en: string;
}

export interface ServiceReadinessCaseFile {
  schemaVersion: string;
  caseId: string;
  generatedAt: string;
  userLanguage: SupportedLang;
  watermark: 'MOCK - NOT SUBMITTED';
  packBadge: string;
  journeyName: BilingualEntry;
  needSummary: string;
  identifiedPathway: {
    id: string | null;
    name: BilingualEntry;
    description: BilingualEntry;
    cautiousStatus: BilingualEntry;
    sources: { sourceDocument: string; section: string }[];
  };
  confirmedFacts: {
    factId: string;
    label: BilingualEntry;
    value: BilingualEntry;
    userConfirmed: boolean;
    confidence: string;
  }[];
  requirementsWithSources: {
    id: string;
    title: BilingualEntry;
    plainLanguage: BilingualEntry;
    sourceDocument: string;
    section: string;
    exactPassage: string;
  }[];
  checklist: {
    have: { id: string; name: BilingualEntry; note?: BilingualEntry }[];
    missing: { id: string; name: BilingualEntry; note?: BilingualEntry }[];
    conditional: { id: string; name: BilingualEntry; note?: BilingualEntry }[];
  };
  unresolvedItems: {
    code: string;
    message: BilingualEntry;
    referralOffice?: string;
  }[];
  recommendedNextAction: BilingualEntry;
  referralContact: {
    officeName: BilingualEntry;
    role: BilingualEntry;
    phone: string;
    hours: string;
    channel: string;
  } | null;
  mockApplicationSummary: {
    watermark: 'MOCK - NOT SUBMITTED';
    declaration: BilingualEntry;
    servicePathway: string;
    applicantFactsSummary: string;
    readyForDeskSubmission: boolean;
  };
  assistantLimitsStatement: BilingualEntry;
}

function toBilingual(
  locObj: Record<SupportedLang, string>,
  lang: SupportedLang
): BilingualEntry {
  return {
    local: pickLocalized(locObj, lang),
    en: locObj.EN,
  };
}

export function buildServiceReadinessCaseFile(
  pack: ServicePack,
  session: NavigatorSessionState,
  assessment: DeterministicAssessment
): ServiceReadinessCaseFile {
  const lang = session.language;
  const referral: ReferralContact | null = assessment.referral;

  const confirmedFacts = Object.values(session.facts).map((rec) => {
    const def = pack.factsToCollect.find((f) => f.id === rec.factId);
    return {
      factId: rec.factId,
      label: def
        ? toBilingual(def.label, lang)
        : { local: rec.factId, en: rec.factId },
      value: {
        local: formatFactValueForReadback(pack, rec.factId, rec.value, lang),
        en: formatFactValueForReadback(pack, rec.factId, rec.value, 'EN'),
      },
      userConfirmed: rec.userConfirmed && session.factsConfirmedByUser,
      confidence: rec.confidence,
    };
  });

  const checklist = {
    have: assessment.checklist
      .filter((c) => c.status === 'have')
      .map((c) => ({
        id: c.id,
        name: toBilingual(c.name, lang),
        note: c.conditionalNote ? toBilingual(c.conditionalNote, lang) : undefined,
      })),
    missing: assessment.checklist
      .filter((c) => c.status === 'missing')
      .map((c) => ({
        id: c.id,
        name: toBilingual(c.name, lang),
        note: c.conditionalNote ? toBilingual(c.conditionalNote, lang) : undefined,
      })),
    conditional: assessment.checklist
      .filter((c) => c.status === 'conditional')
      .map((c) => ({
        id: c.id,
        name: toBilingual(c.name, lang),
        note: c.conditionalNote ? toBilingual(c.conditionalNote, lang) : undefined,
      })),
  };

  const pathwayName: BilingualEntry = assessment.matchedPathway
    ? toBilingual(assessment.matchedPathway.name, lang)
    : {
        local: 'Unresolved / Pending Further Information',
        en: 'Unresolved / Pending Further Information',
      };

  const nextAction: BilingualEntry = assessment.matchedPathway
    ? toBilingual(assessment.matchedPathway.recommendedNextAction, lang)
    : session.escalationInfo
    ? toBilingual(session.escalationInfo.userMessage, lang)
    : {
        local: 'Speak with your local Agriculture Officer or CSC desk to review missing facts.',
        en: 'Speak with your local Agriculture Officer or CSC desk to review missing facts.',
      };

  return {
    schemaVersion: '1.0.0',
    caseId: `FK-CASE-${session.sessionId.slice(-6).toUpperCase()}`,
    generatedAt: new Date().toISOString(),
    userLanguage: lang,
    watermark: 'MOCK - NOT SUBMITTED',
    packBadge: `${pack.journey.sampleLabel} (${pack.packId})`,
    journeyName: toBilingual(pack.journey.name, lang),
    needSummary: session.userNeedSummary || 'Citizen scheme pathway readiness check',
    identifiedPathway: {
      id: assessment.matchedPathway?.id ?? null,
      name: pathwayName,
      description: assessment.matchedPathway
        ? toBilingual(assessment.matchedPathway.description, lang)
        : { local: '', en: '' },
      cautiousStatus: toBilingual(assessment.cautiousStatusText, lang),
      sources: assessment.supportingRequirements.map((r) => ({
        sourceDocument: r.sourceDocument,
        section: r.section,
      })),
    },
    confirmedFacts,
    requirementsWithSources: assessment.supportingRequirements.map((r) => ({
      id: r.id,
      title: toBilingual(r.title, lang),
      plainLanguage: toBilingual(r.plainLanguage, lang),
      sourceDocument: r.sourceDocument,
      section: r.section,
      exactPassage: sanitizePackPassage(r.exactPassage).safeText,
    })),
    checklist,
    unresolvedItems: assessment.unresolvedItems.map((u) => ({
      code: u.code,
      message: toBilingual(u.message, lang),
      referralOffice: u.referral ? u.referral.officeName.EN : undefined,
    })),
    recommendedNextAction: nextAction,
    referralContact: referral
      ? {
          officeName: toBilingual(referral.officeName, lang),
          role: toBilingual(referral.role, lang),
          phone: referral.phone,
          hours: referral.hours,
          channel: referral.channel,
        }
      : null,
    mockApplicationSummary: {
      watermark: 'MOCK - NOT SUBMITTED',
      declaration: {
        local:
          lang === 'HI'
            ? 'MOCK - NOT SUBMITTED: यह केवल तैयारी हेतु सैंपल सारांश है। इसे किसी सरकारी पोर्टल पर जमा नहीं किया गया है।'
            : lang === 'MR'
            ? 'MOCK - NOT SUBMITTED: हा केवळ पूर्वतयारीचा नमुना सारांश आहे. हा कोणत्याही सरकारी पोर्टलवर सादर केलेला नाही.'
            : lang === 'GU'
            ? 'MOCK - NOT SUBMITTED: આ માત્ર તૈયારી માટેનો નમૂના સારાંશ છે. તે કોઈ સરકારી પોર્ટલ પર સબમિટ કરેલ નથી.'
            : 'MOCK - NOT SUBMITTED: Pre-submission preparation summary only. Not transmitted to any government portal.',
        en: 'MOCK - NOT SUBMITTED: Pre-submission preparation summary only. Not transmitted to any government portal.',
      },
      servicePathway: pathwayName.en,
      applicantFactsSummary: confirmedFacts
        .map((f) => `${f.label.en}=${f.value.en}`)
        .join('; '),
      readyForDeskSubmission:
        Boolean(assessment.matchedPathway) &&
        assessment.unresolvedItems.length === 0 &&
        checklist.missing.length === 0 &&
        checklist.conditional.length === 0,
    },
    assistantLimitsStatement: toBilingual(pack.journey.officialDisclaimer, lang),
  };
}

export function downloadCaseFileJson(caseFile: ServiceReadinessCaseFile): void {
  const blob = new Blob([JSON.stringify(caseFile, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${caseFile.caseId.toLowerCase()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

function formatBilingualLine(entry: BilingualEntry, lang: SupportedLang): string {
  if (lang === 'EN' || entry.local.trim() === entry.en.trim()) {
    return entry.en;
  }
  return `${entry.local}\n[EN] ${entry.en}`;
}

function base64ToUint8Array(base64: string): Uint8Array {
  const bin = atob(base64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) {
    arr[i] = bin.charCodeAt(i);
  }
  return arr;
}

/**
 * Builds a standards-compliant multi-page PDF 1.4 binary from JPEG page buffers.
 * Ensures Unicode Indic scripts (Hindi, Marathi, Gujarati) render crisply alongside English
 * without requiring external fonts or third-party PDF packages.
 */
function buildPdfFromJpegs(
  pages: { bytes: Uint8Array; width: number; height: number }[]
): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let bytePos = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    bytePos += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    bytePos += b.length;
  };
  const startObj = (id: number) => {
    offsets[id] = bytePos;
    pushStr(`${id} 0 obj\n`);
  };
  const endObj = () => pushStr('\nendobj\n');

  pushStr('%PDF-1.4\n');

  // Object 1: Catalog, Object 2: Pages
  const pageObjIds: number[] = [];
  let nextObjId = 3;
  const pageDescriptors = pages.map((p, idx) => {
    const pageId = nextObjId++;
    const contentId = nextObjId++;
    const imageId = nextObjId++;
    pageObjIds.push(pageId);
    return { ...p, idx, pageId, contentId, imageId };
  });

  startObj(1);
  pushStr('<< /Type /Catalog /Pages 2 0 R >>');
  endObj();

  startObj(2);
  pushStr(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageObjIds.length} >>`);
  endObj();

  // A4 portrait points (595.28 x 841.89)
  const pdfW = 595.28;
  const pdfH = 841.89;

  for (const desc of pageDescriptors) {
    const contentStream = `q\n${pdfW.toFixed(2)} 0 0 ${pdfH.toFixed(2)} 0 0 cm\n/Im${desc.idx} Do\nQ\n`;
    const contentBytes = encoder.encode(contentStream);

    startObj(desc.pageId);
    pushStr(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pdfW.toFixed(2)} ${pdfH.toFixed(
        2
      )}] /Resources << /XObject << /Im${desc.idx} ${desc.imageId} 0 R >> >> /Contents ${desc.contentId} 0 R >>`
    );
    endObj();

    startObj(desc.contentId);
    pushStr(`<< /Length ${contentBytes.length} >>\nstream\n`);
    pushBytes(contentBytes);
    pushStr('\nendstream');
    endObj();

    startObj(desc.imageId);
    pushStr(
      `<< /Type /XObject /Subtype /Image /Width ${desc.width} /Height ${desc.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${desc.bytes.length} >>\nstream\n`
    );
    pushBytes(desc.bytes);
    pushStr('\nendstream');
    endObj();
  }

  const xrefPos = bytePos;
  pushStr(`xref\n0 ${nextObjId}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i < nextObjId; i += 1) {
    const off = String(offsets[i] || 0).padStart(10, '0');
    pushStr(`${off} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${nextObjId} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`);

  const merged = new Uint8Array(bytePos);
  let cursor = 0;
  for (const c of chunks) {
    merged.set(c, cursor);
    cursor += c.length;
  }
  return merged;
}

/**
 * Renders the Case File onto styled FasalKart Forest/Ivory A4 canvases with watermark
 * "MOCK - NOT SUBMITTED" in user's language + English and triggers PDF download.
 */
export function downloadCaseFilePdf(caseFile: ServiceReadinessCaseFile): void {
  const PAGE_W = 1240;
  const PAGE_H = 1754;
  const MARGIN = 72;
  const CONTENT_W = PAGE_W - MARGIN * 2;
  const lang = caseFile.userLanguage;

  const canvases: HTMLCanvasElement[] = [];

  const createPage = (pageNum: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; y: number } => {
    const canvas = document.createElement('canvas');
    canvas.width = PAGE_W;
    canvas.height = PAGE_H;
    const ctx = canvas.getContext('2d')!;

    // Ivory 50 canvas background
    ctx.fillStyle = '#F7F4EC';
    ctx.fillRect(0, 0, PAGE_W, PAGE_H);

    // Forest 900 top banner
    ctx.fillStyle = '#0E2418';
    ctx.fillRect(0, 0, PAGE_W, 136);

    ctx.fillStyle = '#F7F4EC';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('FasalKart · Service-Readiness Case File', MARGIN, 58);

    ctx.fillStyle = '#B7C4B0';
    ctx.font = '600 18px sans-serif';
    ctx.fillText(`${caseFile.caseId}  |  ${caseFile.packBadge}`, MARGIN, 96);

    // Ochre Watermark Badge
    ctx.fillStyle = '#B8923E';
    ctx.fillRect(PAGE_W - MARGIN - 270, 34, 270, 44);
    ctx.fillStyle = '#0E2418';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('MOCK - NOT SUBMITTED', PAGE_W - MARGIN - 246, 62);

    // Diagonal translucent watermark
    ctx.save();
    ctx.translate(PAGE_W / 2, PAGE_H / 2);
    ctx.rotate(-Math.PI / 6);
    ctx.fillStyle = 'rgba(184, 146, 62, 0.11)';
    ctx.font = 'bold 76px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MOCK - NOT SUBMITTED', 0, 0);
    ctx.restore();
    ctx.textAlign = 'left';

    // Footer bar
    ctx.fillStyle = '#6B6B66';
    ctx.font = '15px sans-serif';
    ctx.fillText(`Generated: ${new Date(caseFile.generatedAt).toLocaleString()}   ·   Page ${pageNum}`, MARGIN, PAGE_H - 36);

    canvases.push(canvas);
    return { canvas, ctx, y: 176 };
  };

  let pageNum = 1;
  let page = createPage(pageNum);

  const ensureSpace = (needed: number) => {
    if (page.y + needed > PAGE_H - 90) {
      pageNum += 1;
      page = createPage(pageNum);
    }
  };

  const drawHeading = (title: string) => {
    ensureSpace(56);
    page.y += 12;
    page.ctx.fillStyle = '#0E2418';
    page.ctx.font = 'bold 23px Georgia, serif';
    page.ctx.fillText(title, MARGIN, page.y);
    page.y += 10;
    page.ctx.fillStyle = '#B8923E';
    page.ctx.fillRect(MARGIN, page.y, CONTENT_W, 2);
    page.y += 26;
  };

  const drawParagraph = (text: string, opts?: { color?: string; font?: string; lineHeight?: number }) => {
    const lineHeight = opts?.lineHeight ?? 26;
    page.ctx.fillStyle = opts?.color ?? '#121212';
    page.ctx.font = opts?.font ?? '18px sans-serif';
    const rawParas = text.split('\n');
    for (const para of rawParas) {
      const lines = wrapCanvasText(page.ctx, para, CONTENT_W);
      for (const line of lines) {
        ensureSpace(lineHeight + 4);
        page.ctx.fillText(line, MARGIN, page.y);
        page.y += lineHeight;
      }
    }
    page.y += 8;
  };

  // Sections
  drawHeading('1. Citizen Journey & Need Summary');
  drawParagraph(formatBilingualLine(caseFile.journeyName, lang), { font: 'bold 19px sans-serif', color: '#1F4D36' });
  drawParagraph(`Need Summary: ${caseFile.needSummary}`);

  drawHeading('2. Identified Pathway & Guidance Status');
  drawParagraph(formatBilingualLine(caseFile.identifiedPathway.name, lang), { font: 'bold 20px sans-serif', color: '#0E2418' });
  drawParagraph(formatBilingualLine(caseFile.identifiedPathway.cautiousStatus, lang));

  drawHeading('3. User-Confirmed Facts');
  if (caseFile.confirmedFacts.length === 0) {
    drawParagraph('No facts collected yet.');
  } else {
    for (const f of caseFile.confirmedFacts) {
      const statusTag = f.userConfirmed ? '[CONFIRMED]' : `[${f.confidence.toUpperCase()}]`;
      drawParagraph(
        `• ${f.label.local}${lang !== 'EN' ? ` / ${f.label.en}` : ''}: ${f.value.local}${
          lang !== 'EN' ? ` (${f.value.en})` : ''
        }  ${statusTag}`
      );
    }
  }

  drawHeading('4. Personalised Document Checklist');
  const drawGroup = (label: string, items: typeof caseFile.checklist.have, color: string) => {
    drawParagraph(`${label} (${items.length})`, { font: 'bold 18px sans-serif', color });
    if (items.length === 0) {
      drawParagraph('  — None');
      return;
    }
    for (const item of items) {
      drawParagraph(`  • ${formatBilingualLine(item.name, lang)}`);
      if (item.note) {
        drawParagraph(`    Note: ${formatBilingualLine(item.note, lang)}`, { color: '#6B6B66', font: '16px sans-serif' });
      }
    }
  };
  drawGroup('HAVE', caseFile.checklist.have, '#1F4D36');
  drawGroup('MISSING', caseFile.checklist.missing, '#991B1B');
  drawGroup('CONDITIONAL', caseFile.checklist.conditional, '#92400E');

  if (caseFile.unresolvedItems.length > 0) {
    drawHeading('5. Unresolved Items Requiring Office Verification');
    for (const u of caseFile.unresolvedItems) {
      drawParagraph(`• [${u.code}] ${formatBilingualLine(u.message, lang)}`);
    }
  }

  drawHeading('6. Supporting Approved Sources');
  for (const req of caseFile.requirementsWithSources) {
    drawParagraph(`${formatBilingualLine(req.title, lang)} — ${req.sourceDocument} (${req.section})`, {
      font: 'bold 17px sans-serif',
      color: '#1F4D36',
    });
    drawParagraph(formatBilingualLine(req.plainLanguage, lang), { font: '17px sans-serif' });
    drawParagraph(`"${req.exactPassage}"`, { color: '#6B6B66', font: 'italic 16px Georgia, serif' });
  }

  drawHeading('7. Recommended Next Action & Referral Contact');
  drawParagraph(formatBilingualLine(caseFile.recommendedNextAction, lang));
  if (caseFile.referralContact) {
    drawParagraph(
      `Office: ${formatBilingualLine(caseFile.referralContact.officeName, lang)}\nPhone: ${
        caseFile.referralContact.phone
      } · Hours: ${caseFile.referralContact.hours}\nChannel: ${caseFile.referralContact.channel}`
    );
  }

  drawHeading('8. Mock Pre-Submission Summary (MOCK - NOT SUBMITTED)');
  drawParagraph(formatBilingualLine(caseFile.mockApplicationSummary.declaration, lang), {
    font: 'bold 18px sans-serif',
    color: '#92400E',
  });
  drawParagraph(`Pathway: ${caseFile.mockApplicationSummary.servicePathway}`);
  drawParagraph(`Facts Snapshot: ${caseFile.mockApplicationSummary.applicantFactsSummary || 'Pending'}`);

  drawHeading('9. Statement of Assistant Limits');
  drawParagraph(formatBilingualLine(caseFile.assistantLimitsStatement, lang), {
    color: '#1F4D36',
    font: 'bold 17px sans-serif',
  });

  const jpegPages = canvases.map((c) => {
    const dataUrl = c.toDataURL('image/jpeg', 0.9);
    const b64 = dataUrl.split(',')[1];
    return {
      bytes: base64ToUint8Array(b64),
      width: PAGE_W,
      height: PAGE_H,
    };
  });

  const pdfBytes = buildPdfFromJpegs(jpegPages);
  const copyBuffer = new Uint8Array(pdfBytes.byteLength);
  copyBuffer.set(pdfBytes);
  const blob = new Blob([copyBuffer.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${caseFile.caseId.toLowerCase()}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
