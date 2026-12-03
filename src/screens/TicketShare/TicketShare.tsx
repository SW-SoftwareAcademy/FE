import * as Clipboard from "expo-clipboard";
import * as MediaLibrary from "expo-media-library";
import { useLocalSearchParams } from "expo-router";
import { type ComponentRef, useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { captureRef } from "react-native-view-shot";
import TicketShareCard, { SHARE_CARD } from "@/features/ticket/components/TicketShareCard";
import useTicketQuery, { toServerId } from "@/features/ticket/hooks/useTicketQuery";
import { useEscrowStatusQuery } from "@/features/web3/hooks/useEscrow";
import BackHeader from "@/shared/components/layout/BackHeader";
import Button from "@/shared/components/ui/Button";
import Skeleton from "@/shared/components/ui/Skeleton";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useToastStore } from "@/shared/stores/toastStore";

const NFT_EXPLORER = "https://sepolia.basescan.org/nft/";
// 저장 이미지는 3배 해상도 (270x480 → 810x1440, SNS 세로 비율)
const SAVE_SCALE = 3;

// Figma 'C. 뱃표 공유' (401:15380): 세로 탑승권 미리보기 · 이미지 저장 · 링크 복사
export default function TicketShare() {
  const t = useT();
  const { ticketId = "" } = useLocalSearchParams<{ ticketId: string }>();
  const { data: ticket, isError } = useTicketQuery(ticketId);
  // 안전결제로 결제한 뱃표면 탑승권 NFT 링크를 함께 복사한다
  const { data: escrow } = useEscrowStatusQuery(toServerId(ticketId));
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  // RN 0.88 의 View ref 타입이 view-shot 타입과 달라 캡처 대상으로 맞춰 준다
  const target = cardRef as unknown as Parameters<typeof captureRef>[0];
  const [saving, setSaving] = useState(false);
  const toast = useToastStore.getState().show;

  const saveImage = async () => {
    if (!cardRef.current || saving) return;
    setSaving(true);
    try {
      if (Platform.OS === "web") {
        // 웹은 사진첩이 없어서 파일로 내려받는다
        const dataUri = await captureRef(target, { format: "png", result: "data-uri" });
        const link = document.createElement("a");
        link.href = dataUri;
        link.download = `jogakbo-ticket-${ticketId}.png`;
        link.click();
        toast("이미지를 저장했어요");
        return;
      }
      const permission = await MediaLibrary.requestPermissionsAsync(true, ["photo"]);
      if (!permission.granted) {
        toast("사진 저장 권한이 필요해요");
        return;
      }
      const uri = await captureRef(target, {
        format: "png",
        width: SHARE_CARD.width * SAVE_SCALE,
        height: SHARE_CARD.height * SAVE_SCALE,
      });
      await MediaLibrary.Asset.create(uri);
      toast("사진첩에 저장했어요");
    } catch {
      toast("이미지를 저장하지 못했어요");
    } finally {
      setSaving(false);
    }
  };

  const copyLink = async () => {
    if (!ticket) return;
    const pass = escrow?.boardingPass;
    const lines = [t("JOGAKBO 뱃표 · {{title}}", { title: ticket.item.title })];
    if (pass) lines.push(`${NFT_EXPLORER}${pass.contractAddress}/${pass.tokenId}`);
    await Clipboard.setStringAsync(lines.join("\n"));
    toast(pass ? "탑승권 링크를 복사했어요" : "뱃표 정보를 복사했어요");
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="뱃표 공유" />
      <View className="flex-1 items-center justify-center pb-10">
        {isError ? (
          <Text className="text-[14px] text-sub">뱃표를 불러오지 못했어요</Text>
        ) : ticket ? (
          // 그림자는 잘라내기(overflow) 밖에서 준다
          <View style={styles.shadow}>
            <TicketShareCard ref={cardRef} ticket={ticket} />
          </View>
        ) : (
          <Skeleton width={SHARE_CARD.width} height={SHARE_CARD.height} radius={18} />
        )}
      </View>
      <View className="flex-row gap-1.5 px-5 pb-4">
        <Button
          label={saving ? "저장하고 있어요" : "이미지 저장"}
          variant="outline"
          className="flex-1"
          disabled={!ticket || saving}
          onPress={saveImage}
        />
        <Button label="링크 복사" className="flex-1" disabled={!ticket} onPress={copyLink} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  shadow: {
    borderRadius: 18,
    backgroundColor: "transparent",
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 8 },
  },
});
