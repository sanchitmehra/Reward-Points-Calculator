import { render, screen } from "@testing-library/react";
import App from "./App";

test("renders without crashing", () => {
  render(<App />);
  expect(screen.getByText('Total Customer Reward points and over 3 month period.')).toBeInTheDocument();
});