import { tr } from "@/shared/i18n";

export const formatUsdc = (value: number) => `${value.toFixed(2)} USDC`;

export const formatSignedUsdc = (value: number) =>
  `${value > 0 ? "+" : "-"}${Math.abs(value).toFixed(2)} USDC`;

export const formatUsd = (value: number) => `$${value.toFixed(2)}`;

export const formatTxDate = (iso: string) => {
  const date = new Date(iso);
  return tr("{{month}}월 {{day}}일", { month: date.getMonth() + 1, day: date.getDate() });
};
