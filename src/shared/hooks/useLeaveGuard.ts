import { usePreventRemove } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { goBack } from "@/shared/components/layout/BackHeader";

// 저장 안 된 변경이 있으면 화면 뒤로 버튼 · 기기 뒤로 가기 · 스와이프 모두 확인 모달을 먼저 띄운다.
// 저장 성공 뒤 이동은 leave(이동) 로 감싸 경고 없이 나간다
export default function useLeaveGuard(dirty: boolean) {
  const [open, setOpen] = useState(false);
  // 경고 없이 실행할 이동 (값이 있으면 막지 않는다)
  const [pass, setPass] = useState<(() => void) | null>(null);
  const blocked = useRef<(() => void) | null>(null);

  usePreventRemove(dirty && pass === null, ({ repeat }) => {
    blocked.current = repeat;
    setOpen(true);
  });

  // 막기를 푼 다음 렌더에서 이동한다
  useEffect(() => {
    pass?.();
  }, [pass]);

  const leave = (navigate: () => void) => setPass(() => navigate);

  return {
    leaveOpen: open,
    // 화면 뒤로 버튼: 막혀 있으면 이동 요청이 확인 모달로 이어진다
    onBack: () => (dirty ? setOpen(true) : goBack()),
    cancelLeave: () => {
      blocked.current = null;
      setOpen(false);
    },
    confirmLeave: () => {
      setOpen(false);
      leave(blocked.current ?? goBack);
      blocked.current = null;
    },
    leave,
  };
}
