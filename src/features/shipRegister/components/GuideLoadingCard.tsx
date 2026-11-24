import { useEffect } from "react";
import { Modal, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import DoorLattice from "@/assets/icons/artist/ship/guide-loading-door.svg";
import Text from "@/shared/components/ui/Text";

const DOOR_WIDTH = 90;
const DOOR_HEIGHT = 114;
const SHADOW_WIDTH = 66;

export default function GuideLoadingCard({ visible }: { visible: boolean }) {
  const x = useSharedValue(-SHADOW_WIDTH);

  useEffect(() => {
    if (!visible) return;
    x.value = -SHADOW_WIDTH;
    x.value = withRepeat(
      withTiming(DOOR_WIDTH, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
      -1,
    );
  }, [visible, x]);

  const shadowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View className="w-[280px] items-center rounded-[20px] bg-paper px-6 pb-6 pt-6">
          <View
            style={{ width: DOOR_WIDTH, height: DOOR_HEIGHT }}
            className="overflow-hidden rounded-[2.4px] bg-[#F6F1E4]"
          >
            <Animated.View style={[styles.shadow, shadowStyle]} />
            <View style={StyleSheet.absoluteFill}>
              <DoorLattice width={DOOR_WIDTH} height={DOOR_HEIGHT} />
            </View>
          </View>
          <Text className="mt-[18px] font-medium text-[18px]">비책에서 불러오는 중이에요</Text>
          <Text className="mt-1.5 text-center text-[14px] leading-[21px] text-sub">
            {"사진 · 이름 · 단가 · 나라별 문구를\n채우고 있어요"}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  shadow: {
    position: "absolute",
    top: 45,
    left: 0,
    width: SHADOW_WIDTH,
    height: 27,
    borderRadius: 33,
    backgroundColor: "rgba(58, 53, 44, 0.16)",
  },
});
