import { useState } from "react";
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

  return (
    <div className="flex flex-col items-center rounded-[var(--radius-xl)] border-2 border-[var(--oat-border)] bg-[var(--pure-white)] p-4 text-center clay-shadow">
      <span
        className={`mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${accentClass}`}
      >
        <MaterialIcon name="qr_code_2" className="text-sm" />
        {label}
      </span>

      {!failed ? (
        <div className="h-44 w-44 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--oat-border)] bg-[var(--warm-cream)] p-2">
          <img
            src={src}
            alt={alt}
            onError={() => setFailed(true)}
            className="h-full w-full object-contain"
          />
        </div>
      ) : (
        <div className="flex h-44 w-44 flex-col items-center justify-center rounded-[var(--radius-lg)] border-2 border-dashed border-[var(--oat-border)] bg-[var(--warm-cream)] px-3 text-center">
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
  );
}
