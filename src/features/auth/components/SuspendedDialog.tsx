import { router } from "expo-router";
import { describeSuspension, type Suspension } from "@/features/auth/lib/suspension";
import ConfirmDialog from "@/shared/components/ui/ConfirmDialog";

// 정지 계정 안내 (QA #177): 기존 '이용할 수 없는 계정' 모달에 사유·기간·문의 방법을 담는다
// 문의는 로그인 없이 볼 수 있는 고객센터(자주 묻는 질문)로 보낸다
export default function SuspendedDialog({
  suspension,
  onClose,
}: {
  suspension?: Suspension;
  onClose: () => void;
}) {
  return (
    <ConfirmDialog
      visible={suspension !== undefined}
      title="이용이 정지된 계정이에요"
      description={suspension ? describeSuspension(suspension) : undefined}
      cancelLabel="닫기"
      confirmLabel="고객센터"
      onCancel={onClose}
      onConfirm={() => {
        onClose();
        router.push("/support");
      }}
    />
  );
}
