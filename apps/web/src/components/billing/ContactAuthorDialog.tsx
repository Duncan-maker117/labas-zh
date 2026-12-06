import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@labas/ui/components/dialog";
import { Button } from "@labas/ui/components/button";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { trpc } from "@/utils/trpc";
import { QrImageBox } from "./QrImageBox";

interface ContactAuthorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ContactAuthorDialog({
  open,
  onOpenChange,
}: ContactAuthorDialogProps) {
  const publicInfo = useQuery({
    ...trpc.billing.getPublicInfo.queryOptions(),
    enabled: open,
  });

  const contact = publicInfo.data?.authorContact;
  const headline = contact?.headline || "联系作者 · 定制开发与会员服务";
  const description =
    contact?.description ||
    "如需人工开通会员、定制外语学习网站、AI 应用接入或个人/企业软件开发，欢迎扫码添加作者微信沟通。";
  const wechatId = contact?.wechatId?.trim() ?? "";

  const handleCopyWechat = async () => {
    if (!wechatId) return;
    try {
      await navigator.clipboard.writeText(wechatId);
      toast.success(`微信号已复制：${wechatId}`);
    } catch {
      toast.error("复制失败，请手动选中复制");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-headline font-extrabold">
            <MaterialIcon name="support_agent" className="text-[var(--matcha-600)]" />
            {headline}
          </DialogTitle>
          <DialogDescription className="text-sm text-[var(--warm-charcoal)] leading-relaxed">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-4 py-2">
          <QrImageBox
            src="/pay/author-wechat.png"
            alt="作者个人微信二维码"
            label="作者个人微信"
            accentClass="bg-[var(--matcha-300)] text-[var(--matcha-800)]"
            fileHint="public/pay/author-wechat.png"
          />

          {wechatId ? (
            <div className="flex w-full items-center justify-between rounded-[var(--radius-lg)] border-2 border-[var(--oat-border)] bg-[var(--pure-white)] px-4 py-3">
              <div>
                <p className="text-xs text-[var(--warm-charcoal)]">作者微信号</p>
                <p className="font-mono text-sm font-bold text-[var(--clay-black)]">
                  {wechatId}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  void handleCopyWechat();
                }}
              >
                复制微信号
              </Button>
            </div>
          ) : (
            <p className="text-xs text-[var(--warm-charcoal)]">
              提示：站长可在后台「会员与兑换码」设置中填写微信号，前台将自动展示一键复制按钮。
            </p>
          )}

          <div className="w-full rounded-[var(--radius-lg)] bg-[var(--oat-light)] p-4 text-xs leading-relaxed text-[var(--warm-charcoal)] space-y-1.5">
            <p className="font-bold text-[var(--clay-black)]">可承接与支持：</p>
            <p>• 会员人工开通 / 兑换码发放 / 使用答疑</p>
            <p>• 外语学习平台、题库系统与 AI 智能应用定制开发</p>
            <p>• 个人品牌官网、小程序与自动化工具搭建</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
