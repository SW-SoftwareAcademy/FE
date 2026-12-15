// 뱃표 상세의 '안전결제' 영역: 체인 기준 상태 · 거래 링크 · 환불받기 / 구매확정 / 문제 신고
// 기존 뱃표 상세의 안내 상자 · 버튼 · 시트 모양을 그대로 쓴다 (새 디자인 없음)
import { router } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { Linking, Pressable, TextInput, View } from "react-native";
import type { EscrowStatus } from "@/features/web3/api/escrowApi";
import {
  useDemoOperate,
  useEscrowAction,
  useEscrowStatusQuery,
  useOpenDispute,
} from "@/features/web3/hooks/useEscrow";
import { describeEscrow } from "@/features/web3/lib/escrowText";
import { refreshParticipations, watchEscrowPaid } from "@/features/web3/lib/watchEscrowPaid";
import { isCanceled, web3ErrorMessage } from "@/features/web3/lib/web3ErrorMessage";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";
import FormField, { inputClassName } from "@/shared/components/ui/FormField";
import PhotoPicker from "@/shared/components/ui/PhotoPicker";
import Text, { NO_FONT_PADDING } from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useToastStore } from "@/shared/stores/toastStore";

const EXPLORER = "https://sepolia.basescan.org/tx/";
const NFT_EXPLORER = "https://sepolia.basescan.org/nft/";
const MAX_PHOTOS = 5;
const MAX_DESCRIPTION = 1000;

function DisputeSheet({
  visible,
  pending,
  onClose,
  onSubmit,
}: {
  visible: boolean;
  pending: boolean;
  onClose: () => void;
  onSubmit: (input: { description: string; photos: { uri: string }[] }) => void;
}) {
  const t = useT();
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const trimmed = description.trim();

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">문제 신고</Text>
      <Text className="mt-1.5 text-[13px] text-sub">
        사진과 설명은 비공개로 보관하고 블록체인에는 올리지 않아요
      </Text>
      <FormField label="어떤 문제인가요" className="mt-5">
        <TextInput
          value={description}
          onChangeText={setDescription}
          maxLength={MAX_DESCRIPTION}
          multiline
          placeholder={t("예) 상자가 비어 있었어요")}
          className={`${inputClassName()} h-28 py-3`}
          textAlignVertical="top"
          style={NO_FONT_PADDING}
        />
      </FormField>
      <FormField label={t("사진 (최대 {{n}}장)", { n: MAX_PHOTOS })} className="mt-4">
        <PhotoPicker max={MAX_PHOTOS} value={photos} onChange={setPhotos} />
      </FormField>
      <Button
        label={pending ? "신고를 보내고 있어요" : "신고하기"}
        className="mt-6"
        disabled={!trimmed || pending}
        onPress={() => onSubmit({ description: trimmed, photos: photos.map((uri) => ({ uri })) })}
      />
    </BottomSheet>
  );
}

export default function EscrowSection({
  participationId,
  shipDeadline,
}: {
  participationId: number;
  // 앱 서버 결제 조회의 발송 기한 (있으면 체인 서버 값보다 우선)
  shipDeadline?: string;
}) {
  const t = useT();
  const { data: status } = useEscrowStatusQuery(participationId);
  const action = useEscrowAction(participationId);
  const dispute = useOpenDispute(participationId);
  const demo = useDemoOperate(participationId);
  const [sheet, setSheet] = useState<"refund" | "receipt" | "dispute" | null>(null);
  const pendingKind = status?.pending?.kind;
  const chainState = status?.state;

  // 블록체인 확인 중(결제)이면 서버가 뱃표를 결제 완료로 바꿀 때까지 짧게 다시 읽는다
  useEffect(() => {
    if (pendingKind === "DEPOSIT") watchEscrowPaid(participationId);
  }, [pendingKind, participationId]);
  // 체인 상태가 바뀌면(처음 읽은 값 제외) 뱃표 상세 · 목록 · 결제 대기 배너도 새로 읽는다
  const seenState = useRef(chainState);
  useEffect(() => {
    if (!chainState || seenState.current === chainState) return;
    const first = seenState.current === undefined;
    seenState.current = chainState;
    if (!first) void refreshParticipations();
  }, [chainState]);

  if (!status || status.state === "NONE") return null;
  const text = describeEscrow(status, shipDeadline);
  if (!text) return null;

  const busy = action.isPending || dispute.isPending || demo.isPending || Boolean(status.pending);
  // 시연 서버에서만: 운영 쪽 단계를 받은 사람이 직접 눌러 본다
  const demoShip =
    status.demo?.selfServe &&
    status.state === "FUNDED" &&
    !status.nextActions.includes("CLAIM_REFUND");
  // 시연 서버에서만: 집화 뒤 도착 기록 → 5일 자동 구매확정 안내까지 볼 수 있게
  const demoDeliver = status.demo?.selfServe && status.state === "SHIPPED" && !status.autoConfirmAt;
  const demoResolve = status.demo?.selfServe && status.state === "DISPUTED";
  const demoOp = demoShip ? "ship" : demoDeliver ? "deliver" : "resolve";
  const pass = status.boardingPass;
  const divisor = status.demo?.amountDivisor ?? 1;
  const lastTx = status.transactions.at(-1);
  const can = (next: EscrowStatus["nextActions"][number]) =>
    !busy && status.nextActions.includes(next);

  const onError = (error: unknown) => {
    if (isCanceled(error)) return;
    useToastStore.getState().show(web3ErrorMessage(error));
  };

  const run = (kind: "refund" | "receipt") => {
    setSheet(null);
    action.mutate(kind, {
      onSuccess: () => useToastStore.getState().show("보냈어요 · 블록체인에서 확인되면 반영돼요"),
      onError,
    });
  };

  return (
    <View className="mt-4">
      <View className="rounded-xl border border-line bg-card px-4 py-3.5">
        <Text className="font-bold text-[16px]">{text[0]}</Text>
        <Text className="mt-1.5 text-[13px] leading-[20px]">{text[1]}</Text>
        <Text className="mt-1.5 text-[12px] text-sub">
          안전결제 · Base Sepolia 테스트 USDC · 실제 청구 없음
          {divisor > 1 ? ` · 시연은 가격의 1/${divisor}` : ""}
        </Text>
      </View>
      {pass && (
        <View className="mt-3 flex-row items-center justify-between rounded-xl border border-line bg-card px-4 py-3">
          <View className="flex-1 pr-3">
            <Text className="font-bold text-[14px]">탑승권 NFT</Text>
            <Text className="mt-1 text-[12px] text-sub" numberOfLines={1}>
              {t("내 지갑에 발행됐어요 · #{{id}}", { id: `${pass.tokenId.slice(0, 6)}…` })}
            </Text>
          </View>
          <View className="items-end gap-1.5">
            {/* 탑승권 그림 = 뱃표 공유의 세로 탑승권 */}
            <Pressable
              onPress={() =>
                router.push({
                  pathname: "/tickets/share/[ticketId]",
                  params: { ticketId: String(participationId) },
                })
              }
              hitSlop={6}
            >
              <Text className="text-[13px] text-navy underline">탑승권 보기</Text>
            </Pressable>
            <Pressable
              onPress={() =>
                Linking.openURL(`${NFT_EXPLORER}${pass.contractAddress}/${pass.tokenId}`)
              }
              hitSlop={6}
            >
              <Text className="text-[13px] text-sub underline">블록체인에서 보기</Text>
            </Pressable>
          </View>
        </View>
      )}
      {lastTx && (
        <Pressable
          onPress={() => Linking.openURL(`${EXPLORER}${lastTx.txHash}`)}
          className="mt-3 self-start"
          hitSlop={6}
        >
          <Text className="text-[13px] text-sub underline">블록체인 거래 보기</Text>
        </Pressable>
      )}
      {(can("CLAIM_REFUND") || can("CONFIRM_RECEIPT") || can("DISPUTE")) && (
        <View className="mt-3 flex-row gap-2">
          {can("DISPUTE") && (
            <Button
              label="문제 신고"
              variant="outline"
              className="flex-1"
              onPress={() => setSheet("dispute")}
            />
          )}
          {can("CONFIRM_RECEIPT") && (
            <Button label="구매확정" className="flex-1" onPress={() => setSheet("receipt")} />
          )}
          {can("CLAIM_REFUND") && (
            <Button label="환불받기" className="flex-1" onPress={() => setSheet("refund")} />
          )}
        </View>
      )}
      {(demoShip || demoDeliver || demoResolve) && (
        <View className="mt-3">
          <Button
            label={
              demo.isPending
                ? "블록체인에 기록하고 있어요"
                : demoShip
                  ? "시연: 작가가 발송했어요"
                  : demoDeliver
                    ? "시연: 배송이 도착했어요"
                    : "시연: 운영자가 환불로 결정"
            }
            variant="outline"
            disabled={busy}
            onPress={() =>
              demo.mutate(demoOp, {
                onSuccess: () =>
                  useToastStore.getState().show("기록했어요 · 블록체인에서 확인되면 반영돼요"),
                onError,
              })
            }
          />
          <Text className="mt-1.5 text-[12px] text-sub">
            시연용 버튼이에요 · 실제 서비스에서는 작가와 운영팀이 처리해요
          </Text>
        </View>
      )}
      <ConfirmDialog
        visible={sheet === "refund"}
        title="환불받을까요?"
        description={"작가가 발송 기한까지 보내지 않았어요\n보관된 USDC가 내 지갑으로 돌아와요"}
        confirmLabel="환불받기"
        onCancel={() => setSheet(null)}
        onConfirm={() => run("refund")}
      />
      <ConfirmDialog
        visible={sheet === "receipt"}
        title="구매확정할까요?"
        description={"확정하면 보관된 USDC가 작가에게 정산되고\n되돌릴 수 없어요"}
        confirmLabel="구매확정"
        onCancel={() => setSheet(null)}
        onConfirm={() => run("receipt")}
      />
      <DisputeSheet
        visible={sheet === "dispute"}
        pending={dispute.isPending}
        onClose={() => setSheet(null)}
        onSubmit={(input) =>
          dispute.mutate(input, {
            onSuccess: () => {
              setSheet(null);
              useToastStore.getState().show("신고를 보냈어요 · 확인될 때까지 정산이 멈춰요");
            },
            onError,
          })
        }
      />
    </View>
  );
}
