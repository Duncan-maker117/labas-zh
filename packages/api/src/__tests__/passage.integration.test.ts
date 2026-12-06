import { describe, expect, it, beforeAll, afterAll, mock } from "bun:test";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../../../db/src/schema";
import { closeTestPGlite, getTestPGlite, createTestUserData } from "./test-setup";

mock.module("bullmq", () => ({ Queue: class {}, Worker: class {} }));
mock.module("ioredis", () => ({ default: class {} }));
mock.module("@labas/env/server", () => ({
  env: {
    DATABASE_URL: "postgres://localhost:5432/test",
    BETTER_AUTH_SECRET: "a".repeat(32),
    BETTER_AUTH_URL: "http://localhost:3000",
    CORS_ORIGIN: "http://localhost:5173",
    API_KEY_ENCRYPTION_KEY: "z".repeat(32),
    REDIS_URL: "redis://localhost:6379",
    SMTP_HOST: "localhost",
    SMTP_USER: "test",
    SMTP_PASS: "test",
    SMTP_FROM: "test@test.com",
  },
}));

describe("passage router permissions", () => {
  let passageRouter: any;
  let questionRouter: any;
  let aiRouter: any;
  let testDb: any;
  let user1: any;
  let user2: any;

  let guestPassage: any;
  let user1Passage: any;
  let user2Passage: any;
  let user1Question: any;
  let user2Question: any;
  let user2Ai: any;

  beforeAll(async () => {
    const pg = await getTestPGlite();
    testDb = drizzle(pg, { schema });

    mock.module("@labas/db", () => ({
      __esModule: true,
      ...schema,
      db: testDb,
    }));

    const data = await createTestUserData();
    user1 = data.user1;
    user2 = data.user2;

    passageRouter = (await import("../routers/passage")).passageRouter;
    questionRouter = (await import("../routers/question")).questionRouter;
    aiRouter = (await import("../routers/ai")).aiRouter;

    guestPassage = passageRouter.createCaller({ session: null, auth: null });
    user1Passage = passageRouter.createCaller({
      session: { user: { id: user1.id }, expiresAt: new Date() },
      auth: null,
    });
    user2Passage = passageRouter.createCaller({
      session: { user: { id: user2.id }, expiresAt: new Date() },
      auth: null,
    });
    user1Question = questionRouter.createCaller({
      session: { user: { id: user1.id }, expiresAt: new Date() },
      auth: null,
    });
    user2Question = questionRouter.createCaller({
      session: { user: { id: user2.id }, expiresAt: new Date() },
      auth: null,
    });
    user2Ai = aiRouter.createCaller({
      session: { user: { id: user2.id }, expiresAt: new Date() },
      auth: null,
    });
  });

  afterAll(async () => {
    await closeTestPGlite();
  });

  it("hides private standalone and private-question passages from guests and other users", async () => {
    const privateText = "Secret private reading passage about quantum clocks. ".repeat(3);
    const created = await user1Passage.create({
      title: "Private Passage",
      text: privateText,
      examTypeId: "IELTS",
      sectionTypeId: "READING",
    });

    // Owner sees standalone passage
    expect((await user1Passage.getById({ id: created.id }))?.id).toBe(created.id);
    const ownerListBefore = await user1Passage.list({ search: "quantum clocks" });
    expect(ownerListBefore.total).toBe(1);
    expect(ownerListBefore.passages[0].questionCount).toBe(0);

    // Guest and User B cannot read or search standalone passage
    expect(await guestPassage.getById({ id: created.id })).toBeNull();
    expect(await user2Passage.getById({ id: created.id })).toBeNull();
    expect((await guestPassage.list({ search: "quantum clocks" })).total).toBe(0);
    expect((await user2Passage.list({ search: "quantum clocks" })).total).toBe(0);

    // Attach a private question by User A
    await user1Question.create({
      examTypeId: "IELTS",
      sectionTypeId: "READING",
      format: "multiple_choice",
      passageText: privateText,
      passageId: created.id,
      questionText: "Private question?",
      correctAnswer: "A",
      difficulty: 3,
      isCaseSensitive: false,
      skillTags: ["detail"],
      isPublic: false,
    });

    // Still hidden from guest and User B; visible to User A with questionCount=1
    expect(await guestPassage.getById({ id: created.id })).toBeNull();
    expect(await user2Passage.getById({ id: created.id })).toBeNull();
    expect((await guestPassage.list({ search: "quantum clocks" })).total).toBe(0);
    expect((await user2Passage.list({ search: "quantum clocks" })).total).toBe(0);

    const ownerListAfter = await user1Passage.list({ search: "quantum clocks" });
    expect(ownerListAfter.total).toBe(1);
    expect(ownerListAfter.passages[0].questionCount).toBe(1);
  });

  it("exposes passage when linked to a public question without leaking private questionCount, and revokes on unpublish", async () => {
    const mixedText = "Shared reading passage on marine ecosystems and coral reefs. ".repeat(3);
    const mixedPassage = await user1Passage.create({
      title: "Marine Ecosystems",
      text: mixedText,
      examTypeId: "IELTS",
      sectionTypeId: "READING",
    });

    const publicQ = await user1Question.create({
      examTypeId: "IELTS",
      sectionTypeId: "READING",
      format: "multiple_choice",
      passageText: mixedText,
      passageId: mixedPassage.id,
      questionText: "Public marine question?",
      correctAnswer: "A",
      difficulty: 3,
      isCaseSensitive: false,
      skillTags: ["main_idea"],
      isPublic: true,
    });

    await user1Question.create({
      examTypeId: "IELTS",
      sectionTypeId: "READING",
      format: "multiple_choice",
      passageText: mixedText,
      passageId: mixedPassage.id,
      questionText: "Private marine question?",
      correctAnswer: "B",
      difficulty: 4,
      isCaseSensitive: false,
      skillTags: ["inference"],
      isPublic: false,
    });

    // Owner sees both questions in questionCount
    const ownerList = await user1Passage.list({ search: "coral reefs" });
    expect(ownerList.total).toBe(1);
    expect(ownerList.passages[0].questionCount).toBe(2);

    // Guest and User B can view the passage, but only count public questions
    expect((await guestPassage.getById({ id: mixedPassage.id }))?.id).toBe(mixedPassage.id);
    expect((await user2Passage.getById({ id: mixedPassage.id }))?.id).toBe(mixedPassage.id);

    const guestList = await guestPassage.list({ search: "coral reefs" });
    expect(guestList.total).toBe(1);
    expect(guestList.passages[0].questionCount).toBe(1);

    const user2List = await user2Passage.list({ search: "coral reefs" });
    expect(user2List.total).toBe(1);
    expect(user2List.passages[0].questionCount).toBe(1);

    // Unpublish the public question -> passage immediately becomes private again
    await user1Question.togglePublic({ id: publicQ.id });

    expect(await guestPassage.getById({ id: mixedPassage.id })).toBeNull();
    expect(await user2Passage.getById({ id: mixedPassage.id })).toBeNull();
    expect((await guestPassage.list({ search: "coral reefs" })).total).toBe(0);
    expect((await user2Passage.list({ search: "coral reefs" })).total).toBe(0);
    expect((await user1Passage.getById({ id: mixedPassage.id }))?.id).toBe(mixedPassage.id);
  });

  it("blocks another user from linking questions to someone else's passage", async () => {
    const ownedPassage = await user1Passage.create({
      title: "User 1 Private Draft",
      text: "Confidential draft passage about medieval architecture. ".repeat(3),
      examTypeId: "IELTS",
      sectionTypeId: "READING",
    });

    await expect(
      user2Question.create({
        examTypeId: "IELTS",
        sectionTypeId: "READING",
        format: "multiple_choice",
        passageText: "Attacker text",
        passageId: ownedPassage.id,
        questionText: "Hijack attempt?",
        correctAnswer: "A",
        difficulty: 2,
        isCaseSensitive: false,
        skillTags: [],
        isPublic: true,
      }),
    ).rejects.toThrow("Passage not found");

    const user2OwnQuestion = await user2Question.create({
      examTypeId: "IELTS",
      sectionTypeId: "READING",
      format: "multiple_choice",
      passageText: "User 2 own passage text",
      questionText: "User 2 own question?",
      correctAnswer: "A",
      difficulty: 2,
      isCaseSensitive: false,
      skillTags: [],
      isPublic: true,
    });

    await expect(
      user2Question.update({
        id: user2OwnQuestion.id,
        passageId: ownedPassage.id,
      }),
    ).rejects.toThrow("Passage not found");

    await expect(
      user2Ai.saveQuestions({
        examTypeId: "IELTS",
        sectionTypeId: "READING",
        isPublic: true,
        questions: [
          {
            format: "multiple_choice",
            passageText: "Attacker text",
            passageId: ownedPassage.id,
            questionText: "AI hijack attempt?",
            correctAnswer: "A",
            difficulty: 2,
            skillTags: [],
          },
        ],
      }),
    ).rejects.toThrow("Passage not found");

    // Passage remains private and inaccessible to User B and Guest
    expect(await user2Passage.getById({ id: ownedPassage.id })).toBeNull();
    expect(await guestPassage.getById({ id: ownedPassage.id })).toBeNull();
  });

  it("enforces passage visibility alongside CPNS default discovery exclusion", async () => {
    await testDb.insert(schema.examType).values({
      id: "CPNS",
      name: "CPNS",
      language: "Indonesian",
    });

    const privateCpns = await user1Passage.create({
      title: "Private CPNS",
      text: "Private historical CPNS passage text for testing isolation. ".repeat(3),
      examTypeId: "CPNS",
      sectionTypeId: "READING",
    });

    // Private CPNS passage is hidden from User B even on explicit CPNS query
    expect((await user2Passage.list({ examTypeId: "CPNS" })).total).toBe(0);
    // Owner can still query it explicitly
    const ownerExplicit = await user1Passage.list({ examTypeId: "CPNS" });
    expect(ownerExplicit.passages.map((p: { id: string }) => p.id)).toContain(privateCpns.id);
    // Excluded from default discovery
    const ownerDefault = await user1Passage.list({ search: "historical CPNS passage" });
    expect(ownerDefault.total).toBe(0);
  });
});
