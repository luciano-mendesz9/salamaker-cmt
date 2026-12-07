ALTER TYPE "AuditEvent" ADD VALUE 'SECRET_SANTA_DRAWN';
ALTER TYPE "AuditEvent" ADD VALUE 'SECRET_SANTA_PUBLISHED';

CREATE TABLE "SecretSantaDraw" (
    "id" UUID NOT NULL,
    "teacherId" UUID NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "generation" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "publishedAt" TIMESTAMP(3),
    CONSTRAINT "SecretSantaDraw_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SecretSantaDraw_status_check" CHECK ("status" IN ('DRAFT', 'PUBLISHED'))
);

CREATE TABLE "SecretSantaEntry" (
    "id" UUID NOT NULL,
    "drawId" UUID NOT NULL,
    "giverId" UUID NOT NULL,
    "recipientId" UUID NOT NULL,
    "code" VARCHAR(4) NOT NULL,
    CONSTRAINT "SecretSantaEntry_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SecretSantaEntry_code_check" CHECK ("code" ~ '^[0-9]{4}$'),
    CONSTRAINT "SecretSantaEntry_distinct_users_check" CHECK ("giverId" <> "recipientId")
);

CREATE UNIQUE INDEX "SecretSantaDraw_teacherId_key" ON "SecretSantaDraw"("teacherId");
CREATE UNIQUE INDEX "SecretSantaEntry_drawId_giverId_key" ON "SecretSantaEntry"("drawId", "giverId");
CREATE UNIQUE INDEX "SecretSantaEntry_drawId_recipientId_key" ON "SecretSantaEntry"("drawId", "recipientId");
CREATE UNIQUE INDEX "SecretSantaEntry_drawId_code_key" ON "SecretSantaEntry"("drawId", "code");
CREATE INDEX "SecretSantaEntry_giverId_idx" ON "SecretSantaEntry"("giverId");

ALTER TABLE "SecretSantaDraw" ADD CONSTRAINT "SecretSantaDraw_teacherId_fkey" FOREIGN KEY ("teacherId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SecretSantaEntry" ADD CONSTRAINT "SecretSantaEntry_drawId_fkey" FOREIGN KEY ("drawId") REFERENCES "SecretSantaDraw"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "SecretSantaEntry" ADD CONSTRAINT "SecretSantaEntry_giverId_fkey" FOREIGN KEY ("giverId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "SecretSantaEntry" ADD CONSTRAINT "SecretSantaEntry_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
