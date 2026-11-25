import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";

// ScrollView 안에서 바닥 근처에 닿았는지 (FlatList 가 아닌 곳의 무한 스크롤용)
export const isNearBottom = (
  { nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>,
  threshold = 400,
) =>
  nativeEvent.layoutMeasurement.height + nativeEvent.contentOffset.y >=
  nativeEvent.contentSize.height - threshold;
