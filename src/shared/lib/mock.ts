export const MOCK_DELAY = 600;

export const delay = (ms: number = MOCK_DELAY) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));
