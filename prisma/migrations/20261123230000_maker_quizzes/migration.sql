-- AlterEnum
ALTER TYPE "XpSource" ADD VALUE 'MAKER_QUIZ';

-- CreateTable
CREATE TABLE "MakerQuiz" (
    "id" UUID NOT NULL,
    "teacherId" UUID NOT NULL,
    "lessonId" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "mode" TEXT NOT NULL DEFAULT 'FREE',
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "code" TEXT,
    "currentIndex" INTEGER NOT NULL DEFAULT -1,
    "phase" TEXT NOT NULL DEFAULT 'LOBBY',
    "questionStartedAt" TIMESTAMP(3),
    "remainingMs" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),

    CONSTRAINT "MakerQuiz_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MakerQuizQuestion" (
    "id" UUID NOT NULL,
    "quizId" UUID NOT NULL,
    "position" INTEGER NOT NULL,
    "theme" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "options" JSONB NOT NULL,
    "correctIndex" INTEGER NOT NULL,
    "basePoints" INTEGER NOT NULL,
    "speedPoints" INTEGER NOT NULL,
    "durationSec" INTEGER NOT NULL,

    CONSTRAINT "MakerQuizQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MakerQuizTeam" (
    "id" UUID NOT NULL,
    "quizId" UUID NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "points" INTEGER NOT NULL DEFAULT 0,
    "eliminatedAt" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MakerQuizTeam_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MakerQuizMember" (
    "id" UUID NOT NULL,
    "teamId" UUID NOT NULL,
    "quizId" UUID NOT NULL,
    "studentId" UUID NOT NULL,
    "nickname" TEXT NOT NULL,
    "font" TEXT NOT NULL,
    "character" INTEGER NOT NULL,

    CONSTRAINT "MakerQuizMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MakerQuizAnswer" (
    "id" UUID NOT NULL,
    "questionId" UUID NOT NULL,
    "teamId" UUID NOT NULL,
    "choice" INTEGER NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "elapsedMs" INTEGER NOT NULL,
    "earnedPoints" INTEGER NOT NULL,

    CONSTRAINT "MakerQuizAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "MakerQuiz_code_key" ON "MakerQuiz"("code");

-- CreateIndex
CREATE INDEX "MakerQuiz_teacherId_createdAt_idx" ON "MakerQuiz"("teacherId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "MakerQuizQuestion_quizId_position_key" ON "MakerQuizQuestion"("quizId", "position");

-- CreateIndex
CREATE INDEX "MakerQuizTeam_quizId_status_idx" ON "MakerQuizTeam"("quizId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "MakerQuizMember_quizId_studentId_key" ON "MakerQuizMember"("quizId", "studentId");

-- CreateIndex
CREATE UNIQUE INDEX "MakerQuizAnswer_questionId_teamId_key" ON "MakerQuizAnswer"("questionId", "teamId");

-- AddForeignKey
ALTER TABLE "MakerQuiz" ADD CONSTRAINT "MakerQuiz_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MakerQuiz" ADD CONSTRAINT "MakerQuiz_lessonId_fkey" FOREIGN KEY ("lessonId") REFERENCES "Lesson"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MakerQuizQuestion" ADD CONSTRAINT "MakerQuizQuestion_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "MakerQuiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MakerQuizTeam" ADD CONSTRAINT "MakerQuizTeam_quizId_fkey" FOREIGN KEY ("quizId") REFERENCES "MakerQuiz"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MakerQuizMember" ADD CONSTRAINT "MakerQuizMember_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "MakerQuizTeam"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MakerQuizMember" ADD CONSTRAINT "MakerQuizMember_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MakerQuizAnswer" ADD CONSTRAINT "MakerQuizAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "MakerQuizQuestion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MakerQuizAnswer" ADD CONSTRAINT "MakerQuizAnswer_teamId_fkey" FOREIGN KEY ("teamId") REFERENCES "MakerQuizTeam"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
