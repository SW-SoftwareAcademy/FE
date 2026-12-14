import { router } from "expo-router";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import { Bell, MapPin, Search } from "lucide-react-native";
import { Pressable, View } from "react-native";
import LogoIcon from "@/assets/icons/common/logo.svg";
import Text from "@/shared/components/ui/Text";
import { COUNTRY_LABEL } from "@/shared/constants/country";
import { colors } from "@/shared/theme/colors";
import useMyCountry from "@/shared/hooks/useMyCountry";
import { useT } from "@/shared/i18n";

interface MainHeaderProps {
  notificationCount?: number;
  showCountry?: boolean;
  onPressLogo?: () => void;
  onPressCountry?: () => void;
  onPressSearch?: () => void;
  onPressNotification?: () => void;
}

export default function MainHeader({
  notificationCount = 0,
  showCountry = true,
  onPressLogo,
  onPressCountry,
  onPressSearch,
  // 로그인 전이면 알림 화면 대신 로그인 안내 팝업
  onPressNotification = () => {
    if (requireLogin("로그인하고 알림을 확인해요")) router.push("/notifications");
  },
}: MainHeaderProps) {
  const t = useT();
  const myCountry = useMyCountry();
  return (
    <View className="h-14 flex-row items-center justify-between bg-paper px-5">
      <Pressable onPress={onPressLogo} accessibilityLabel="JOGAKBO">
        <LogoIcon width={118} height={24} />
      </Pressable>
      <View className="flex-row items-center gap-3.5">
        {showCountry && (
          <Pressable
            onPress={onPressCountry}
            className="flex-row items-center gap-0.5"
            accessibilityLabel={t("배송 나라 설정")}
          >
            <MapPin size={22} color={colors.ink} />
            <Text className="font-medium text-[15px]">{COUNTRY_LABEL[myCountry]}</Text>
          </Pressable>
        )}
        <Pressable onPress={onPressSearch} hitSlop={6} accessibilityLabel={t("검색")}>
          <Search size={24} color={colors.ink} strokeWidth={2} />
        </Pressable>
        <Pressable onPress={onPressNotification} hitSlop={6} accessibilityLabel={t("알림")}>
          <View className="h-7 w-7 items-center justify-center">
            <Bell size={24} color={colors.ink} strokeWidth={2} />
            {notificationCount > 0 && (
              <View className="absolute -top-[3px] left-3 h-4 min-w-4 items-center justify-center rounded-full bg-terra px-1">
                <Text className="font-bold text-[11px] leading-[14px] text-white">
                  {notificationCount}
                </Text>
              </View>
            )}
          </View>
        </Pressable>
      </View>
    </View>
  );
}
