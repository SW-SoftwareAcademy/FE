import type { ReactNode } from "react";
import { View } from "react-native";
import Text from "@/shared/components/ui/Text";

interface FormFieldProps {
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

export default function FormField({ label, error, className = "", children }: FormFieldProps) {
  return (
    <View className={`gap-2 ${className}`}>
      <Text className="font-medium text-[14px]">{label}</Text>
      {children}
      {error && <Text className="text-[12px] text-terra">{error}</Text>}
    </View>
  );
}

export const inputClassName = (error?: string) =>
  `h-12 rounded-xl border bg-card px-4 text-[15px] text-ink ${error ? "border-terra" : "border-line"}`;
