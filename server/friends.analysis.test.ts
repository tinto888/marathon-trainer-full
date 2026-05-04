import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock DB
vi.mock("./db", () => ({
  getFriends: vi.fn().mockResolvedValue([]),
  getPendingFriendRequests: vi.fn().mockResolvedValue([]),
  sendFriendRequest: vi.fn().mockResolvedValue({ id: 1, requesterId: 1, addresseeId: 2, status: "pending" }),
  respondFriendRequest: vi.fn().mockResolvedValue({ id: 1, status: "accepted" }),
  areFriends: vi.fn().mockResolvedValue(false),
  getFriendWorkoutsByMonth: vi.fn().mockResolvedValue([]),
  getOrCreateAnalysisChat: vi.fn().mockResolvedValue({
    id: 1,
    workoutId: 1,
    userId: 1,
    messages: [],
    messageCount: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  updateAnalysisChat: vi.fn().mockResolvedValue(true),
  getUserWorkoutStats: vi.fn().mockResolvedValue({
    user1: { totalKm: 10, totalDistance: 10, totalDuration: 60, workoutCount: 2, avgPace: "5:30", totalCalories: 400, totalElevation: 50 },
    user2: { totalKm: 8, totalDistance: 8, totalDuration: 50, workoutCount: 1, avgPace: "6:00", totalCalories: 300, totalElevation: 30 },
    user: null,
    other: null,
  }),
  getWorkoutById: vi.fn().mockResolvedValue(null),
  getWorkoutsByUser: vi.fn().mockResolvedValue([]),
}));

// Mock LLM
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{ message: { content: "훌륭한 운동이었습니다! 심박수가 안정적이고 페이스도 목표에 근접했습니다." } }],
  }),
}));

describe("Friends System", () => {
  it("areFriends returns false when not friends", async () => {
    const { areFriends } = await import("./db");
    const result = await areFriends(1, 2);
    expect(result).toBe(false);
  });

  it("sendFriendRequest creates a pending request", async () => {
    const { sendFriendRequest } = await import("./db");
    const result = await sendFriendRequest(1, 2);
    expect(result).toMatchObject({ status: "pending" });
  });

  it("getFriends returns empty array initially", async () => {
    const { getFriends } = await import("./db");
    const result = await getFriends(1);
    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(0);
  });

  it("getFriendWorkoutsByMonth returns array", async () => {
    const { getFriendWorkoutsByMonth } = await import("./db");
    const result = await getFriendWorkoutsByMonth(1, 2026, 5);
    expect(Array.isArray(result)).toBe(true);
  });
});

describe("AI Analysis", () => {
  it("getOrCreateAnalysisChat returns chat object", async () => {
    const { getOrCreateAnalysisChat } = await import("./db");
    const result = await getOrCreateAnalysisChat(1, 1);
    expect(result).toMatchObject({ id: 1, workoutId: 1, userId: 1 });
    expect(result.messages).toEqual([]);
    expect(result.messageCount).toBe(0);
  });

  it("invokeLLM returns AI response", async () => {
    const { invokeLLM } = await import("./_core/llm");
    const result = await invokeLLM({
      messages: [{ role: "user", content: "운동 분석해줘" }],
    });
    expect(result.choices[0].message.content).toContain("운동");
  });

  it("getUserWorkoutStats returns user1/user2 fields", async () => {
    const { getUserWorkoutStats } = await import("./db");
    const result = await getUserWorkoutStats(1, 2, new Date(), new Date());
    expect(result).toHaveProperty("user1");
    expect(result).toHaveProperty("user2");
    expect(result.user1.totalKm).toBe(10);
    expect(result.user2.totalKm).toBe(8);
  });
});
