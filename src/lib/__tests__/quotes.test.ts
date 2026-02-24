import { getDailyQuote } from "../quotes";

describe("getDailyQuote", () => {
  it("returns a non-empty string", () => {
    const quote = getDailyQuote();
    expect(typeof quote).toBe("string");
    expect(quote.length).toBeGreaterThan(10);
  });

  it("is consistent — same result when called twice in the same day", () => {
    expect(getDailyQuote()).toBe(getDailyQuote());
  });

  it("does not throw", () => {
    expect(() => getDailyQuote()).not.toThrow();
  });

  it("returns a value from the built-in list (not undefined)", () => {
    const quote = getDailyQuote();
    expect(quote).toBeTruthy();
    // Basic sanity: quotes have at least a few words
    expect(quote.split(" ").length).toBeGreaterThanOrEqual(3);
  });
});
