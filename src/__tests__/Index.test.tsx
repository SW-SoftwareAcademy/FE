import { render, screen } from "@testing-library/react-native";
import ComingSoon from "@/screens/ComingSoon/ComingSoon";

jest.mock("react-native-safe-area-context", () => {
  const { View } = jest.requireActual("react-native");

  return { SafeAreaView: View };
});

test("준비 중 화면을 그린다", async () => {
  await render(<ComingSoon title="나루터" />);

  expect(screen.getByText("나루터")).toBeTruthy();
});
