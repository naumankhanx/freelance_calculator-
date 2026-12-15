import { fireEvent, render, screen } from "@testing-library/react";
import App from "./App";

const originalFetch = global.fetch;

beforeEach(() => {
  global.fetch = jest.fn(url => Promise.resolve({
    json: () => Promise.resolve(
      url.endsWith("/features")
        ? {
          project_types: {
            website: { label: "Website", price: 300, icon: "🌐" },
          },
          features: {
            authentication: { label: "Authentication", price: 90 },
          },
        }
        : { base: "USD", rates: { USD: 1 } },
    ),
  }));
});

afterEach(() => {
  global.fetch = originalFetch;
});

test("renders the calculator and resets entered project details", async () => {
  render(<App />);

  expect(screen.getByRole("heading", { name: /price your next project with confidence/i })).toBeInTheDocument();
  expect(await screen.findByRole("button", { name: /website/i })).toBeInTheDocument();
  expect(await screen.findByRole("option", { name: "USD" })).toBeInTheDocument();
  expect(screen.getByLabelText(/client name/i)).toBeInTheDocument();

  fireEvent.change(screen.getByLabelText(/client name/i), {
    target: { value: "Nauman" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Reset" }));

  expect(screen.getByLabelText(/client name/i)).toHaveValue("");
  expect(screen.getByText(/ready when you are/i)).toBeInTheDocument();
});

test("switches between light and dark themes accessibly", async () => {
  render(<App />);

  fireEvent.click(screen.getByRole("button", { name: /switch to dark mode/i }));

  expect(screen.getByRole("button", { name: /switch to light mode/i })).toBeInTheDocument();
  expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  expect(await screen.findByRole("option", { name: "USD" })).toBeInTheDocument();
});
