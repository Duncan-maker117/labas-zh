import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { trpc } from "@/utils/trpc";
import { Button } from "@labas/ui/components/button";
import { Card, CardContent } from "@labas/ui/components/card";
import { Input } from "@labas/ui/components/input";
import { Label } from "@labas/ui/components/label";
import { MaterialIcon } from "@/components/ui/MaterialIcon";

export const Route = createFileRoute("/admin/billing")({
  component: AdminBillingPage,
});

type PlanCode = "monthly" | "half_year" | "yearly";

interface EditablePlan {
  name: string;
  priceYuan: number;
  durationDays: number;
  dailyAiLimit: number;
  maxQuestionsPerTask: number;
  bonusTokens: number;
  description: string;
}

const PLAN_LABELS: Record<PlanCode, string> = {
  monthly: "月度冲刺卡",
  half_year: "半年备考卡",
  yearly: "年度畅学卡",
};

function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "-";
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function AdminBillingPage() {
  const overview = useQuery(trpc.billing.adminGetOverview.queryOptions());
  const data = overview.data;

  // 1. Grant membership by email
  const [grantEmail, setGrantEmail] = useState("");
  const [grantPlan, setGrantPlan] = useState<PlanCode>("monthly");
  const [grantNote, setGrantNote] = useState("");

  // 2. Generate redemption codes
  const [codePlan, setCodePlan] = useState<PlanCode>("monthly");
  const [codeCount, setCodeCount] = useState("5");
  const [codeNote, setCodeNote] = useState("");
  const [lastGeneratedCodes, setLastGeneratedCodes] = useState<string[]>([]);

  // 3. Billing settings
  const [freeDailyPracticeLimit, setFreeDailyPracticeLimit] = useState("3");
  const [freeDailyAiLimit, setFreeDailyAiLimit] = useState("3");
  const [wechatId, setWechatId] = useState("");
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");
  const [wechatPayNote, setWechatPayNote] = useState("");
  const [externalShopUrl, setExternalShopUrl] = useState("");
  const [plansForm, setPlansForm] = useState<Record<PlanCode, EditablePlan> | null>(null);

  useEffect(() => {
    if (!data?.settings) return;
    setFreeDailyPracticeLimit(String(data.settings.freeDailyPracticeLimit));
    setFreeDailyAiLimit(String(data.settings.freeDailyAiLimit));
    setWechatId(data.settings.authorContact.wechatId);
    setHeadline(data.settings.authorContact.headline);
    setDescription(data.settings.authorContact.description);
    setWechatPayNote(data.settings.authorContact.wechatPayNote);
    setExternalShopUrl(data.settings.authorContact.externalShopUrl);
    setPlansForm({
      monthly: { ...data.settings.plans.monthly },
      half_year: { ...data.settings.plans.half_year },
      yearly: { ...data.settings.plans.yearly },
    });
  }, [data?.settings]);

  const grantMutation = useMutation({
    ...trpc.billing.adminGrantMembership.mutationOptions(),
    onSuccess: (res) => {
      toast.success(
        `已为 ${res.user.email} 开通会员（到期：${formatDateTime(res.subscription?.endsAt)}）`,
      );
      setGrantEmail("");
      setGrantNote("");
      void overview.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "开通失败，请确认该邮箱已注册");
    },
  });

  const generateCodesMutation = useMutation({
    ...trpc.billing.adminGenerateCodes.mutationOptions(),
    onSuccess: (res) => {
      const list = res.codes.map((c) => c.code);
      setLastGeneratedCodes(list);
      toast.success(`成功生成 ${list.length} 个兑换码`);
      void overview.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "生成失败");
    },
  });

  const revokeCodeMutation = useMutation({
    ...trpc.billing.adminRevokeCode.mutationOptions(),
    onSuccess: () => {
      toast.success("已作废该兑换码");
      void overview.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "作废失败");
    },
  });

  const updateSettingsMutation = useMutation({
    ...trpc.billing.adminUpdateSettings.mutationOptions(),
    onSuccess: () => {
      toast.success("会员规则、价格与作者信息已保存生效");
      void overview.refetch();
    },
    onError: (err) => {
      toast.error(err.message || "保存失败");
    },
  });

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`已复制${label}`);
    } catch {
      toast.error("复制失败，请手动复制");
    }
  };

  return (
    <div className="max-w-5xl space-y-8 pb-20">
      <div>
        <h1 className="text-3xl font-headline font-extrabold text-[var(--clay-black)]">
          会员、兑换码与收款管理
        </h1>
        <p className="mt-1 text-sm text-[var(--warm-charcoal)]">
          管理每日免费限免次数、生成会员兑换码、按邮箱一键手动开通会员，并维护你的微信号与定制开发广告信息。
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-4">
            <p className="text-xs text-[var(--warm-charcoal)]">当前有效会员</p>
            <p className="mt-1 text-2xl font-headline font-extrabold text-[var(--matcha-700)]">
              {data?.activeMembersCount ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-4">
            <p className="text-xs text-[var(--warm-charcoal)]">未兑换激活码</p>
            <p className="mt-1 text-2xl font-headline font-extrabold text-[var(--clay-black)]">
              {data?.codeStats.unused ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-4">
            <p className="text-xs text-[var(--warm-charcoal)]">已核销激活码</p>
            <p className="mt-1 text-2xl font-headline font-extrabold text-[var(--slushie-800)]">
              {data?.codeStats.redeemed ?? 0}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-4">
            <p className="text-xs text-[var(--warm-charcoal)]">免费每日限额</p>
            <p className="mt-1 text-lg font-headline font-bold text-[var(--clay-black)]">
              刷题 {data?.settings.freeDailyPracticeLimit ?? 3} / AI {data?.settings.freeDailyAiLimit ?? 3}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions: Grant by Email + Generate Codes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Grant by Email */}
        <Card className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MaterialIcon name="person_add" className="text-[var(--matcha-600)]" />
              <h2 className="text-lg font-headline font-bold text-[var(--clay-black)]">
                扫码收款后：按邮箱一键开通会员
              </h2>
            </div>
            <p className="text-xs text-[var(--warm-charcoal)]">
              对方扫了你的收款码并在微信发截图给你后，输入他的注册邮箱，点一下即可自动开通或顺延会员时长。
            </p>

            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!grantEmail.trim()) return;
                grantMutation.mutate({
                  email: grantEmail.trim(),
                  planCode: grantPlan,
                  note: grantNote.trim() || undefined,
                });
              }}
            >
              <div className="space-y-1">
                <Label htmlFor="grant-email" className="text-xs">用户注册邮箱</Label>
                <Input
                  id="grant-email"
                  type="email"
                  value={grantEmail}
                  onChange={(e) => setGrantEmail(e.target.value)}
                  placeholder="user@example.com"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="grant-plan" className="text-xs">开通套餐</Label>
                <select
                  id="grant-plan"
                  value={grantPlan}
                  onChange={(e) => setGrantPlan(e.target.value as PlanCode)}
                  className="w-full rounded-[var(--radius-md)] border border-[var(--oat-border)] bg-[var(--pure-white)] px-3 py-2 text-sm"
                >
                  <option value="monthly">月度会员（{data?.settings.plans.monthly.durationDays ?? 30}天）</option>
                  <option value="half_year">半年备考卡（{data?.settings.plans.half_year.durationDays ?? 180}天）</option>
                  <option value="yearly">年度畅学卡（{data?.settings.plans.yearly.durationDays ?? 365}天）</option>
                </select>
              </div>

              <div className="space-y-1">
                <Label htmlFor="grant-note" className="text-xs">备注（选填，例如微信转账单号）</Label>
                <Input
                  id="grant-note"
                  value={grantNote}
                  onChange={(e) => setGrantNote(e.target.value)}
                  placeholder="例如：微信收款 139 元"
                />
              </div>

              <Button
                type="submit"
                disabled={grantMutation.isPending || !grantEmail.trim()}
                className="w-full bg-[var(--matcha-600)] text-[var(--pure-white)] hover:bg-[var(--matcha-700)]"
              >
                {grantMutation.isPending ? "开通中..." : "立即开通 / 续期会员"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Generate Redemption Codes */}
        <Card className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-6 space-y-4">
            <div className="flex items-center gap-2">
              <MaterialIcon name="vpn_key" className="text-[var(--matcha-600)]" />
              <h2 className="text-lg font-headline font-bold text-[var(--clay-black)]">
                批量生成会员兑换码（可挂自动发卡）
              </h2>
            </div>
            <p className="text-xs text-[var(--warm-charcoal)]">
              生成后可一键复制发给微信客户，或批量导入微店 / 小红书 / 闲鱼实现 24 小时自动发货。
            </p>

            <form
              className="space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                const countNum = Math.min(100, Math.max(1, Number.parseInt(codeCount, 10) || 1));
                generateCodesMutation.mutate({
                  planCode: codePlan,
                  count: countNum,
                  note: codeNote.trim() || undefined,
                });
              }}
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="code-plan" className="text-xs">套餐类型</Label>
                  <select
                    id="code-plan"
                    value={codePlan}
                    onChange={(e) => setCodePlan(e.target.value as PlanCode)}
                    className="w-full rounded-[var(--radius-md)] border border-[var(--oat-border)] bg-[var(--pure-white)] px-3 py-2 text-sm"
                  >
                    <option value="monthly">月度会员</option>
                    <option value="half_year">半年备考卡</option>
                    <option value="yearly">年度畅学卡</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="code-count" className="text-xs">生成数量（1~100）</Label>
                  <Input
                    id="code-count"
                    type="number"
                    min={1}
                    max={100}
                    value={codeCount}
                    onChange={(e) => setCodeCount(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="code-note" className="text-xs">批次备注（选填）</Label>
                <Input
                  id="code-note"
                  value={codeNote}
                  onChange={(e) => setCodeNote(e.target.value)}
                  placeholder="例如：小红书 12 月上架批次"
                />
              </div>

              <Button
                type="submit"
                disabled={generateCodesMutation.isPending}
                className="w-full bg-[var(--clay-black)] text-[var(--pure-white)] hover:bg-[var(--warm-charcoal)]"
              >
                {generateCodesMutation.isPending ? "生成中..." : "生成兑换码"}
              </Button>
            </form>

            {lastGeneratedCodes.length > 0 && (
              <div className="rounded-[var(--radius-lg)] bg-[var(--warm-cream)] border border-[var(--oat-border)] p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[var(--clay-black)]">
                    刚刚生成的 {lastGeneratedCodes.length} 个兑换码
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      void handleCopyText(lastGeneratedCodes.join("\n"), "全部兑换码");
                    }}
                  >
                    一键复制全部
                  </Button>
                </div>
                <pre className="max-h-36 overflow-y-auto font-mono text-xs text-[var(--matcha-800)] whitespace-pre-wrap">
                  {lastGeneratedCodes.join("\n")}
                </pre>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Settings Form */}
      {plansForm && (
        <Card className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center gap-2">
              <MaterialIcon name="tune" className="text-[var(--matcha-600)]" />
              <h2 className="text-lg font-headline font-bold text-[var(--clay-black)]">
                限免规则、套餐定价与作者联系信息设置
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label htmlFor="free-practice-limit" className="text-xs font-semibold">
                  免费用户每日刷题上限（次/天）
                </Label>
                <Input
                  id="free-practice-limit"
                  type="number"
                  min={0}
                  max={500}
                  value={freeDailyPracticeLimit}
                  onChange={(e) => setFreeDailyPracticeLimit(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="free-ai-limit" className="text-xs font-semibold">
                  免费用户每日平台 AI 上限（次/天）
                </Label>
                <Input
                  id="free-ai-limit"
                  type="number"
                  min={0}
                  max={500}
                  value={freeDailyAiLimit}
                  onChange={(e) => setFreeDailyAiLimit(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(["monthly", "half_year", "yearly"] as PlanCode[]).map((code) => {
                const plan = plansForm[code];
                return (
                  <div
                    key={code}
                    className="rounded-[var(--radius-lg)] border border-[var(--oat-border)] bg-[var(--warm-cream)] p-4 space-y-2.5"
                  >
                    <p className="text-sm font-bold text-[var(--clay-black)]">
                      {PLAN_LABELS[code]}
                    </p>
                    <div className="space-y-1">
                      <Label htmlFor={`plan-price-${code}`} className="text-xs">价格（元）</Label>
                      <Input
                        id={`plan-price-${code}`}
                        type="number"
                        min={0}
                        value={plan.priceYuan}
                        onChange={(e) =>
                          setPlansForm((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  [code]: {
                                    ...prev[code],
                                    priceYuan: Number(e.target.value) || 0,
                                  },
                                }
                              : prev,
                          )
                        }
                        className="bg-[var(--pure-white)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`plan-ai-${code}`} className="text-xs">每日 AI 次数上限</Label>
                      <Input
                        id={`plan-ai-${code}`}
                        type="number"
                        min={1}
                        value={plan.dailyAiLimit}
                        onChange={(e) =>
                          setPlansForm((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  [code]: {
                                    ...prev[code],
                                    dailyAiLimit: Math.max(1, Number(e.target.value) || 1),
                                  },
                                }
                              : prev,
                          )
                        }
                        className="bg-[var(--pure-white)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`plan-maxq-${code}`} className="text-xs">单次平台 AI 最高出题数</Label>
                      <Input
                        id={`plan-maxq-${code}`}
                        type="number"
                        min={20}
                        max={120}
                        step={5}
                        value={plan.maxQuestionsPerTask}
                        onChange={(e) =>
                          setPlansForm((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  [code]: {
                                    ...prev[code],
                                    maxQuestionsPerTask: Math.min(120, Math.max(20, Number(e.target.value) || 20)),
                                  },
                                }
                              : prev,
                          )
                        }
                        className="bg-[var(--pure-white)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor={`plan-tokens-${code}`} className="text-xs">赠送平台 AI 额度（Tokens）</Label>
                      <Input
                        id={`plan-tokens-${code}`}
                        type="number"
                        min={0}
                        step={50000}
                        value={plan.bonusTokens}
                        onChange={(e) =>
                          setPlansForm((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  [code]: {
                                    ...prev[code],
                                    bonusTokens: Math.max(0, Number(e.target.value) || 0),
                                  },
                                }
                              : prev,
                          )
                        }
                        className="bg-[var(--pure-white)]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[var(--oat-border)]">
              <div className="space-y-1">
                <Label htmlFor="author-wechat-id" className="text-xs font-semibold">
                  作者个人微信号（前台显示一键复制）
                </Label>
                <Input
                  id="author-wechat-id"
                  value={wechatId}
                  onChange={(e) => setWechatId(e.target.value)}
                  placeholder="填写你的微信号"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="author-shop-url" className="text-xs font-semibold">
                  自动发卡店铺链接（选填：微店/小红书/闲鱼）
                </Label>
                <Input
                  id="author-shop-url"
                  value={externalShopUrl}
                  onChange={(e) => setExternalShopUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="author-headline" className="text-xs font-semibold">
                  联系作者 / 广告标题
                </Label>
                <Input
                  id="author-headline"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="author-pay-note" className="text-xs font-semibold">
                  扫码收款备注指引
                </Label>
                <Input
                  id="author-pay-note"
                  value={wechatPayNote}
                  onChange={(e) => setWechatPayNote(e.target.value)}
                />
              </div>
              <div className="space-y-1 md:col-span-2">
                <Label htmlFor="author-desc" className="text-xs font-semibold">
                  定制开发介绍文案
                </Label>
                <Input
                  id="author-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                type="button"
                disabled={updateSettingsMutation.isPending}
                onClick={() => {
                  updateSettingsMutation.mutate({
                    freeDailyPracticeLimit: Math.max(0, Number.parseInt(freeDailyPracticeLimit, 10) || 0),
                    freeDailyAiLimit: Math.max(0, Number.parseInt(freeDailyAiLimit, 10) || 0),
                    plans: plansForm,
                    authorContact: {
                      wechatId,
                      headline: headline.trim() || "联系作者 · 定制开发与会员服务",
                      description,
                      wechatPayNote,
                      externalShopUrl,
                    },
                  });
                }}
                className="bg-[var(--matcha-600)] text-[var(--pure-white)] hover:bg-[var(--matcha-700)]"
              >
                {updateSettingsMutation.isPending ? "保存中..." : "保存全部设置"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Redemption Codes Table */}
      <Card className="bg-[var(--pure-white)] border-2 border-[var(--oat-border)] rounded-[var(--radius-xl)]">
        <CardContent className="p-6 space-y-4">
          <h2 className="text-lg font-headline font-bold text-[var(--clay-black)]">
            最近兑换码记录（最多显示 50 条）
          </h2>
          {!data?.recentCodes.length ? (
            <p className="text-sm text-[var(--warm-charcoal)]">暂无兑换码，可在上方批量生成。</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--oat-border)] text-[var(--warm-charcoal)]">
                  <tr>
                    <th className="py-2 pr-3">兑换码</th>
                    <th className="py-2 pr-3">套餐</th>
                    <th className="py-2 pr-3">状态</th>
                    <th className="py-2 pr-3">使用人</th>
                    <th className="py-2 pr-3">备注</th>
                    <th className="py-2">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--oat-light)]">
                  {data.recentCodes.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5 pr-3 font-mono font-semibold text-[var(--clay-black)]">
                        {row.code}
                      </td>
                      <td className="py-2.5 pr-3">
                        {PLAN_LABELS[row.planCode as PlanCode] ?? row.planCode}（{row.durationDays}天）
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            row.status === "unused"
                              ? "bg-[var(--matcha-100)] text-[var(--matcha-800)]"
                              : row.status === "redeemed"
                                ? "bg-[var(--slushie-500)]/20 text-[var(--slushie-800)]"
                                : "bg-[var(--oat-light)] text-[var(--warm-charcoal)]"
                          }`}
                        >
                          {row.status === "unused"
                            ? "未使用"
                            : row.status === "redeemed"
                              ? "已兑换"
                              : "已作废"}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--warm-charcoal)]">
                        {row.redeemedByEmail ?? "-"}
                      </td>
                      <td className="py-2.5 pr-3 text-[var(--warm-charcoal)]">
                        {row.note ?? "-"}
                      </td>
                      <td className="py-2.5 flex items-center gap-2">
                        {row.status === "unused" && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                void handleCopyText(row.code, "兑换码");
                              }}
                            >
                              复制
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={revokeCodeMutation.isPending}
                              onClick={() => revokeCodeMutation.mutate({ id: row.id })}
                            >
                              作废
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
