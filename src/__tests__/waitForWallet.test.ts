import { ApiError } from "@/shared/api/apiError";
import { waitForWallet } from "@/features/web3/lib/waitForWallet";

const wallet = { walletId: "w1", address: "0xabc", blockchain: "BASE-SEPOLIA", accountType: "EOA" };
const notFound = () => new ApiError({ status: 404, code: "WEB3_404", message: "" });
const noSleep = () => Promise.resolve();

describe("waitForWallet", () => {
  it("지갑이 생길 때까지 404 를 기다렸다가 돌려준다", async () => {
    const fetchWallet = jest
      .fn()
      .mockRejectedValueOnce(notFound())
      .mockRejectedValueOnce(notFound())
      .mockResolvedValue(wallet);
    await expect(waitForWallet(fetchWallet, [1, 1, 1], noSleep)).resolves.toBe(wallet);
    expect(fetchWallet).toHaveBeenCalledTimes(3);
  });

  it("404 가 아닌 오류는 바로 알린다", async () => {
    const fetchWallet = jest
      .fn()
      .mockRejectedValue(new ApiError({ status: 500, code: "E", message: "" }));
    await expect(waitForWallet(fetchWallet, [1, 1], noSleep)).rejects.toBeInstanceOf(ApiError);
    expect(fetchWallet).toHaveBeenCalledTimes(1);
  });

  it("끝까지 없으면 마지막 404 를 그대로 알린다", async () => {
    const fetchWallet = jest.fn().mockRejectedValue(notFound());
    await expect(waitForWallet(fetchWallet, [1, 1], noSleep)).rejects.toMatchObject({
      status: 404,
    });
    expect(fetchWallet).toHaveBeenCalledTimes(3);
  });
});
