import Notifications from "@/screens/Notifications/Notifications";

// 작가 모드 알림도 같은 내 알림 목록(GET /notifications)을 쓴다.
// 운영 안내처럼 작가 대상 알림은 targetType/id 로 작가용 관리 화면에 연결된다
export default function ArtistNotifications() {
  return <Notifications />;
}
