-- AlterTable
ALTER TABLE "user_settings" ADD COLUMN     "autoTransition" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "defaultPrepTime" INTEGER NOT NULL DEFAULT 10,
ADD COLUMN     "defaultRestTime" INTEGER NOT NULL DEFAULT 30,
ADD COLUMN     "soundEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "vibrationEnabled" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "voiceEnabled" BOOLEAN NOT NULL DEFAULT false;
