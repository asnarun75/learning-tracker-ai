import { POST } from "../app/api/send-email/route";

// ── Mocks ────────────────────────────────────────────────────────────────────
// jest.mock is hoisted before const declarations, so we cannot reference a
// const variable inside the factory. Use jest.fn() inline and retrieve the
// mock reference via require() after the mock is set up.

jest.mock("../lib/email", () => ({
  sendDailyEmail: jest.fn(),
}));

// Typed reference obtained after the mock is registered
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { sendDailyEmail } = require("../lib/email") as {
  sendDailyEmail: jest.Mock;
};

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("POST /api/send-email", () => {
  beforeEach(() => sendDailyEmail.mockClear());

  it("returns 200 and success:true when email sends", async () => {
    sendDailyEmail.mockResolvedValue(undefined);

    const response = await POST();
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body.success).toBe(true);
    expect(body.message).toMatch(/sent/i);
  });

  it("calls sendDailyEmail exactly once", async () => {
    sendDailyEmail.mockResolvedValue(undefined);

    await POST();
    expect(sendDailyEmail).toHaveBeenCalledTimes(1);
  });

  it("returns 500 with error detail when email fails", async () => {
    sendDailyEmail.mockRejectedValue(new Error("Invalid login: SMTP auth"));

    const response = await POST();
    expect(response.status).toBe(500);

    const body = await response.json();
    expect(body.error).toBe("Email failed");
    expect(body.detail).toContain("Invalid login: SMTP auth");
    expect(body).toHaveProperty("hint");
  });
});
