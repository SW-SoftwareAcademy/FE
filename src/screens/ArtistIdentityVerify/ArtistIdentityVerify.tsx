import { IdentityVerification } from "@portone/react-native-sdk";
import { useLocalSearchParams } from "expo-router";
import { useRef } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  canOpenIdentityWindow,
  useCompleteIdentity,
} from "@/features/artistAccount/hooks/useIdentityVerification";
import BackHeader, { goBack } from "@/shared/components/layout/BackHeader";
import CenterButton from "@/shared/components/ui/CenterButton";
import Text from "@/shared/components/ui/Text";
import { useToastStore } from "@/shared/stores/toastStore";

// 포트원 본인인증 창 (테스트 채널). 창이 끝나면 서버에 완료 확인을 부르고 돌아간다
export default function ArtistIdentityVerify() {
  const {
    identityVerificationId = "",
    storeId = "",
    channelKey = "",
  } = useLocalSearchParams<{
    identityVerificationId: string;
    storeId: string;
    channelKey: string;
  }>();
  const complete = useCompleteIdentity();
  const done = useRef(false);
  const ready = canOpenIdentityWindow && identityVerificationId !== "" && storeId !== "";

  const finish = async () => {
    if (done.current) return;
    done.current = true;
    await complete.run(identityVerificationId);
    goBack();
  };

  return (
    <SafeAreaView edges={["top", "bottom"]} className="flex-1 bg-paper">
      <BackHeader title="본인인증" />
      {ready ? (
        <View className="flex-1">
          <IdentityVerification
            request={{
              storeId,
              identityVerificationId,
              channelKey: channelKey || undefined,
            }}
            onComplete={finish}
            onError={(error) => {
              if (done.current) return;
              done.current = true;
              useToastStore
                .getState()
                .show(error.message || "본인인증 창을 열지 못했어요. 잠시 뒤 다시 시도해 주세요");
              goBack();
            }}
          />
          {complete.isPending && (
            <View className="absolute inset-0 items-center justify-center bg-paper">
              <Text className="text-[14px] text-sub">본인인증 결과를 확인하고 있어요</Text>
            </View>
          )}
        </View>
      ) : (
        <View className="flex-1 items-center justify-center px-5">
          <Text className="text-center text-[14px] text-sub">
            {canOpenIdentityWindow
              ? "본인인증 정보를 찾을 수 없어요"
              : "본인인증은 앱에서 진행해 주세요"}
          </Text>
          <CenterButton label="돌아가기" className="mt-4" onPress={goBack} />
        </View>
      )}
    </SafeAreaView>
  );
}
