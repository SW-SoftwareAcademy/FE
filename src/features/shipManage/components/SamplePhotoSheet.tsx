import { useState } from "react";
import BottomSheet from "@/shared/components/ui/BottomSheet";
import Button from "@/shared/components/ui/Button";
import PhotoPicker from "@/shared/components/ui/PhotoPicker";
import Text from "@/shared/components/ui/Text";
import { useT } from "@/shared/i18n";

const SAMPLE_PHOTO_MAX = 5;

interface SamplePhotoSheetProps {
  visible: boolean;
  passengerCount: number;
  submitting?: boolean;
  onClose: () => void;
  onConfirm: (photos: string[]) => void;
}

export default function SamplePhotoSheet({
  visible,
  passengerCount,
  submitting = false,
  onClose,
  onConfirm,
}: SamplePhotoSheetProps) {
  const t = useT();
  const [photos, setPhotos] = useState<string[]>([]);

  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <Text className="font-bold text-[20px]">샘플 사진을 올려 주세요</Text>
      <Text className="mt-1 text-[13px] text-sub">
        {t("올리면 탑승자 {{n}}명에게 샘플 완료 소식이 가요", { n: passengerCount })}
      </Text>
      <Text className="mt-5 font-bold text-[15px]">샘플 사진</Text>
      <Text className="mt-0.5 text-[12px] text-sub">
        {t("최대 {{n}}장", { n: SAMPLE_PHOTO_MAX })}
      </Text>
      <PhotoPicker max={SAMPLE_PHOTO_MAX} value={photos} onChange={setPhotos} />
      <Button
        label={submitting ? "올리는 중…" : "샘플 완료 알리기"}
        className="mt-6"
        disabled={photos.length === 0 || submitting}
        onPress={() => onConfirm(photos)}
      />
    </BottomSheet>
  );
}
