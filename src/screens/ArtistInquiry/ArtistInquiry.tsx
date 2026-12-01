// 작가 1:1 문의 (팬): 고객센터 1:1 문의처럼 카카오톡 모양 대화. 실시간 채팅은 아니다
import { useLocalSearchParams } from "expo-router";
import { Check, Lock, UserRound } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { requireLogin } from "@/features/auth/store/loginGateStore";
import useArtistInquiryChat, {
  useSendArtistInquiry,
} from "@/features/coproduction/hooks/useArtistInquiryChat";
import useCoproductionQuery, {
  toProjectId,
} from "@/features/coproduction/hooks/useCoproductionQuery";
import InquiryChatScreen, {
  AnswerBubble,
  InquiryComposer,
} from "@/features/support/components/InquiryChat";
import { getApiErrorMessage } from "@/shared/api/apiError";
import Avatar from "@/shared/components/ui/Avatar";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";
import { useSessionStore } from "@/shared/stores/sessionStore";
import { useToastStore } from "@/shared/stores/toastStore";
import type { ImageAsset } from "@/shared/types/image";
import { colors } from "@/shared/theme/colors";

function ArtistAvatar({ source }: { source?: ImageAsset }) {
  if (source) return <Avatar source={source} size={36} />;
  return (
    <View className="h-9 w-9 items-center justify-center rounded-full bg-navy">
      <UserRound size={18} color="#FFFFFF" />
    </View>
  );
}

function SecretToggle({ value, onChange }: { value: boolean; onChange: (value: boolean) => void }) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      className="flex-row items-center gap-1.5 self-start px-1 py-1"
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      hitSlop={6}
    >
      <View
        className={`h-[18px] w-[18px] items-center justify-center rounded-[4px] ${
          value ? "bg-navy" : "border border-sub"
        }`}
      >
        {value && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
      </View>
      <Lock size={13} color={value ? colors.navy : colors.sub} />
      <Text className={`text-[13px] ${value ? "font-medium text-navy" : "text-sub"}`}>
        비밀글로 문의하기
      </Text>
    </Pressable>
  );
}

function Composer({ projectId }: { projectId: number }) {
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const { send, sending } = useSendArtistInquiry(projectId);
  const [secret, setSecret] = useState(false);
  const [text, setText] = useState("");
  const ready = Boolean(text.trim()) && projectId > 0 && !sending;

  const submit = async () => {
    if (!isLoggedIn) {
      requireLogin("로그인하고 문의해요");
      return;
    }
    if (!ready) return;
    try {
      await send(text, secret);
      setText("");
      setSecret(false);
    } catch (error) {
      useToastStore.getState().show(getApiErrorMessage(error, "문의를 보내지 못했어요"));
    }
  };

  return (
    <InquiryComposer
      top={<SecretToggle value={secret} onChange={setSecret} />}
      text={text}
      onChangeText={setText}
      placeholder="문의 내용을 입력해 주세요"
      ready={ready}
      sending={sending}
      onSubmit={submit}
    />
  );
}

export default function ArtistInquiry() {
  const t = useT();
  const { coproductionId = "" } = useLocalSearchParams<{ coproductionId: string }>();
  const projectId = toProjectId(coproductionId);
  const isLoggedIn = useSessionStore((state) => state.isLoggedIn);
  const { data: project } = useCoproductionQuery(coproductionId);
  const artistName = project?.artistName ?? "";
  const { entries, loading, error, refetch } = useArtistInquiryChat(
    projectId,
    artistName,
    isLoggedIn && projectId > 0,
  );

  // 주소로 바로 들어온 비로그인 사용자에게도 로그인을 먼저 권한다
  useEffect(() => {
    if (!isLoggedIn) requireLogin("로그인하고 문의해요");
  }, [isLoggedIn]);

  const avatar = <ArtistAvatar source={project?.artistAvatar} />;
  const artistLabel = artistName ? t("{{name}} 작가", { name: artistName }) : t("작가");

  return (
    <InquiryChatScreen
      title={artistName ? t("{{name}} 작가에게 문의", { name: artistName }) : "작가에게 문의"}
      greeting={
        <AnswerBubble
          name={artistLabel}
          avatar={avatar}
          text={
            "궁금한 점을 남겨 주세요. 문의와 답변은 공동제작 문의 탭에도 보여요.\n비밀글로 보내면 작가와 나만 볼 수 있어요. 작가 답변은 보통 1~2일 걸려요."
          }
        />
      }
      entries={entries}
      loading={loading}
      error={error}
      refetch={refetch}
      answerAvatar={avatar}
      composer={<Composer projectId={projectId} />}
    />
  );
}
