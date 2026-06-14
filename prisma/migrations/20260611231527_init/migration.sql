-- CreateEnum
CREATE TYPE "Mood" AS ENUM ('BIEN', 'NORMAL', 'FATIGUE', 'TRISTE', 'AGITE', 'SOMNOLENT');

-- CreateEnum
CREATE TYPE "SleepQuality" AS ENUM ('BON', 'MOYEN', 'MAUVAIS');

-- CreateEnum
CREATE TYPE "AppetiteLevel" AS ENUM ('BON', 'MOYEN', 'FAIBLE', 'REFUS');

-- CreateEnum
CREATE TYPE "Behavior" AS ENUM ('CALME', 'PLEURS', 'CRISE', 'AGITATION', 'ISOLEMENT');

-- CreateEnum
CREATE TYPE "CommunicationLevel" AS ENUM ('AUCUNE', 'DIFFICULTE_A_PARLER', 'NE_PARLE_PAS', 'GESTES', 'AUTRE');

-- CreateEnum
CREATE TYPE "Gender" AS ENUM ('FILLE', 'GARCON', 'AUTRE');

-- CreateTable
CREATE TABLE "Guardian" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "isParent" BOOLEAN NOT NULL DEFAULT true,
    "relationship" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Guardian_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Child" (
    "id" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "birthDate" TIMESTAMP(3) NOT NULL,
    "gender" "Gender",
    "weight" DOUBLE PRECISION,
    "height" DOUBLE PRECISION,
    "condition" TEXT,
    "communication" "CommunicationLevel" NOT NULL DEFAULT 'AUCUNE',
    "allergies" TEXT,
    "medications" TEXT,
    "specialNeeds" TEXT,
    "doctorName" TEXT,
    "doctorPhone" TEXT,
    "medicalNotes" TEXT,
    "guardianId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Child_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyEntry" (
    "id" TEXT NOT NULL,
    "childId" TEXT NOT NULL,
    "recordedById" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "mood" "Mood" NOT NULL,
    "pain" INTEGER NOT NULL,
    "temperature" DOUBLE PRECISION,
    "sleep" "SleepQuality" NOT NULL,
    "appetite" "AppetiteLevel" NOT NULL,
    "medicationTaken" BOOLEAN NOT NULL DEFAULT false,
    "behavior" "Behavior" NOT NULL,
    "notes" TEXT,
    "symptoms" TEXT,
    "vomiting" BOOLEAN NOT NULL DEFAULT false,
    "cough" BOOLEAN NOT NULL DEFAULT false,
    "unusualFatigue" BOOLEAN NOT NULL DEFAULT false,
    "observationTime" TEXT,
    "measurements" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DailyEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "id" TEXT NOT NULL,
    "guardianId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReminderSetting" (
    "id" TEXT NOT NULL,
    "guardianId" TEXT NOT NULL,
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "reminderTime" TEXT NOT NULL DEFAULT '19:00',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ReminderSetting_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Guardian_email_key" ON "Guardian"("email");

-- CreateIndex
CREATE INDEX "Child_guardianId_idx" ON "Child"("guardianId");

-- CreateIndex
CREATE INDEX "DailyEntry_childId_date_idx" ON "DailyEntry"("childId", "date" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");

-- CreateIndex
CREATE INDEX "PasswordResetToken_guardianId_idx" ON "PasswordResetToken"("guardianId");

-- CreateIndex
CREATE UNIQUE INDEX "ReminderSetting_guardianId_key" ON "ReminderSetting"("guardianId");

-- AddForeignKey
ALTER TABLE "Child" ADD CONSTRAINT "Child_guardianId_fkey" FOREIGN KEY ("guardianId") REFERENCES "Guardian"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyEntry" ADD CONSTRAINT "DailyEntry_childId_fkey" FOREIGN KEY ("childId") REFERENCES "Child"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyEntry" ADD CONSTRAINT "DailyEntry_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "Guardian"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_guardianId_fkey" FOREIGN KEY ("guardianId") REFERENCES "Guardian"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReminderSetting" ADD CONSTRAINT "ReminderSetting_guardianId_fkey" FOREIGN KEY ("guardianId") REFERENCES "Guardian"("id") ON DELETE CASCADE ON UPDATE CASCADE;
