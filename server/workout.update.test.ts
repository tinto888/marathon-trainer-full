import { describe, it, expect, vi } from "vitest";
import { appRouter } from "./routers";

// Mock DB functions
vi.mock("./db", () => ({
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
  updateUserProfile: vi.fn().mockResolvedValue(undefined),
  getRacesByUser: vi.fn().mockResolvedValue([]),
  createRace: vi.fn().mockResolvedValue({ insertId: 1 }),
  updateRace: vi.fn().mockResolvedValue(undefined),
  deleteRace: vi.fn().mockResolvedValue(undefined),
  getWorkoutsByUser: vi.fn().mockResolvedValue([]),
  createWorkout: vi.fn().mockResolvedValue({ insertId: 1 }),
  updateWorkout: vi.fn().mockResolvedValue({ success: true }),
  deleteWorkout: vi.fn().mockResolvedValue(undefined),
  getWorkoutById: vi.fn().mockResolvedValue(null),
  saveTrackpoints: vi.fn().mockResolvedValue(undefined),
  getTrackpointsByWorkout: vi.fn().mockResolvedValue([]),
  getWeeklyStats: vi.fn().mockResolvedValue([]),
  getWorkoutsByUserInRange: vi.fn().mockResolvedValue([]),
  getAllTrainingPlans: vi.fn().mockResolvedValue([]),
  getActiveTrainingPlan: vi.fn().mockResolvedValue(null),
  createTrainingPlan: vi.fn().mockResolvedValue({ insertId: 1 }),
  getLeaderboard: vi.fn().mockResolvedValue([]),
  getPublicWorkoutsRecent: vi.fn().mockResolvedValue([]),
  getAllUsersPublic: vi.fn().mockResolvedValue([]),
  getUserWorkoutStats: vi.fn().mockResolvedValue({ user1: null, user2: null }),
  getFriends: vi.fn().mockResolvedValue([]),
  getPendingFriendRequests: vi.fn().mockResolvedValue([]),
  sendFriendRequest: vi.fn().mockResolvedValue({ success: true }),
  respondFriendRequest: vi.fn().mockResolvedValue({ success: true }),
  areFriends: vi.fn().mockResolvedValue(false),
  getFriendWorkoutsByMonth: vi.fn().mockResolvedValue({ user1: [], user2: [] }),
  getOrCreateAnalysisChat: vi.fn().mockResolvedValue({ id: 1, messages: "[]", messageCount: 0 }),
  updateAnalysisChat: vi.fn().mockResolvedValue(undefined),
  getChatHistory: vi.fn().mockResolvedValue([]),
  saveChatMessage: vi.fn().mockResolvedValue(undefined),
  clearChatHistory: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [{ message: { content: "AI 분석 결과입니다." } }],
  }),
}));

vi.mock("./storage", () => ({
  storagePut: vi.fn().mockResolvedValue({ key: "test-key", url: "/manus-storage/test-key" }),
}));

vi.mock("./watchParser", () => ({
  parseWorkoutFile: vi.fn().mockResolvedValue({
    type: "running",
    distanceKm: 10,
    durationMinutes: 60,
    paceMinPerKm: "6:00",
    avgHeartRate: 150,
    calories: 500,
    elevationGain: 100,
    source: "garmin",
    trackpoints: [],
  }),
}));

const mockCtx = {
  user: {
    id: 9999,
    openId: "test-update-user",
    name: "Update Test User",
    email: "update@test.com",
    role: "user" as const,
    avatarUrl: null,
    bio: null,
    targetRaceDate: null,
    targetRaceDistance: null,
    weeklyMileageGoal: null,
    createdAt: new Date(),
  },
};

describe("workout.update procedure", () => {
  it("should update workout successfully", async () => {
    const caller = appRouter.createCaller(mockCtx);
    const result = await caller.workout.update({
      id: 1,
      workoutType: "running",
      workoutDate: new Date().toISOString(),
      durationMin: 30,
    });
    expect(result).toEqual({ success: true });
  });

  it("should accept customType for other workout type", async () => {
    const caller = appRouter.createCaller(mockCtx);
    const result = await caller.workout.update({
      id: 1,
      workoutType: "other",
      customType: "필라테스",
      durationMin: 60,
    });
    expect(result).toEqual({ success: true });
  });

  it("should accept null customType for non-other workout types", async () => {
    const caller = appRouter.createCaller(mockCtx);
    const result = await caller.workout.update({
      id: 1,
      workoutType: "running",
      customType: null,
      durationMin: 45,
      distanceKm: 10,
      avgPace: "4:30",
    });
    expect(result).toEqual({ success: true });
  });
});

describe("workout.create with customType", () => {
  it("should create workout with customType for other type", async () => {
    const caller = appRouter.createCaller(mockCtx);
    const result = await caller.workout.create({
      workoutType: "other",
      workoutDate: new Date().toISOString(),
      durationMin: 45,
      customType: "테니스",
      isPublic: false,
    });
    expect(result).toEqual({ success: true });
  });
});
