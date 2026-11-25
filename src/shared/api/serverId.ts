// 화면에서 쓰는 문자열 id → 서버 숫자 id (목 데이터 id 처럼 숫자가 아니면 undefined)
export const toServerId = (id?: string | null) => (id && /^\d+$/.test(id) ? Number(id) : undefined);
