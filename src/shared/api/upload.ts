import { tr } from "@/shared/i18n";
import { Platform } from "react-native";
import { uploadFile } from "@/shared/api/generated/files/files";
import type { UploadFilePurpose } from "@/shared/api/generated/model";
import type { ImageAsset } from "@/shared/types/image";

// expo-image-picker · expo-document-picker 결과를 그대로 넘길 수 있는 모양
export interface UploadableAsset {
  uri: string;
  name?: string | null;
  fileName?: string | null;
  mimeType?: string | null;
  // 웹에서 고른 파일은 File 이 함께 온다
  file?: Blob | null;
}

// 큰 포트폴리오 파일(최대 50MB)도 올라가도록 기본 10초보다 넉넉히
const UPLOAD_TIMEOUT = 60 * 1000;

const MB = 1024 * 1024;

// 용도별 서버 제한 (Notion 명세 POST /api/v1/files) · 넘으면 FILE400_01(형식)·FILE413_01(크기)
// 개수 제한은 파일을 쓰는 API 가 따로 검사한다 (예: 작가 신청 포트폴리오 최대 3개)
export const UPLOAD_RULES: Record<
  "PROFILE_IMAGE" | "ARTIST_PORTFOLIO",
  { extensions: string[]; maxBytes: number; label: string }
> = {
  PROFILE_IMAGE: { extensions: ["jpg", "jpeg", "png"], maxBytes: 10 * MB, label: "JPG·PNG" },
  ARTIST_PORTFOLIO: {
    extensions: ["jpg", "jpeg", "png", "pdf"],
    maxBytes: 50 * MB,
    label: "JPG·PNG·PDF",
  },
};

// 올리기 전에 형식·크기를 확인한다 (문제 없으면 undefined)
export const uploadRuleError = (
  purpose: keyof typeof UPLOAD_RULES,
  name: string,
  size?: number,
) => {
  const rule = UPLOAD_RULES[purpose];
  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  if (!rule.extensions.includes(extension))
    return tr("{{label}}만 올릴 수 있어요", { label: rule.label });
  if ((size ?? 0) > rule.maxBytes)
    return tr("{{mb}}MB 이하만 올릴 수 있어요", { mb: rule.maxBytes / MB });
  return undefined;
};

const MIME_BY_EXTENSION: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  pdf: "application/pdf",
};

const nameOf = (asset: UploadableAsset) =>
  asset.name ?? asset.fileName ?? asset.uri.split("/").pop()?.split("?")[0] ?? "upload";

const mimeOf = (asset: UploadableAsset, name: string) => {
  if (asset.mimeType) return asset.mimeType;
  const extension = name.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXTENSION[extension] ?? "application/octet-stream";
};

// 네이티브는 { uri, name, type } 을 FormData 에 그대로 넣고, 웹은 실제 Blob 을 만든다
const toFormFile = async (asset: UploadableAsset): Promise<Blob> => {
  const name = nameOf(asset);
  const type = mimeOf(asset, name);

  if (Platform.OS !== "web") return { uri: asset.uri, name, type } as unknown as Blob;
  if (asset.file) return asset.file;

  const blob = await (await fetch(asset.uri)).blob();
  return new File([blob], name, { type: blob.type || type });
};

// 파일 1개를 올리고 서버 파일 정보(fileId·url)를 돌려준다
export const uploadAsset = async (
  asset: UploadableAsset,
  purpose: UploadFilePurpose,
  signal?: AbortSignal,
) =>
  uploadFile({ purpose }, { file: await toFormFile(asset) }, { timeout: UPLOAD_TIMEOUT }, signal);

// 여러 파일을 순서대로 올리고 fileId 목록을 돌려준다
export const uploadAssets = async (assets: UploadableAsset[], purpose: UploadFilePurpose) => {
  const fileIds: number[] = [];
  for (const asset of assets) {
    const { fileId } = await uploadAsset(asset, purpose);
    if (fileId !== undefined) fileIds.push(fileId);
  }

  return fileIds;
};

// 이미지 한 장 업로드 (작가 모드 화면용 이름)
export const uploadImage = (asset: UploadableAsset, purpose: UploadFilePurpose) =>
  uploadAsset(asset, purpose);

// 기기에서 고른 사진인지 (서버 주소면 다시 올리지 않는다)
export const isLocalUri = (uri: string) => !/^https?:/.test(uri);

// 화면의 사진 목록(문자열 uri)을 표시 순서대로 올린다 (번들 이미지 번호·서버 주소는 건너뜀)
export const uploadImages = (photos: ImageAsset[], purpose: UploadFilePurpose) =>
  uploadAssets(
    photos
      .filter((photo): photo is string => typeof photo === "string" && isLocalUri(photo))
      .map((uri) => ({ uri })),
    purpose,
  );
