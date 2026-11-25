import { useMutation } from "@tanstack/react-query";
import { GOODS_TO_SERVER } from "@/features/artistMode/lib/serverMap";
import type { ShipDraft } from "@/features/shipRegister/types";
import { createProject } from "@/shared/api/generated/project/project";
import type { ProjectRegistration } from "@/shared/api/generated/model/projectRegistration";
import { invalidateApi } from "@/shared/api/queryClient";
import { uploadImages } from "@/shared/api/upload";

const toRegistration = (draft: ShipDraft, imageFileIds: number[]): ProjectRegistration => {
  // 비어 있는 언어는 보내지 않는다
  const intro = Object.fromEntries(
    Object.entries(draft.intro)
      .map(([lang, text]) => [lang, text.trim()])
      .filter(([, text]) => text),
  );
  const maxPerPerson = Number(draft.maxPerPerson);

  return {
    title: draft.title.trim(),
    goodsType: GOODS_TO_SERVER[draft.goodsType ?? "etc"],
    imageFileIds,
    unitPrice: Number(draft.price),
    goalAmount: Number(draft.targetAmount),
    maxQuantityPerPerson: maxPerPerson > 0 ? maxPerPerson : undefined,
    fundingEndDate: draft.deadline ?? "",
    shipCountryCodes: draft.countries,
    goodsInfo: {
      size: draft.size.trim(),
      material: draft.material.trim(),
      composition: draft.composition.trim(),
    },
    kStory: draft.kStory.trim(),
    introTexts: Object.keys(intro).length > 0 ? intro : undefined,
    sourceSurveyId: draft.source?.kind === "survey" ? Number(draft.source.surveyId) : undefined,
  };
};

// 공동제작 등록 (사진 업로드 → 등록)
export default function useRegisterShip() {
  return useMutation({
    mutationKey: ["createProject"],
    mutationFn: async (draft: ShipDraft) => {
      const imageFileIds = await uploadImages(draft.photos, "PROJECT_IMAGE");
      return createProject(toRegistration(draft, imageFileIds));
    },
    onSuccess: () => invalidateApi("/api/v1/artists/me", "/api/v1/projects", "/api/v1/surveys"),
  });
}
