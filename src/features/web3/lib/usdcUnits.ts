// USDC 는 소수 6자리. 금액 계산은 bigint 최소 단위로만 하고, 화면 표시용 숫자로 바꿀 때만 이 함수를 쓴다.
export const USDC_DECIMALS = 6;

const toBigInt = (units: string) => (/^-?\d+$/.test(units) ? BigInt(units) : 0n);

// "12500000" → "12.5"
export const formatUnits = (units: string, decimals = USDC_DECIMALS) => {
  const value = toBigInt(units);
  const negative = value < 0n;
  const abs = negative ? -value : value;
  const base = 10n ** BigInt(decimals);
  const whole = abs / base;
  const fraction = (abs % base).toString().padStart(decimals, "0").replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole}${fraction ? `.${fraction}` : ""}`;
};

// 기존 화면의 표시 함수(formatUsdc 등)가 number 를 받아서, 표시 직전에만 number 로 바꾼다
export const unitsToDisplayNumber = (units: string, decimals = USDC_DECIMALS) =>
  Number(formatUnits(units, decimals));

// "12.5" → 12500000n (사용자 입력 금액을 보낼 때)
export const parseUnits = (value: string, decimals = USDC_DECIMALS) => {
  const match = /^(\d+)(?:\.(\d+))?$/.exec(value.trim());
  if (!match) throw new Error("금액 형식이 올바르지 않아요");
  const fraction = (match[2] ?? "").slice(0, decimals).padEnd(decimals, "0");
  return BigInt(match[1]) * 10n ** BigInt(decimals) + BigInt(fraction || "0");
};
