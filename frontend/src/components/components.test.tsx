import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Accent, Heading } from "./Heading";
import { Faq } from "./Faq";

vi.mock("next/link", () => ({ default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a> }));

describe("Heading accent word", () => {
  it("wraps exactly the last word", () => {
    const { container } = render(<Accent text="Three services. One bloom." />);
    const spans = container.querySelectorAll(".accent");
    expect(spans).toHaveLength(1);
    expect(spans[0]?.textContent).toBe("bloom.");
  });
  it("works across line breaks and renders one heading level", () => {
    render(<Heading as="h1" text={"Websites that work.\nBrands that bloom."} />);
    expect(screen.getByRole("heading", { level: 1 }).querySelector(".accent")?.textContent).toBe("bloom.");
  });
});

describe("Faq accordion", () => {
  const items = [{ q: "One?", a: "A1" }, { q: "Two?", a: "A2" }];
  it("opens one item at a time", () => {
    render(<Faq items={items} />);
    const [b1, b2] = screen.getAllByRole("button");
    expect(b1).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(b1 as HTMLElement);
    expect(b1).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(b2 as HTMLElement);
    expect(b1).toHaveAttribute("aria-expanded", "false");
    expect(b2).toHaveAttribute("aria-expanded", "true");
  });
  it("closes the open item when clicked again", () => {
    render(<Faq items={items} />);
    const b = screen.getAllByRole("button")[0] as HTMLElement;
    fireEvent.click(b); fireEvent.click(b);
    expect(b).toHaveAttribute("aria-expanded", "false");
  });
});
