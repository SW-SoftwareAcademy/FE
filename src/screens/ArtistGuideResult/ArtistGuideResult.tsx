import { router, useLocalSearchParams } from "expo-router";
import { ChevronDown, ChevronRight, ChevronUp, Copy } from "lucide-react-native";
import type { ReactNode } from "react";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Yeouiju from "@/assets/icons/artist/guide/yeouiju.svg";
import { GOODS_TYPE_LABEL } from "@/features/artist/constants";
import { useGuideRecord } from "@/features/guide/store/guideStore";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Chip from "@/shared/components/ui/Chip";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { formatWon } from "@/shared/lib/currency";
import { copyText } from "@/shared/lib/copyText";
import { useToastStore } from "@/shared/stores/toastStore";
import { colors } from "@/shared/theme/colors";

const SECTIONS = [
  "기획 분석",
  "해외 시장",
  "콘셉트 개선",
  "한국 문화 모티브",
  "수량 · 가격",
  "해외 판매 문구",
];

function Section({
  index,
  open,
  onToggle,
  children,
}: {
  index: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const Icon = open ? ChevronDown : ChevronUp;
  return (
    <View className="pb-5 pt-3">
      <Pressable
        onPress={onToggle}
        className="flex-row items-center justify-between"
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={SECTIONS[index]}
      >
        <Text className="font-bold text-[16px]">
          {index + 1}. {SECTIONS[index]}
        </Text>
        <Icon size={18} color={colors.ink} />
      </Pressable>
      {open && <View className="mt-2.5 gap-2.5">{children}</View>}
    </View>
  );
}

function Source({ text }: { text: string }) {
  return (
    <View className="flex-row items-center gap-0.5">
      <Text className="text-[12px] text-sub">{text}</Text>
      <ChevronRight size={14} color={colors.sub} />
    </View>
  );
}

function MoneyRow({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <View className={`flex-row justify-between ${bold ? "pt-1.5" : ""}`}>
      <Text className={bold ? "font-bold text-[14px]" : "text-[13px] text-sub"}>{label}</Text>
      <Text className={bold ? "font-bold text-[14px]" : "font-medium text-[13px]"}>{value}</Text>
    </View>
  );
}

export default function ArtistGuideResult() {
  const { planId } = useLocalSearchParams<{ planId: string }>();
  const record = useGuideRecord(planId);
  const showToast = useToastStore((state) => state.show);
  const [open, setOpen] = useState<boolean[]>(() => SECTIONS.map(() => true));
  const [lang, setLang] = useState<"ja" | "en">("ja");

  if (!record?.result) {
    return (
      <SafeAreaView edges={["top"]} className="flex-1 bg-paper">
        <BackHeader title="조각비책 결과" />
        <View className="flex-1 items-center justify-center">
          <Text className="text-[15px] text-sub">아직 분석 결과가 없어요</Text>
        </View>
      </SafeAreaView>
    );
  }

  const { input, result } = record;
  const goods = input.goodsType ? GOODS_TYPE_LABEL[input.goodsType] : "굿즈";
  const toggle = (index: number) =>
    setOpen((prev) => prev.map((value, i) => (i === index ? !value : value)));
  const cost = Number(input.cost);
  const price = Number(input.price);

  const onCopy = async () => {
    const outcome = await copyText(result.copy[lang]);
    if (outcome === "copied") showToast("판매 문구를 복사했어요");
    else if (outcome === "failed") showToast("복사하지 못했어요");
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="조각비책 결과" />
      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}>
        <View className="mt-3 flex-row items-center gap-4">
          <Yeouiju width={56} height={56} />
          <View className="flex-1">
            <Text className="text-[13px] text-sub">
              {result.analyzedAt} 분석 ·{" "}
              {input.countries.map((code) => COUNTRY_LABEL[code]).join(" · ")}
            </Text>
            <Text className="font-bold text-[22px]" numberOfLines={1}>
              {input.artworkTitle} {goods} 비책
            </Text>
          </View>
        </View>

        <View className="mt-5 rounded-[14px] bg-tint px-[18px] py-4">
          <Text className="font-bold text-[16px]">
            먼저 검토할 나라 · {COUNTRY_LABEL[result.recommendCountry]}
          </Text>
          <Text className="mt-1 text-[14px] leading-[21px] text-sub">{result.recommendReason}</Text>
        </View>

        <View className="mt-6">
          <Section index={0} open={open[0]} onToggle={() => toggle(0)}>
            <Text className="text-[14px] leading-[21px]">{result.analysis}</Text>
          </Section>

          <Section index={1} open={open[1]} onToggle={() => toggle(1)}>
            <Text className="font-medium text-[13px]">한국 문화콘텐츠 관심도 (예시 수치)</Text>
            {result.interest.map((item, i) => (
              <View key={item.country} className="flex-row items-center gap-2.5">
                <Text className="w-10 text-[13px] text-sub">{COUNTRY_LABEL[item.country]}</Text>
                <View className="h-2 flex-1 overflow-hidden rounded bg-line">
                  <View
                    className="h-full rounded"
                    style={{
                      width: `${item.score}%`,
                      backgroundColor: i === 0 ? colors.navy : "#A29A83",
                    }}
                  />
                </View>
                <Text className="w-7 text-right font-medium text-[13px]">{item.score}</Text>
              </View>
            ))}
            <Source text={result.interestSource} />
          </Section>

          <Section index={2} open={open[2]} onToggle={() => toggle(2)}>
            <Text className="text-[14px] leading-[21px]">{result.concept}</Text>
          </Section>

          <Section index={3} open={open[3]} onToggle={() => toggle(3)}>
            <Text className="text-[14px] leading-[21px]">{result.motif}</Text>
            <Source text={result.motifSource} />
          </Section>

          <Section index={4} open={open[4]} onToggle={() => toggle(4)}>
            {result.breakEven ? (
              <>
                <View className="gap-1.5 py-2">
                  <MoneyRow label="판매 가격" value={formatWon(price)} />
                  <MoneyRow label="제작 원가" value={formatWon(cost)} />
                  <MoneyRow label="판 제작비 (한 번)" value={formatWon(result.plateCost)} />
                  <MoneyRow label="손익분기" value={`${result.breakEven}개`} bold />
                </View>
                <Text className="text-[13px] leading-[20px] text-sub">
                  {result.quantityNote ? `${result.quantityNote}\n` : ""}
                  판매량을 예측하지 않고 입력한 값으로만 계산해요
                </Text>
              </>
            ) : (
              <Text className="text-[14px] leading-[21px] text-sub">
                제작 원가와 판매 가격을 넣으면 손익분기 수량을 계산해 드려요
              </Text>
            )}
          </Section>

          <Section index={5} open={open[5]} onToggle={() => toggle(5)}>
            <View className="flex-row gap-2">
              <Chip label="日本語" selected={lang === "ja"} onPress={() => setLang("ja")} />
              <Chip label="English" selected={lang === "en"} onPress={() => setLang("en")} />
            </View>
            <Text className="pt-2 text-[14px] leading-[21px]">{result.copy[lang]}</Text>
            <Pressable
              onPress={onCopy}
              className="flex-row items-center gap-1 self-start"
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="판매 문구 복사"
            >
              <Copy size={14} color={colors.navy} />
              <Text className="font-medium text-[13px] text-navy">복사</Text>
            </Pressable>
          </Section>
        </View>

        <Text className="mt-2 font-bold text-[16px]">비슷한 굿즈의 지난 결과</Text>
        <View className="mt-1.5">
          {result.similar.map((item) => (
            <View key={item.title} className="flex-row items-center justify-between py-2.5">
              <View>
                <Text className="font-medium text-[14px]">{item.title}</Text>
                <Text className="mt-0.5 text-[13px] text-sub">{formatWon(item.price)}</Text>
              </View>
              <Text className={`font-medium text-[13px] ${item.failed ? "text-terra" : ""}`}>
                {item.result}
              </Text>
            </View>
          ))}
        </View>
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
            router.push({ pathname: "/artist/plan/new", params: { planId: record.id } })
          }
        />
        <Button
          label="이 기획으로 등록하기"
          className="flex-1"
          onPress={() =>
            router.push({ pathname: "/artist/ship/new", params: { planId: record.id } })
          }
        />
      </View>
    </SafeAreaView>
  );
}
