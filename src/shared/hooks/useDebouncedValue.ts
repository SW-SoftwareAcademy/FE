import { useEffect, useState } from "react";

// 값이 delay 동안 바뀌지 않을 때만 따라간다 (검색어 입력마다 요청하지 않게)
export default function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
