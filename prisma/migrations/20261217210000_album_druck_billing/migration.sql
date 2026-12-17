-- AlterTable
ALTER TABLE "Album" ADD COLUMN "printThemeId" TEXT NOT NULL DEFAULT 'raster';
ALTER TABLE "Album" ADD COLUMN "cardHeadline" TEXT NOT NULL DEFAULT 'Alle Fotos an einen Ort';
ALTER TABLE "Album" ADD COLUMN "tableCardText" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Album" ADD COLUMN "challengeEnabled" BOOLEAN NOT NULL DEFAULT true;
ALTER TABLE "Album" ADD COLUMN "challengeIntro" TEXT NOT NULL DEFAULT 'Eine Karte ziehen, das Foto machen und ins Album laden.';
ALTER TABLE "Album" ADD COLUMN "planTier" TEXT NOT NULL DEFAULT 'probe';
ALTER TABLE "Album" ADD COLUMN "planStatus" TEXT NOT NULL DEFAULT 'offen';
ALTER TABLE "Album" ADD COLUMN "paidAt" DATETIME;
ALTER TABLE "Album" ADD COLUMN "paidCents" INTEGER;
ALTER TABLE "Album" ADD COLUMN "paymentNote" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Album" ADD COLUMN "retentionUntil" DATETIME;
ALTER TABLE "Album" ADD COLUMN "trialPhotoLimit" INTEGER NOT NULL DEFAULT 20;
ALTER TABLE "Album" ADD COLUMN "selectedChallengeIds" TEXT NOT NULL DEFAULT '[]';
ALTER TABLE "Album" ADD COLUMN "customChallenges" TEXT NOT NULL DEFAULT '[]';
