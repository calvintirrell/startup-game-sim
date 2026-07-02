import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, act, cleanup } from "@testing-library/react";
import StartupPivotSimulator, { fmtMoney, clamp } from "./startup-pivot-simulator.jsx";

describe("fmtMoney", () => {
  it("formats plain dollars", () => {
    expect(fmtMoney(0)).toBe("$0");
    expect(fmtMoney(999)).toBe("$999");
  });

  it("formats thousands", () => {
    expect(fmtMoney(300_000)).toBe("$300K");
    expect(fmtMoney(45_000)).toBe("$45K");
  });

  it("formats millions with one decimal", () => {
    expect(fmtMoney(1_500_000)).toBe("$1.5M");
    expect(fmtMoney(75_000_000)).toBe("$75.0M");
  });

  it("formats billions with two decimals", () => {
    expect(fmtMoney(2_000_000_000)).toBe("$2.00B");
  });

  it("keeps the sign on negative amounts", () => {
    expect(fmtMoney(-45_000)).toBe("-$45K");
    expect(fmtMoney(-1_500_000)).toBe("-$1.5M");
  });
});

describe("clamp", () => {
  it("clamps to the given range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});

describe("intro screen", () => {
  afterEach(cleanup);

  it("renders the title, premise, and start button", () => {
    render(<StartupPivotSimulator />);
    expect(screen.getByRole("heading", { name: "Startup Pivot Simulator" })).toBeInTheDocument();
    expect(screen.getByText("$300K")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Incorporate in Delaware" })).toBeInTheDocument();
  });
});

describe("gameplay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const startGame = () => {
    render(<StartupPivotSimulator />);
    fireEvent.click(screen.getByRole("button", { name: "Incorporate in Delaware" }));
  };

  const tick = (ms) => act(() => vi.advanceTimersByTime(ms));

  // big numeric readout sits right next to its metric label
  const statValue = (label) => screen.getByText(label).nextSibling.textContent;

  it("starts as DogWalkr with initial metrics and log", () => {
    startGame();
    expect(screen.getByText("DogWalkr")).toBeInTheDocument();
    expect(screen.getByText("Dog walking, simplified.")).toBeInTheDocument();
    expect(screen.getByText("Pre-seed")).toBeInTheDocument();
    expect(statValue("Traction")).toBe("12");
    expect(statValue("Hype")).toBe("20");
    expect(statValue("Sanity")).toBe("100");
    expect(screen.getByText("• Incorporated in Delaware. It begins.")).toBeInTheDocument();
    expect(screen.getByText("Founder actions")).toBeInTheDocument();
    expect(screen.getByText("Exit opportunities")).toBeInTheDocument();
  });

  it("drains cash in real time (runway ticks down)", () => {
    startGame();
    expect(screen.getByText("$300K")).toBeInTheDocument();
    // net burn ≈ $41.2K/mo → ~$1.4K/s of game time
    tick(1000);
    expect(screen.getByText("$299K")).toBeInTheDocument();
  });

  it("shipping a feature adds traction, logs, and starts a cooldown", () => {
    startGame();
    const ship = screen.getByRole("button", { name: /Ship Feature/ });
    fireEvent.click(ship);
    expect(screen.getByText("• Shipped a feature. Two engineers hired to maintain it.")).toBeInTheDocument();
    expect(ship).toBeDisabled();
    tick(4200); // ship cooldown is 4s
    expect(screen.getByRole("button", { name: /Ship Feature/ })).toBeEnabled();
  });

  it("a successful post raises hype", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5); // < 0.82 → post lands
    startGame();
    fireEvent.click(screen.getByRole("button", { name: /Post on X/ }));
    expect(
      screen.getByText("• Your post did numbers. The numbers were mostly bots. Still counts.")
    ).toBeInTheDocument();
    expect(statValue("Hype")).toBe("27"); // 20 + 5 + 0.5*4
  });

  it("a ratioed post costs hype", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.9); // ≥ 0.82 → ratioed
    startGame();
    fireEvent.click(screen.getByRole("button", { name: /Post on X/ }));
    expect(
      screen.getByText("• Ratioed by an anonymous account with a Roman statue avatar.")
    ).toBeInTheDocument();
    expect(statValue("Hype")).toBe("13"); // 20 - 7
  });

  it("locks exits until their requirements are met", () => {
    startGame();
    for (const label of ["Acquihire", "Acquisition", "IPO"]) {
      expect(screen.getByText(label).closest("button")).toBeDisabled();
    }
  });

  it("locks the raise until the hype requirement is met", () => {
    startGame();
    expect(screen.getByText("Raise Seed")).toBeInTheDocument();
    const raise = screen.getByRole("button", { name: "Hype 20/50" });
    expect(raise).toBeDisabled();
  });

  it("opens the pivot modal when raising, and pivoting rebrands the company", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    startGame();
    // grind hype from 20 past the Seed requirement of 50 (+7 per post, 3s cooldown)
    for (let i = 0; i < 6; i++) {
      fireEvent.click(screen.getByRole("button", { name: /Post on X/ }));
      tick(3200);
    }
    const raise = screen.getByRole("button", { name: "Take the meeting" });
    expect(raise).toBeEnabled();
    fireEvent.click(raise);

    // pivot modal
    expect(screen.getByText(/Seed is closing/)).toBeInTheDocument();
    fireEvent.click(screen.getByText("Uber for Dog Walking").closest("button"));

    // rebranded into era 2
    expect(screen.getByText("WalkNow")).toBeInTheDocument();
    expect(screen.getByText(/Seed closed\. You are now WalkNow/)).toBeInTheDocument();
    expect(screen.getByText("Raise Series A")).toBeInTheDocument();
  });

  it("random events pause on a modal and resolve with their effect log", () => {
    startGame();
    act(() => {
      vi.spyOn(Math, "random").mockReturnValue(0); // force event roll + pick EVENTS[0]
      vi.advanceTimersByTime(23000); // events can fire after 22s
    });
    expect(screen.getByText("🚨 Developing situation")).toBeInTheDocument();
    expect(
      screen.getByText("TechCrunch wants a comment on your competitor's fraud indictment.")
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: '"We compete on integrity."' }));
    expect(screen.getByText("• You went viral for basic decency.")).toBeInTheDocument();
  });

  it("running out of cash ends the game with the broke ending", () => {
    startGame();
    // cash drains at ~$1.4K per game-second → $300K lasts ~220s; give it 400s
    for (let i = 0; i < 40; i++) tick(10_000);
    expect(screen.getByText("Out of Money")).toBeInTheDocument();
    expect(screen.getByText("Final outcome")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Back to the Drawing Board" })).toBeInTheDocument();
  });

  it("restarting from an ending returns to the intro", () => {
    startGame();
    for (let i = 0; i < 40; i++) tick(10_000);
    fireEvent.click(screen.getByRole("button", { name: "Back to the Drawing Board" }));
    expect(screen.getByRole("heading", { name: "Startup Pivot Simulator" })).toBeInTheDocument();
  });
});
