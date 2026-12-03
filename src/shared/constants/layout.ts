import { initialWindowMetrics } from "react-native-safe-area-context";

export const SCREEN_PADDING = 20;
// 안드로이드 하단 버튼(3버튼 내비) · iOS 홈 표시줄 영역. 하단 탭이 이 영역과 겹치지 않게 그만큼 키운다 (웹은 0)
export const BOTTOM_SAFE_INSET = initialWindowMetrics?.insets.bottom ?? 0;
// 하단 탭 디자인 높이 110 + 기기 하단 안전 영역
export const TAB_BAR_HEIGHT = 110 + BOTTOM_SAFE_INSET;
export const TAB_BAR_OVERLAP = 30;
export const WEB_STATUS_BAR_HEIGHT = 45;
