import { router } from "expo-router";

// 로그아웃·세션 만료 뒤에는 로그인 화면 대신 홈(조각보 탭)으로 보내 비로그인으로 둘러보게 한다.
// 로그인이 필요한 동작은 각 화면의 로그인 안내 시트·화면이 맡는다
export const goGuestHome = () => {
  // 위에 쌓인 화면(작가 메뉴 등)을 걷어 내고 홈으로. 뒤로 가기로 로그인 전 화면에 돌아가지 않게
  if (router.canDismiss()) router.dismissAll();
  router.replace("/");
};
