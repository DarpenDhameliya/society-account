import "server-only";
import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import { formatDate, formatMonth } from "@/lib/format";
import { today } from "@/lib/month";
import { buildStatement, type StatementLine } from "@/lib/statement";
import type { MonthSheet } from "@/types";

const WIDTH = 595.28;
const HEIGHT = 841.89;
const MARGIN = 40;

const INK = rgb(0.09, 0.16, 0.16);
const MUTED = rgb(0.35, 0.42, 0.42);
const LINE = rgb(0.84, 0.88, 0.86);
const BRAND = rgb(0.04, 0.32, 0.26);
const DANGER = rgb(0.7, 0.15, 0.12);
const SOFT = rgb(0.95, 0.97, 0.96);

const numberFormat = new Intl.NumberFormat("en-IN");
// The built-in PDF fonts have no rupee sign, so amounts are written as Rs.
const money = (amount: number) =>
  `${amount < 0 ? "-" : ""}Rs. ${numberFormat.format(Math.abs(amount))}`;
// The built-in fonts hold Latin text only, so anything else becomes "?".
const latin = (text: string) => text.replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");

const toneColor = (tone?: StatementLine["tone"]) =>
  tone === "brand" ? BRAND : tone === "danger" ? DANGER : INK;

/** The balance sheet of one month as a PDF, made to be downloaded. */
export async function buildBalanceSheetPdf(
  societyName: string,
  sheet: MonthSheet,
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  let page: PDFPage = pdf.addPage([WIDTH, HEIGHT]);
  let y = HEIGHT - MARGIN;

  function write(
    value: string,
    x: number,
    options: {
      size?: number;
      font?: PDFFont;
      color?: ReturnType<typeof rgb>;
      right?: boolean;
      maxWidth?: number;
    } = {},
  ) {
    const { size = 10, font = regular, color = INK, right, maxWidth } = options;
    let text = latin(value);
    if (maxWidth) {
      while (text.length > 1 && font.widthOfTextAtSize(text, size) > maxWidth) {
        text = text.slice(0, -2) + ".";
      }
    }
    const left = right ? x - font.widthOfTextAtSize(text, size) : x;
    page.drawText(text, { x: left, y, size, font, color });
  }

  function rule(x1: number, x2: number, color = LINE) {
    page.drawLine({
      start: { x: x1, y },
      end: { x: x2, y },
      thickness: 0.6,
      color,
    });
  }

  function ensure(space: number, onNewPage?: () => void) {
    if (y - space >= MARGIN + 14) return;
    page = pdf.addPage([WIDTH, HEIGHT]);
    y = HEIGHT - MARGIN;
    onNewPage?.();
  }

  // Heading
  y -= 18;
  write(societyName, MARGIN, { size: 18, font: bold });
  y -= 20;
  write(`Balance sheet, ${formatMonth(sheet.month)}`, MARGIN, {
    size: 12,
    color: MUTED,
  });
  write(`Generated on ${formatDate(today())}`, WIDTH - MARGIN, {
    size: 9,
    color: MUTED,
    right: true,
  });

  // Summary boxes
  const short = sheet.closing < 0;
  const boxes = [
    { label: "Opening balance", value: money(sheet.opening) },
    { label: "Received", value: money(sheet.received + sheet.otherIncome) },
    { label: "Spent", value: money(sheet.spent) },
    {
      label: short ? "Money short" : "Money in hand",
      value: money(Math.abs(sheet.closing)),
      color: short ? DANGER : BRAND,
    },
  ];
  const gap = 8;
  const boxWidth = (WIDTH - 2 * MARGIN - gap * 3) / 4;
  const boxHeight = 46;
  y -= 18 + boxHeight;
  boxes.forEach((box, index) => {
    const x = MARGIN + index * (boxWidth + gap);
    page.drawRectangle({
      x,
      y,
      width: boxWidth,
      height: boxHeight,
      borderColor: LINE,
      borderWidth: 0.8,
      color: index === 3 ? SOFT : undefined,
    });
    const top = y;
    y = top + 30;
    write(box.label, x + 10, { size: 8, color: MUTED });
    y = top + 12;
    write(box.value, x + 10, { size: 13, font: bold, color: box.color ?? INK });
    y = top;
  });

  // Money in and money out
  const { moneyIn, moneyOut, total } = buildStatement(sheet);
  const columnWidth = (WIDTH - 2 * MARGIN - 20) / 2;
  const rightX = MARGIN + columnWidth + 20;
  y -= 30;
  write("Money in", MARGIN, { size: 11, font: bold });
  write("Money out", rightX, { size: 11, font: bold });
  y -= 8;
  rule(MARGIN, MARGIN + columnWidth);
  rule(rightX, rightX + columnWidth);

  const rows = Math.max(moneyIn.length, moneyOut.length);
  const heightOf = (line?: StatementLine) => (line?.note ? 26 : 17);
  for (let index = 0; index < rows; index++) {
    const left = moneyIn[index];
    const right = moneyOut[index];
    ensure(Math.max(heightOf(left), heightOf(right)) + 6);
    y -= 14;
    for (const [line, x] of [
      [left, MARGIN],
      [right, rightX],
    ] as const) {
      if (!line) continue;
      const style = {
        color: toneColor(line.tone),
        font: line.tone ? bold : regular,
      };
      write(line.label, x, { ...style, maxWidth: columnWidth - 80 });
      write(money(line.amount), x + columnWidth, { ...style, right: true });
      if (line.note) {
        y -= 10;
        write(line.note, x, { size: 8, color: MUTED, maxWidth: columnWidth - 80 });
        y += 10;
      }
    }
    y -= Math.max(heightOf(left), heightOf(right)) - 14;
  }
  ensure(30);
  y -= 6;
  rule(MARGIN, MARGIN + columnWidth, INK);
  rule(rightX, rightX + columnWidth, INK);
  y -= 15;
  for (const x of [MARGIN, rightX]) {
    write("Total", x, { font: bold });
    write(money(total), x + columnWidth, { font: bold, right: true });
  }

  // Maintenance by flat
  const columns = {
    flat: MARGIN,
    name: MARGIN + 70,
    received: MARGIN + 350,
    remaining: MARGIN + 425,
    status: MARGIN + 448,
  };
  function tableHeader() {
    y -= 14;
    write("Flat", columns.flat, { size: 9, color: MUTED });
    write("Name", columns.name, { size: 9, color: MUTED });
    write("Received", columns.received, { size: 9, color: MUTED, right: true });
    write("Remaining", columns.remaining, {
      size: 9,
      color: MUTED,
      right: true,
    });
    write("Status", columns.status, { size: 9, color: MUTED });
    y -= 6;
    rule(MARGIN, WIDTH - MARGIN);
  }

  ensure(80);
  y -= 34;
  write("Maintenance by flat", MARGIN, { size: 11, font: bold });
  write(`Remaining to receive: ${money(sheet.pending)}`, WIDTH - MARGIN, {
    size: 9,
    color: MUTED,
    right: true,
  });
  y -= 2;
  tableHeader();

  const statusLabel = { paid: "Paid", partial: "Part paid", pending: "Not paid" };
  for (const row of sheet.dues) {
    ensure(20, tableHeader);
    y -= 16;
    write(row.flat, columns.flat, { size: 9, font: bold, maxWidth: 64 });
    write(row.name, columns.name, { size: 9, maxWidth: 230 });
    write(money(row.paid), columns.received, { size: 9, right: true });
    write(money(row.remaining), columns.remaining, { size: 9, right: true });
    write(statusLabel[row.status], columns.status, {
      size: 9,
      color: row.status === "paid" ? BRAND : row.status === "pending" ? DANGER : INK,
    });
    y -= 4;
    rule(MARGIN, WIDTH - MARGIN);
  }
  if (sheet.dues.length === 0) {
    y -= 16;
    write("No flats for this month.", MARGIN, { size: 9, color: MUTED });
  }

  const pages = pdf.getPages();
  pages.forEach((current, index) => {
    page = current;
    y = 22;
    write(`Page ${index + 1} of ${pages.length}`, WIDTH / 2 - 25, {
      size: 8,
      color: MUTED,
    });
  });

  return pdf.save();
}
