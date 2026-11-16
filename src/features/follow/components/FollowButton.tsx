import { Check } from "lucide-react-native";
import { Pressable } from "react-native";
import useFollow from "@/features/follow/hooks/useFollow";
import { showFollowToast } from "@/features/follow/lib/followToast";
import Text from "@/shared/components/ui/Text";
import { colors } from "@/shared/theme/colors";

type FollowButtonVariant = "pill" | "check" | "block";

interface FollowButtonProps {
  artistId: string;
  artistName: string;
  variant?: FollowButtonVariant;
}

export default function FollowButton({
  artistId,
  artistName,
  variant = "pill",
}: FollowButtonProps) {
  const { isFollowing, toggle: toggleFollow } = useFollow(artistId);
  const toggle = () => {
    if (!isFollowing) showFollowToast(artistName);
    toggleFollow();
  };
  const label = isFollowing ? "팔로잉" : "팔로우";

  if (variant === "check" && isFollowing) {
    return (
      <Pressable
        onPress={toggle}
        className="h-8 flex-row items-center gap-1 rounded-full border border-line bg-card px-3.5"
        accessibilityLabel="팔로잉 취소"
      >
        <Check size={14} color={colors.ink} />
        <Text className="font-bold text-[13px]">{label}</Text>
      </Pressable>
    );
  }

  const sizeClass = variant === "block" ? "h-8 w-full" : "h-8 w-16";

  return (
    <Pressable
      onPress={toggle}
      className={`${sizeClass} items-center justify-center rounded-full ${
        isFollowing ? "border border-navy bg-card" : "bg-navy"
      }`}
      accessibilityLabel={isFollowing ? "팔로잉 취소" : "팔로우"}
    >
      <Text
        className={`font-bold ${variant === "check" ? "text-[13px]" : "text-[12px]"} ${
          isFollowing ? "text-navy" : "text-white"
        }`}
      >
        {label}
      </Text>
    </Pressable>
  );
}
