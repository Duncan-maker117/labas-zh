import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@labas/ui/components/dialog";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

interface QrImageBoxProps {
  src: string;
  alt: string;
  label: string;
  accentClass: string;
  fileHint: string;
}

export function QrImageBox({
  src,
  alt,
  label,
  accentClass,
  fileHint,
}: QrImageBoxProps) {
  const [failed, setFailed] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col items-center rounded-[var(--radius-xl)] border-2 border-[var(--oat-border)] bg-[var(--pure-white)] p-4 text-center clay-shadow">
        <span
          className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${accentClass}`}
        >
          <MaterialIcon name="qr_code_2" className="text-sm" />
          {label}
        </span>

        {!failed ? (
          <button
            type="button"
            onClick={() => setZoomOpen(true)}
            aria-label={`点击放大查看${label}`}
            className="group relative flex flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--matcha-600)] rounded-[var(--radius-lg)]"
          >
            <div className="h-48 w-48 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--oat-border)] bg-white p-2 transition-transform duration-150 group-hover:scale-[1.02]">
              <img
                src={src}
                alt={alt}
                onError={() => setFailed(true)}
                className="h-full w-full object-contain"
              />
            </div>
            <span className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-[var(--warm-charcoal)] group-hover:text-[var(--clay-black)]">
              <MaterialIcon name="zoom_in" className="text-sm" />
              点击放大扫码
            </span>
          </button>
        ) : (
          <div className="flex h-48 w-48 flex-col items-center justify-center rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--oat-border)] bg-[var(--warm-cream)] px-3 text-center">
            <MaterialIcon
              name="qr_code_2"
              className="mb-2 text-4xl text-[var(--warm-silver)]"
            />
            <p className="text-xs font-semibold text-[var(--clay-black)]">
              待放置{label}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--warm-charcoal)]">
              将图片保存为 <code className="font-mono text-[10px]">{fileHint}</code> 即可自动显示
            </p>
          </div>
        )}
      </div>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-center gap-2 text-lg font-headline font-bold">
              <MaterialIcon name="qr_code_2" className="text-[var(--matcha-600)]" />
              {label}
            </DialogTitle>
            <DialogDescription className="text-center text-xs text-[var(--warm-charcoal)]">
              请使用手机微信或支付宝扫一扫（按 ESC 或点击右上角关闭）
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-2">
            <div className="h-72 w-72 sm:h-80 sm:w-80 rounded-[var(--radius-xl)] border-2 border-[var(--oat-border)] bg-white p-3 shadow-sm">
              <img
                src={src}
                alt={`${alt}（高清放大）`}
                className="h-full w-full object-contain"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
