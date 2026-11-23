import { Plus } from "lucide-react-native";
import { Pressable, View } from "react-native";
import { GOOGLE_ACCOUNTS } from "@/features/auth/api/authMock";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

interface GoogleAccountSheetProps {
  visible: boolean;
  onClose: () => void;
  onSelect: (email?: string) => void;
}

export default function GoogleAccountSheet({
  visible,
  onClose,
  onSelect,
}: GoogleAccountSheetProps) {
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[18px]">계정 선택</Text>
      <Text className="mt-1 text-[12px] text-sub">JOGAKBO로 계속할 Google 계정을 골라 주세요</Text>
      <View className="mt-4">
        {GOOGLE_ACCOUNTS.map((account) => (
          <Pressable
            key={account.email}
            onPress={() => onSelect(account.email)}
            className="flex-row items-center gap-4 border-b-4 border-[#E5E5E5] py-3"
          >
            <View
              className="h-10 w-10 items-center justify-center rounded-full"
              style={{ backgroundColor: account.color }}
            >
              <Text className="font-bold text-[15px] text-white">{account.name.slice(0, 1)}</Text>
            </View>
            <View>
              <Text className="font-medium text-[15px]">{account.name}</Text>
              <Text className="text-[12px] text-sub">{account.email}</Text>
            </View>
          </Pressable>
        ))}
        <Pressable onPress={() => onSelect(undefined)} className="flex-row items-center gap-4 py-3">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-[#F3F3F3]">
            <Plus size={20} color={colors.sub} />
          </View>
          <Text className="font-medium text-[15px]">다른 계정 사용</Text>
        </Pressable>
      </View>
      <Pressable onPress={onClose} className="items-center py-4">
        <Text className="text-[14px] text-sub">취소</Text>
      </Pressable>
    </BottomSheet>
  );
}
