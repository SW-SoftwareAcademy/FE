import { render, screen } from "@testing-library/react-native";
import Index from "@/app/index";

test("앱 첫 화면을 그린다", async () => {
  await render(<Index />);

  expect(screen.getByText("JOGAKBO")).toBeTruthy();
});
