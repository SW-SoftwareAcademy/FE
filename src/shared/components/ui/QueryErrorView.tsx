import { View } from "react-native";
import Button from "@/shared/components/ui/Button";
import Text from "@/shared/components/ui/Text";
import { getApiErrorMessage } from "@/shared/api/apiError";

interface QueryErrorViewProps {
  error: unknown;
  onRetry: () => void;
  fallback?: string;
}

// 서버 조회 실패 시 문구와 다시 시도 버튼
export default function QueryErrorView({
  error,
  onRetry,
  fallback = "정보를 불러오지 못했어요",
}: QueryErrorViewProps) {
  return (
    <View className="items-center px-5 py-16">
      <Text className="text-center text-[14px] text-sub">
        {getApiErrorMessage(error, fallback)}
      </Text>
      <Button label="다시 시도" variant="outline" className="mt-4 w-[160px]" onPress={onRetry} />
    </View>
  );
}
