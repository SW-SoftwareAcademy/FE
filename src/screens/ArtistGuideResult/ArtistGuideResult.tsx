import { router, useLocalSearchParams } from "expo-router";
import {
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  ExternalLink,
  TriangleAlert,
} from "lucide-react-native";
import type { ReactNode } from "react";
import { useState } from "react";
import { ActivityIndicator, Linking, Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Yeouiju from "@/assets/icons/artist/guide/yeouiju.svg";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { useGuideAnalysis } from "@/features/guide/hooks/useGuideApi";
import {
  barRatio,
  countryName,
  evidenceLine,
  findEvidence,
  inferredTargetNote,
  INTRO_TAB_LABEL,
  introTabs,
  LEVEL_LABEL,
  LEVEL_TONE,
  pricingView,
  similarResult,
} from "@/features/guide/lib/guideResultView";
import type { GuideAnalysis, GuideAnalysisResult, GuideLevel } from "@/features/guide/types";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import CenterButton from "@/shared/components/ui/CenterButton";
import Chip from "@/shared/components/ui/Chip";
import QueryErrorView from "@/shared/components/ui/QueryErrorView";
import Text from "@/shared/components/ui/Text";
import { formatWon } from "@/shared/lib/currency";
import { copyText } from "@/shared/lib/copyText";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";
import { useT } from "@/shared/i18n";

const openLink = (url?: string) => {
  if (url) void Linking.openURL(url);
};

function Section({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const t = useT();
  const Icon = open ? ChevronDown : ChevronUp;
  return (
    <View className="pb-5 pt-3">
      <Pressable
        onPress={onToggle}
        className="flex-row items-center justify-between"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={t(title)}
      >
        <Text className="font-bold text-[16px]">{title}</Text>
        <Icon size={18} color={colors.ink} />
      </Pressable>
      {open && <View className="mt-2.5 gap-2.5">{children}</View>}
    </View>
  );
}

function LevelBadge({ level }: { level: GuideLevel }) {
  const tone = LEVEL_TONE[level];
  return (
    <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: tone.bg }}>
      <Text className="font-bold text-[11px]" style={{ color: tone.text }}>
        {LEVEL_LABEL[level]}
      </Text>
    </View>
  );
}

// 문장 · 막대에 쓴 숫자의 근거를 펼쳐 본다 (값 · 비교값 · 쪽수 · 출처 링크)
function EvidenceToggle({
  result,
  ids,
}: {
  result: GuideAnalysisResult;
  ids: (string | undefined)[];
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const items = findEvidence(result, ids);
  if (items.length === 0) return null;
  const Icon = open ? ChevronDown : ChevronUp;

  return (
    <View>
      <Pressable
        onPress={() => setOpen((prev) => !prev)}
        className="flex-row items-center gap-0.5 self-start"
        hitSlop={6}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <Text className="text-[12px] text-sub">{t("근거 {{n}}개", { n: items.length })}</Text>
        <Icon size={14} color={colors.sub} />
      </Pressable>
      {open && (
        <View className="mt-1.5 gap-1.5 rounded-lg bg-[#F5F3EE] px-3 py-2.5">
          {items.map((item) => {
            const source = result.sources.find((entry) => entry.id === item.sourceId);
            return (
              <Pressable
                key={item.id}
                onPress={() => openLink(source?.url)}
                disabled={!source?.url}
                accessibilityRole={source?.url ? "link" : undefined}
              >
                <Text className="text-[12px] leading-[18px] text-sub">
                  {evidenceLine(item, result.sources)}
                  {source?.url ? " ↗" : ""}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

function MarketBars({ result }: { result: GuideAnalysisResult }) {
  const t = useT();
  const max = Math.max(
    0,
    ...result.markets.flatMap((market) => [market.targetValue ?? 0, market.countryValue ?? 0]),
  );
  return (
    <>
      {result.markets.map((market, index) => {
        const target = barRatio(market.targetValue, market.unit, max);
        const whole = barRatio(market.countryValue, market.unit, max);
        return (
          <View key={`${market.countryCode}-${market.metricLabel}-${index}`} className="gap-1.5">
            <View className="flex-row items-center gap-1.5">
              <Text className="font-medium text-[13px]">
                {countryName(market.countryCode)} · {market.segmentLabel} {market.metricLabel}
              </Text>
              {market.level && <LevelBadge level={market.level} />}
            </View>
            {market.targetValue === null ? (
              <Text className="text-[12px] text-sub">이 집단의 자료가 없어요</Text>
            ) : (
              <View className="flex-row items-center gap-2.5">
                <View className="h-2 flex-1 overflow-hidden rounded bg-line">
                  <View
                    className="h-full rounded"
                    style={{ width: `${target * 100}%`, backgroundColor: colors.navy }}
                  />
                  {market.countryValue !== null && (
                    <View
                      className="absolute bottom-0 top-0 w-0.5"
                      style={{ left: `${whole * 100}%`, backgroundColor: colors.ink }}
                    />
                  )}
                </View>
                <Text className="w-14 text-right font-medium text-[13px]">
                  {market.targetValue}
                  {market.unit}
                </Text>
              </View>
            )}
            {market.countryValue !== null && (
              <Text className="text-[12px] text-sub">
                {t("┃ {{country}} 전체 {{value}}", {
                  country: countryName(market.countryCode),
                  value: market.countryValue,
                })}
                {market.unit}
              </Text>
            )}
            <EvidenceToggle result={result} ids={[market.evidenceId]} />
          </View>
        );
      })}
    </>
  );
}

function ResultBody({
  analysis,
  result,
}: {
  analysis: GuideAnalysis;
  result: GuideAnalysisResult;
}) {
  const t = useT();
  const showToast = useToastStore((state) => state.show);
  const tabs = introTabs(result);
  const [lang, setLang] = useState(tabs[0]);
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const [reportsOpen, setReportsOpen] = useState(false);
  const { draft } = analysis;
  const goods = draft.goodsType ? GOODS_TYPE_LABEL[draft.goodsType] : "굿즈";
  const targetNote = inferredTargetNote(result);
  const pricing = result.pricing ? pricingView(result.pricing) : undefined;
  const motif = result.culturalMotif;

  // 보여 줄 칸만 번호를 매긴다 (문양 · 판매 문구가 없으면 빠진다)
  const sections = [
    "기획 분석",
    "해외 시장",
    "콘셉트 개선",
    ...(motif ? ["한국 문화 모티브"] : []),
    "수량 · 가격",
    ...(tabs.length > 0 ? ["해외 판매 문구"] : []),
  ];
  const title = (name: string) => `${sections.indexOf(name) + 1}. ${t(name)}`;
  const sectionProps = (name: string) => ({
    title: title(name),
    open: !closed[name],
    onToggle: () => setClosed((prev) => ({ ...prev, [name]: !prev[name] })),
  });

  const onCopy = async () => {
    const value = lang ? result.introTexts[lang] : undefined;
    if (!value) return;
    const outcome = await copyText(value);
    if (outcome === "copied") showToast("판매 문구를 복사했어요");
    else if (outcome === "failed") showToast("복사하지 못했어요");
  };

  return (
    <>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <View className="mt-3 flex-row items-center gap-4">
          <Yeouiju width={56} height={56} />
          <View className="flex-1">
            <Text className="text-[13px] text-sub">
              {[
                analysis.analyzedAt ? t("{{date}} 분석", { date: analysis.analyzedAt }) : "",
                draft.countries.map((code) => countryName(code)).join(" · "),
              ]
                .filter(Boolean)
                .join(" · ")}
              {result.isDemo ? t(" · 예시 결과") : ""}
            </Text>
            <Text className="font-bold text-[22px]" numberOfLines={1}>
              {t("{{title}} {{goods}} 비책", { title: draft.artworkTitle, goods: t(goods) })}
            </Text>
          </View>
        </View>

        {result.rightsNotice && (
          <View className="mt-5 flex-row gap-2 rounded-[14px] bg-[#FBEAE6] px-4 py-3">
            <TriangleAlert size={16} color={colors.terra} style={{ marginTop: 2 }} />
            <Text className="flex-1 text-[13px] leading-[20px]">{result.rightsNotice}</Text>
          </View>
        )}

        {result.highlights.length > 0 && (
          <View className="mt-4 gap-3 rounded-[14px] bg-tint px-[18px] py-4">
            <Text className="font-bold text-[16px]">
              {t("이 기획의 핵심 {{n}}가지", { n: result.highlights.length })}
            </Text>
            {result.highlights.map((item, index) => (
              <View key={`${item.text}-${index}`} className="gap-1">
                <View className="flex-row items-center gap-1.5">
                  <LevelBadge level={item.level} />
                  {item.countryCode && (
                    <Text className="text-[12px] text-sub">{countryName(item.countryCode)}</Text>
                  )}
                </View>
                <Text className="text-[14px] leading-[21px]">{item.text}</Text>
                <EvidenceToggle result={result} ids={item.evidenceIds} />
              </View>
            ))}
          </View>
        )}
        {targetNote && <Text className="mt-2 text-[12px] text-sub">{targetNote}</Text>}

        <View className="mt-6">
          <Section {...sectionProps("기획 분석")}>
            <Text className="text-[14px] leading-[21px]">{result.planning}</Text>
          </Section>

          <Section {...sectionProps("해외 시장")}>
            {result.markets.length > 0 ? (
              <MarketBars result={result} />
            ) : (
              <Text className="text-[14px] text-sub">이 기획에 맞는 시장 자료가 없어요</Text>
            )}
          </Section>

          <Section {...sectionProps("콘셉트 개선")}>
            {result.conceptAdvices.map((advice, index) => (
              <View key={`${advice.countryCode}-${index}`} className="gap-1">
                <Text className="font-bold text-[14px]">{countryName(advice.countryCode)}</Text>
                <Text className="text-[14px] leading-[21px]">{advice.text}</Text>
                <EvidenceToggle result={result} ids={advice.evidenceIds} />
              </View>
            ))}
          </Section>

          {motif && (
            <Section {...sectionProps("한국 문화 모티브")}>
              <Text className="font-bold text-[15px]">
                {motif.name}
                {motif.category ? (
                  <Text className="text-[12px] text-sub"> · {motif.category}</Text>
                ) : null}
              </Text>
              {motif.meaning && (
                <Text className="text-[13px] leading-[20px] text-sub">
                  {t("뜻 · {{meaning}}", { meaning: motif.meaning })}
                </Text>
              )}
              {motif.suggestion && (
                <Text className="text-[14px] leading-[21px]">{motif.suggestion}</Text>
              )}
              {motif.designs.map((design, index) => (
                <Pressable
                  key={design.url}
                  onPress={() => openLink(design.url)}
                  className="flex-row items-center gap-1 self-start"
                  accessibilityRole="link"
                >
                  <ExternalLink size={13} color={colors.navy} />
                  <Text className="font-medium text-[13px] text-navy">
                    문화포털에서 문양 보기{motif.designs.length > 1 ? ` ${index + 1}` : ""}
                    {design.artifact ? ` · ${design.artifact}` : ""}
                  </Text>
                </Pressable>
              ))}
            </Section>
          )}

          <Section {...sectionProps("수량 · 가격")}>
            {pricing ? (
              <>
                <View className="gap-1.5 py-2">
                  {pricing.rows.map((row) => (
                    <View
                      key={row.label}
                      className={`flex-row justify-between ${row.bold ? "pt-1.5" : ""}`}
                    >
                      <Text className={row.bold ? "font-bold text-[14px]" : "text-[13px] text-sub"}>
                        {row.label}
                      </Text>
                      <Text
                        className={row.bold ? "font-bold text-[14px]" : "font-medium text-[13px]"}
                      >
                        {row.value}
                      </Text>
                    </View>
                  ))}
                </View>
                <Text
                  className={`text-[13px] leading-[20px] ${pricing.warn ? "text-terra" : "text-sub"}`}
                >
                  {pricing.note}
                </Text>
                <Text className="text-[12px] text-sub">
                  판매량을 예측하지 않고 입력한 값으로만 계산해요
                </Text>
              </>
            ) : (
              <Text className="text-[14px] leading-[21px] text-sub">
                제작 원가 · 판매 가격 · 최소 수량을 넣으면 손익분기 수량을 계산해 드려요
              </Text>
            )}
          </Section>

          {lang && (
            <Section {...sectionProps("해외 판매 문구")}>
              <View className="flex-row gap-2">
                {tabs.map((tab) => (
                  <Chip
                    key={tab}
                    label={INTRO_TAB_LABEL[tab]}
                    selected={lang === tab}
                    onPress={() => setLang(tab)}
                  />
                ))}
              </View>
              <Text className="pt-2 text-[14px] leading-[21px]">{result.introTexts[lang]}</Text>
              <Pressable
                onPress={onCopy}
                className="flex-row items-center gap-1 self-start"
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={t("판매 문구 복사")}
              >
                <Copy size={14} color={colors.navy} />
                <Text className="font-medium text-[13px] text-navy">복사</Text>
              </Pressable>
            </Section>
          )}
        </View>

        {result.similarProjects.length > 0 && (
          <>
            <Text className="mt-2 font-bold text-[16px]">같은 굿즈 종류의 지난 결과</Text>
            <View className="mt-1.5">
              {result.similarProjects.map((item) => (
                <View
                  key={`${item.projectId ?? item.title}`}
                  className="flex-row items-center justify-between py-2.5"
                >
                  <View className="flex-1 pr-3">
                    <Text className="font-medium text-[14px]" numberOfLines={1}>
                      {item.title}
                      {item.artistName ? ` · ${item.artistName}` : ""}
                    </Text>
                    <Text className="mt-0.5 text-[13px] text-sub">{formatWon(item.unitPrice)}</Text>
                  </View>
                  <Text
                    className={`font-medium text-[13px] ${item.status === "FAILED" ? "text-terra" : ""}`}
                  >
                    {similarResult(item.status, item.currentQuantity, item.goalQuantity)}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        {result.reportReferences.length > 0 && (
          <View className="mt-4">
            <Pressable
              onPress={() => setReportsOpen((prev) => !prev)}
              className="flex-row items-center justify-between py-2"
              accessibilityRole="button"
              accessibilityState={{ expanded: reportsOpen }}
            >
              <Text className="font-bold text-[14px]">
                {t("분석에 참고한 보고서 {{n}}", { n: result.reportReferences.length })}
              </Text>
              {reportsOpen ? (
                <ChevronDown size={16} color={colors.ink} />
              ) : (
                <ChevronUp size={16} color={colors.ink} />
              )}
            </Pressable>
            {reportsOpen && (
              <View className="gap-2">
                <Text className="text-[12px] leading-[18px] text-sub">
                  분석할 때 참고한 보고서 문단이에요 · 문장마다 직접 인용한 근거는 아니에요
                </Text>
                {result.reportReferences.map((report, index) => (
                  <Pressable
                    key={`${report.title}-${index}`}
                    onPress={() => openLink(report.url)}
                    disabled={!report.url}
                    className="flex-row items-center gap-1"
                    accessibilityRole={report.url ? "link" : undefined}
                  >
                    <Text className="flex-1 text-[13px] leading-[19px]">
                      {report.countryCode === "GLOBAL"
                        ? "조사 전체 참고"
                        : countryName(report.countryCode)}
                      {report.countryCode ? " · " : ""}
                      {report.title}
                      {report.page ? ` · ${report.page}` : ""}
                      {report.pdfPage ? t(" (PDF {{n}}쪽)", { n: report.pdfPage }) : ""}
                    </Text>
                    {report.url && <ChevronRight size={14} color={colors.sub} />}
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        )}

        {result.sources.length > 0 && (
          <View className="mt-5 gap-1">
            <Text className="font-bold text-[13px]">출처</Text>
            {result.sources.map((source) => (
              <Pressable
                key={source.id}
                onPress={() => openLink(source.url)}
                disabled={!source.url}
                accessibilityRole={source.url ? "link" : undefined}
              >
                <Text className="text-[12px] leading-[18px] text-sub">
                  {[source.title, source.publisher, source.license].filter(Boolean).join(" · ")}
                  {source.url ? " ↗" : ""}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
        <Text className="mt-5 text-[12px] leading-[18px] text-sub">
          기획 참고용이에요 · 판매량을 예측하지 않아요 · 데이터가 부족한 나라는 결과가 적게 나올 수
          있어요
        </Text>
      </ScrollView>

      <View className="flex-row gap-2.5 px-5 pb-3 pt-2">
        <Button
          label="다시 분석"
          variant="outline"
          className="w-[120px]"
          onPress={() =>
            router.push({ pathname: "/artist/plan/new", params: { copyFrom: analysis.id } })
          }
        />
        <Button
          label="이 기획으로 등록하기"
          className="flex-1"
          onPress={() =>
            router.push({ pathname: "/artist/ship/new", params: { planId: analysis.id } })
          }
        />
      </View>
    </>
  );
}

export default function ArtistGuideResult() {
  const { planId } = useLocalSearchParams<{ planId: string }>();
  const { data: analysis, isPending, isError, error, refetch } = useGuideAnalysis(planId);

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="조각비책 결과" />
      {isPending ? (
        <ActivityIndicator className="pt-20" color={colors.sub} />
      ) : isError ? (
        <QueryErrorView error={error} onRetry={() => refetch()} />
      ) : analysis?.result ? (
        <ResultBody analysis={analysis} result={analysis.result} />
      ) : (
        <View className="flex-1 items-center justify-center gap-4">
          <Text className="text-[15px] text-sub">
            {analysis?.status === "analyzing" ? "아직 분석하고 있어요" : "아직 분석 결과가 없어요"}
          </Text>
          {analysis && analysis.status !== "draft" && (
            <CenterButton
              label={analysis.status === "analyzing" ? "진행 보기" : "입력 고치기"}
              onPress={() =>
                analysis.status === "analyzing"
                  ? router.replace({
                      pathname: "/artist/plan/[planId]/analyzing",
                      params: { planId: analysis.id },
                    })
                  : router.replace({
                      pathname: "/artist/plan/new",
                      params: { planId: analysis.id },
                    })
              }
            />
          )}
        </View>
      )}
    </SafeAreaView>
  );
}
