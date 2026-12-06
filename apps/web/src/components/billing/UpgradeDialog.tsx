import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@labas/ui/components/dialog";
import { Button } from "@labas/ui/components/button";
import { Input } from "@labas/ui/components/input";
import { Label } from "@labas/ui/components/label";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { trpc } from "@/utils/trpc";

interface UpgradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  reason?: string | null;
  onRedeemed?: () => void;
}

export function isQuotaErrorMessage(message?: string | null): boolean {
  if (!message) return false;
  return (
    message.includes("QUOTA_PRACTICE_EXCEEDED") ||
    message.includes("QUOTA_AI_EXCEEDED")
  );
}

export function stripQuotaCode(message?: string | null): string {
  if (!message) return "";
  return message
    .replace(/^\[QUOTA_PRACTICE_EXCEEDED\]\s*/, "")
    .replace(/^\[QUOTA_AI_EXCEEDED\]\s*/, "");
}

export function UpgradeDialog({
  open,
  onOpenChange,
  reason,
  onRedeemed,
}: UpgradeDialogProps) {
  const [code, setCode] = useState("");
  const queryClient = useQueryClient();

  const redeem = useMutation({
    ...trpc.billing.redeemCode.mutationOptions(),
    onSuccess: (data) => {
      toast.success(
        `兑换成功！已开通${data.planName ?? "会员"}，权益立即生效`,
      );
      setCode("");
      void queryClient.invalidateQueries();
      onOpenChange(false);
      onRedeemed?.();
    },
    onError: (err) => {
      toast.error(err.message || "兑换失败，请检查兑换码");
    },
  });

  const cleanReason =
    stripQuotaCode(reason) ||
    "今日免费体验次数已用完。开通会员可不限次畅刷固定题库，并解锁更高每日 AI 生题与批改次数。";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-headline font-extrabold">
            <MaterialIcon
              name="workspace_premium"
              className="text-[var(--lemon-700)]"
            />
            今日免费额度已用完
          </DialogTitle>
          <DialogDescription className="text-sm text-[var(--warm-charcoal)] leading-relaxed">
            {cleanReason}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          <div className="rounded-[var(--radius-lg)] border-2 border-[var(--matcha-400)]/50 bg-[var(--matcha-50)] p-4 text-xs text-[var(--matcha-800)] space-y-1">
            <p className="font-bold text-sm">会员专享权益</p>
            <p>• 全站固定题库不限次畅刷（无每日 3 次限制）</p>
            <p>• 每日 AI 生题与作文/口语批改次数大幅提升（20~50 次/天）</p>
            <p>• 获赠额外平台 AI 额度，无需自己配置 API Key</p>
          </div>

          <form
            className="space-y-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!code.trim()) return;
              redeem.mutate({ code: code.trim() });
            }}
          >
            <Label htmlFor="upgrade-redeem-code" className="text-xs font-semibold">
              已有兑换码？直接输入立即开通
            </Label>
            <div className="flex gap-2">
              <Input
                id="upgrade-redeem-code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="例如 DUNCAN-M30-XXXX-XXXX"
                className="font-mono uppercase bg-[var(--pure-white)]"
              />
              <Button
                type="submit"
                disabled={redeem.isPending || !code.trim()}
                className="shrink-0 bg-[var(--matcha-600)] text-[var(--pure-white)] hover:bg-[var(--matcha-700)]"
              >
                {redeem.isPending ? "激活中..." : "激活"}
              </Button>
            </div>
          </form>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              明天再来
            </Button>
            <Link to="/pricing" onClick={() => onOpenChange(false)}>
              <Button className="bg-[var(--clay-black)] text-[var(--pure-white)] hover:bg-[var(--warm-charcoal)]">
                查看套餐与扫码开通
              </Button>
            </Link>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
