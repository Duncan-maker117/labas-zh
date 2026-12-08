import { useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { routeShell } from "@/lib/route-shell";
import { trpc } from "@/utils/trpc";
import { Button } from "@labas/ui/components/button";
import { Card, CardContent } from "@labas/ui/components/card";
import { Input } from "@labas/ui/components/input";
import { Label } from "@labas/ui/components/label";
import { MaterialIcon } from "@/components/ui/MaterialIcon";
import { QrImageBox } from "@/components/billing/QrImageBox";

export const Route = createFileRoute("/pricing")({
  staticData: routeShell.app,
  component: PricingPage,
  beforeLoad: async () => {
    const session = await authClient.getSession();
    if (!session.data) {
      throw redirect({ to: "/login" });
    }
    return { session };
  },
});

function formatDateCn(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const d = new Date(value);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

function PricingPage() {
  const { session } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [selectedPlanCode, setSelectedPlanCode] = useState<string>("half_year");

  const statusQuery = useQuery(trpc.billing.getStatus.queryOptions());
  const status = statusQuery.data;

  const redeemMutation = useMutation({
    ...trpc.billing.redeemCode.mutationOptions(),
    onSuccess: (data) => {
      toast.success(
        `激活成功！已开通${data.planName ?? "会员"}，有效期至 ${formatDateCn(data.endsAt)}`,
      );
      setCode("");
      void queryClient.invalidateQueries();
    },
    onError: (err) => {
      toast.error(err.message || "兑换码无效或已使用");
    },
  });

  const handleCopyWechat = async (wechatId: string) => {
    try {
      await navigator.clipboard.writeText(wechatId);
      toast.success(`已复制作者微信号：${wechatId}`);
    } catch {
      toast.error("复制失败，请手动复制");
    }
  };

  const plans = status?.plans ?? [];
  const selectedPlan =
    plans.find((p) => p.code === selectedPlanCode) ?? plans[1] ?? plans[0];
  const contact = status?.authorContact;

  return (
    <div className="min-h-screen bg-[var(--warm-cream)] px-6 pb-32 pt-8 md:px-12 lg:px-16 max-w-6xl mx-auto">
      {/* Header */}
      <section className="mb-8 flex flex-col gap-2">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--lemon-400)]/40 px-3 py-1 text-xs font-bold text-[var(--lemon-800)]">
          <MaterialIcon name="workspace_premium" className="text-sm" />
          会员中心与额度说明
        </div>
        <h1 className="text-3xl md:text-4xl font-headline font-extrabold text-[var(--clay-black)] tracking-tight">
          升级会员，无限畅刷题库与更多 AI 次数
        </h1>
        <p className="text-sm md:text-base text-[var(--warm-charcoal)] max-w-3xl">
          免费用户每日自动重置刷题与 AI 体验次数；升级会员后可无限次畅刷全站公开/固定题库，并按套餐档位解锁更高的每日 AI 次数、单次整卷题量上限与平台赠送额度（无需自己配置 API Key）。
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[var(--warm-charcoal)]">
          <span className="font-semibold text-[var(--clay-black)]">固定题库入口：</span>
          <Link
            to="/packages"
            search={{ tab: "all" }}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--oat-border)] bg-[var(--pure-white)] px-3 py-1 font-medium text-[var(--matcha-800)] hover:bg-[var(--matcha-50)]"
          >
            <MaterialIcon name="folder" className="text-xs" />
            练习套题（全部公开套题）
          </Link>
          <Link
            to="/bank"
            search={{ tab: "public" }}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--oat-border)] bg-[var(--pure-white)] px-3 py-1 font-medium text-[var(--matcha-800)] hover:bg-[var(--matcha-50)]"
          >
            <MaterialIcon name="database" className="text-xs" />
            题库（公开题目）
          </Link>
        </div>
      </section>

      {/* Current Membership & Today's Quota */}
      <section className="mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-5">
            <div className="flex items-center gap-3 mb-2">
              <div
                className={`h-10 w-10 rounded-[var(--radius-lg)] flex items-center justify-center ${
                  status?.isMember
                    ? "bg-[var(--matcha-300)] text-[var(--matcha-800)]"
                    : "bg-[var(--oat-light)] text-[var(--warm-charcoal)]"
                }`}
              >
                <MaterialIcon name="workspace_premium" className="text-xl" />
              </div>
              <div>
                <p className="text-xs text-[var(--warm-charcoal)]">当前身份</p>
                <p className="text-lg font-headline font-bold text-[var(--clay-black)]">
                  {status?.isMember ? status.planName ?? "正式会员" : "免费体验用户"}
                </p>
              </div>
            </div>
            <p className="text-xs text-[var(--warm-charcoal)]">
              {status?.isMember
                ? `有效期至：${formatDateCn(status.endsAt)}（续费自动顺延）`
                : `登录邮箱：${session.data?.user.email ?? "-"}`}
            </p>
          </CardContent>
        </Card>

        <Card className="clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[var(--warm-charcoal)]">
                今日固定题库刷题
              </span>
              <span className="text-xs font-bold text-[var(--matcha-700)]">
                {status?.practiceLimit === null
                  ? "会员不限次"
                  : `剩余 ${status?.practiceRemaining ?? 0} / ${status?.practiceLimit ?? 3} 次`}
              </span>
            </div>
            <p className="text-2xl font-headline font-extrabold text-[var(--clay-black)]">
              {status?.practiceLimit === null
                ? "无限畅刷"
                : `已用 ${status?.practiceUsed ?? 0} / ${status?.practiceLimit ?? 3} 次`}
            </p>
            <p className="mt-1 text-xs text-[var(--warm-charcoal)]">
              每日北京时间 00:00 自动重置
            </p>
          </CardContent>
        </Card>

        <Card className="clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[var(--warm-charcoal)]">
                  今日平台 AI 生题与批改
                </span>
                <span className="text-xs font-bold text-[var(--slushie-800)]">
                  {status?.aiLimit === null
                    ? "管理员不限次"
                    : `剩余 ${status?.aiRemaining ?? 0} / ${status?.aiLimit ?? 3} 次`}
                </span>
              </div>
              <p className="text-2xl font-headline font-extrabold text-[var(--clay-black)]">
                {status?.aiLimit === null
                  ? "无限畅用"
                  : `已用 ${status?.aiUsed ?? 0} / ${status?.aiLimit ?? 3} 次`}
              </p>
              <p className="mt-1 text-xs text-[var(--warm-charcoal)]">
                单次最高可出 {status?.aiMaxQuestionsPerTask ?? 20} 题（次日 0 点重置今日次数）
              </p>
          </CardContent>
        </Card>
      </section>

      {/* Clear Explanation of Daily AI Count vs Token Balance */}
      <section className="mb-8">
        <div className="rounded-[var(--radius-xl)] border border-[var(--oat-border)] bg-[var(--pure-white)] px-5 py-4 text-xs leading-relaxed text-[var(--warm-charcoal)]">
          <p className="font-bold text-[var(--clay-black)] mb-1 flex items-center gap-1.5">
            <MaterialIcon name="help_outline" className="text-sm text-[var(--matcha-600)]" />
            「每日 AI 次数」和「赠送平台 AI 额度（Tokens）」是什么关系？
          </p>
          <p>
            两者<strong>分开计算、同时生效</strong>：<strong>每日 AI 次数</strong>限制你当天最多能发起多少次平台 AI 生题/批改（北京时间每日 0 点自动刷新）；
            <strong>赠送的 AI 额度（Tokens）</strong>是你账号里的总燃料余额，<strong>跨天不清空、用完为止</strong>，每次使用平台 AI 会按实际消耗扣除相应 Tokens。
            当今日次数用完时，即使余额里还有赠送 Tokens，也需等次日 0 点次数刷新后继续使用平台 AI（或随时在出题页切换填自己的 API Key 不受次数限制）。
          </p>
        </div>
      </section>

      {/* Plans Grid */}
      <section className="mb-10">
        <h2 className="text-xl font-headline font-bold text-[var(--clay-black)] mb-4">
          1. 选择会员周期套餐
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {plans.map((plan) => {
            const isSelected = selectedPlan?.code === plan.code;
            const monthlyEquivalent = Math.round(
              (plan.priceYuan / (plan.durationDays / 30)) * 10,
            ) / 10;
            const monthlyBase = plans.find((p) => p.code === "monthly")?.priceYuan ?? 39;
            const discountRatio =
              plan.code !== "monthly" && monthlyBase > 0
                ? Math.round((monthlyEquivalent / monthlyBase) * 100) / 10
                : null;
            const maxQ = plan.maxQuestionsPerTask ?? (plan.code === "yearly" ? 80 : plan.code === "half_year" ? 60 : 40);

            return (
              <button
                key={plan.code}
                type="button"
                onClick={() => setSelectedPlanCode(plan.code)}
                className={`text-left rounded-[var(--radius-xl)] border-2 p-6 transition-all clay-shadow clay-hover cursor-pointer ${
                  isSelected
                    ? "border-[var(--matcha-600)] bg-[var(--matcha-50)]"
                    : "border-[var(--oat-border)] bg-[var(--pure-white)] hover:border-[var(--matcha-400)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-lg font-headline font-extrabold text-[var(--clay-black)]">
                    {plan.name}
                  </span>
                  {plan.badge && (
                    <span className="rounded-full bg-[var(--matcha-600)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--pure-white)]">
                      {plan.badge}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-sm font-bold text-[var(--clay-black)]">¥</span>
                  <span className="text-4xl font-headline font-extrabold text-[var(--clay-black)]">
                    {plan.priceYuan}
                  </span>
                  <span className="text-xs text-[var(--warm-charcoal)]">
                    / {plan.durationDays} 天（约 ¥{monthlyEquivalent}/月
                    {discountRatio ? ` · 约 ${discountRatio} 折` : ""}）
                  </span>
                </div>

                <p className="text-xs text-[var(--warm-charcoal)] mb-4 min-h-[36px]">
                  {plan.description}
                </p>

                <ul className="space-y-2 text-xs text-[var(--clay-black)]">
                  <li className="flex items-center gap-2">
                    <MaterialIcon
                      name="check_circle"
                      className="text-sm text-[var(--matcha-600)]"
                    />
                    全站公开 / 固定题库 <strong>无限次畅刷</strong>
                  </li>
                  <li className="flex items-center gap-2">
                    <MaterialIcon
                      name="check_circle"
                      className="text-sm text-[var(--matcha-600)]"
                    />
                    每日 AI 生题与批改：<strong>{plan.dailyAiLimit} 次 / 天</strong>
                  </li>
                  <li className="flex items-center gap-2">
                    <MaterialIcon
                      name="check_circle"
                      className="text-sm text-[var(--matcha-600)]"
                    />
                    单次 AI 最高出题：<strong>{maxQ} 题 / 次</strong>
                  </li>
                  <li className="flex items-center gap-2">
                    <MaterialIcon
                      name="check_circle"
                      className="text-sm text-[var(--matcha-600)]"
                    />
                    赠送平台 AI 额度：<strong>{(plan.bonusTokens / 10000).toFixed(0)} 万 Tokens</strong>
                  </li>
                </ul>
              </button>
            );
          })}
        </div>

        {/* Tier Comparison Table */}
        {plans.length >= 3 && (
          <Card className="mt-5 bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)] overflow-hidden">
            <CardContent className="p-0 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--oat-light)] text-[var(--clay-black)]">
                  <tr>
                    <th className="px-4 py-3 font-bold">权益对比</th>
                    <th className="px-4 py-3 font-semibold text-[var(--warm-charcoal)]">免费体验</th>
                    {plans.map((p) => (
                      <th key={p.code} className="px-4 py-3 font-bold text-[var(--matcha-800)]">
                        {p.name}（¥{p.priceYuan}）
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--oat-border)] text-[var(--clay-black)]">
                  <tr>
                    <td className="px-4 py-3 font-medium">公开 / 固定题库刷题</td>
                    <td className="px-4 py-3 text-[var(--warm-charcoal)]">
                      每日 {status?.practiceLimit ?? 3} 次
                    </td>
                    {plans.map((p) => (
                      <td key={p.code} className="px-4 py-3 font-semibold text-[var(--matcha-700)]">
                        不限次
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">每日平台 AI 生题与批改</td>
                    <td className="px-4 py-3 text-[var(--warm-charcoal)]">
                      {status?.aiLimit && !status.isMember ? status.aiLimit : 3} 次 / 天
                    </td>
                    {plans.map((p) => (
                      <td key={p.code} className="px-4 py-3 font-bold">
                        {p.dailyAiLimit} 次 / 天
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">单次平台 AI 最高出题</td>
                    <td className="px-4 py-3 text-[var(--warm-charcoal)]">20 题（局部练习）</td>
                    {plans.map((p) => (
                      <td key={p.code} className="px-4 py-3 font-bold">
                        {p.maxQuestionsPerTask ?? 40} 题
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-medium">赠送平台 AI 总额度</td>
                    <td className="px-4 py-3 text-[var(--warm-charcoal)]">基础体验池</td>
                    {plans.map((p) => {
                      const perMonth = Math.round(
                        (p.bonusTokens / 10000) / Math.max(1, p.durationDays / 30),
                      );
                      return (
                        <td key={p.code} className="px-4 py-3 font-bold">
                          {(p.bonusTokens / 10000).toFixed(0)} 万（约 {perMonth} 万/月）
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Redemption Code + Personal QR Code Payment */}
      <section className="mb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Redemption Code Box */}
        <Card className="lg:col-span-5 clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MaterialIcon name="vpn_key" className="text-[var(--matcha-600)]" />
              <h2 className="text-lg font-headline font-bold text-[var(--clay-black)]">
                2. 已有兑换码？直接激活
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[var(--warm-charcoal)]">
              如果你已通过作者微信或外部店铺拿到会员激活码，直接粘贴到下方点击激活，会员时长与 AI 额度立即到账。
            </p>

            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!code.trim()) return;
                redeemMutation.mutate({ code: code.trim() });
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="pricing-redeem-input" className="text-xs font-semibold">
                  会员兑换码 / 激活码
                </Label>
                <Input
                  id="pricing-redeem-input"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="例如 DUNCAN-H180-XXXX-XXXX"
                  className="font-mono uppercase bg-[var(--warm-cream)]"
                />
              </div>
              <Button
                type="submit"
                disabled={redeemMutation.isPending || !code.trim()}
                className="w-full bg-[var(--matcha-600)] text-[var(--pure-white)] hover:bg-[var(--matcha-700)] clay-hover"
              >
                {redeemMutation.isPending ? "正在激活..." : "立即兑换并开通会员"}
              </Button>
            </form>

            {contact?.externalShopUrl && (
              <div className="pt-2 border-t border-[var(--oat-border)]">
                <a
                  href={contact.externalShopUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[var(--radius-lg)] border-2 border-[var(--clay-black)] bg-[var(--clay-black)] px-4 py-2.5 text-sm font-semibold text-[var(--pure-white)] hover:bg-[var(--warm-charcoal)] transition-colors"
                >
                  <MaterialIcon name="open_in_new" className="text-base" />
                  前往 24 小时自动发货店铺买激活码
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right: Personal WeChat / Alipay QR Codes */}
        <Card className="lg:col-span-7 clay-shadow bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MaterialIcon name="payments" className="text-[var(--matcha-600)]" />
                <h2 className="text-lg font-headline font-bold text-[var(--clay-black)]">
                  3. 扫码付款开通（个人微信 / 支付宝）
                </h2>
              </div>
              {selectedPlan && (
                <span className="rounded-full bg-[var(--matcha-100)] px-3 py-1 text-xs font-bold text-[var(--matcha-800)]">
                  已选：{selectedPlan.name} · ¥{selectedPlan.priceYuan}
                </span>
              )}
            </div>

            <div className="rounded-[var(--radius-lg)] bg-[var(--lemon-400)]/20 border border-[var(--lemon-600)]/40 p-3.5 text-xs leading-relaxed text-[var(--clay-black)]">
              <p className="font-bold mb-1">付款与开通步骤：</p>
              <p>
                {contact?.wechatPayNote ||
                  "扫码支付时请务必在备注里写上你的注册邮箱，付款后添加作者微信发送截图，即可为你开通会员或发放兑换码。"}
              </p>
              <p className="mt-1 font-mono text-[11px] text-[var(--warm-charcoal)]">
                你的当前注册邮箱：{session.data?.user.email ?? "-"}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <QrImageBox
                src="/pay/wechat-pay.png"
                alt="个人微信收款码"
                label="微信扫码支付"
                accentClass="bg-[var(--matcha-300)] text-[var(--matcha-800)]"
                fileHint="public/pay/wechat-pay.png"
              />
              <QrImageBox
                src="/pay/alipay.png"
                alt="个人支付宝收款码"
                label="支付宝扫码支付"
                accentClass="bg-[var(--slushie-500)]/25 text-[var(--slushie-800)]"
                fileHint="public/pay/alipay.png"
              />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Contact Author & Custom Development Ad Banner */}
      <section>
        <Card className="clay-shadow border-2 border-[var(--matcha-400)] bg-gradient-to-br from-[var(--matcha-50)] to-[var(--pure-white)] rounded-[var(--radius-xl)]">
          <CardContent className="p-6 md:p-8 flex flex-col md:flex-row items-center gap-6">
            <div className="shrink-0">
              <QrImageBox
                src="/pay/author-wechat.png"
                alt="作者微信二维码"
                label="添加作者微信"
                accentClass="bg-[var(--clay-black)] text-[var(--pure-white)]"
                fileHint="public/pay/author-wechat.png"
              />
            </div>
            <div className="flex-1 space-y-3 text-center md:text-left">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--matcha-300)] px-3 py-1 text-xs font-bold text-[var(--matcha-800)]">
                <MaterialIcon name="support_agent" className="text-sm" />
                联系作者 · 定制开发
              </span>
              <h2 className="text-2xl font-headline font-extrabold text-[var(--clay-black)]">
                {contact?.headline || "联系作者 · 定制开发与会员服务"}
              </h2>
              <p className="text-sm leading-relaxed text-[var(--warm-charcoal)]">
                {contact?.description ||
                  "如需人工开通会员、定制外语学习网站、AI 应用接入或个人/企业软件开发，欢迎扫码添加作者微信沟通。"}
              </p>
              {contact?.wechatId && (
                <div className="inline-flex items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--oat-border)] bg-[var(--pure-white)] px-4 py-2">
                  <span className="text-xs text-[var(--warm-charcoal)]">作者微信号：</span>
                  <span className="font-mono text-sm font-bold text-[var(--clay-black)]">
                    {contact.wechatId}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      void handleCopyWechat(contact.wechatId);
                    }}
                  >
                    复制
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
