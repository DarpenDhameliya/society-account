import { Download } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";

/** A plain link: the API answers with a file, so the browser just downloads it. */
export function DownloadPdfLink({ month }: { month: string }) {
  return (
    <a
      href={`/api/balance-sheet/pdf?month=${month}`}
      download
      className={buttonClass("secondary")}
    >
      <Download size={18} aria-hidden />
      Download PDF
    </a>
  );
}
