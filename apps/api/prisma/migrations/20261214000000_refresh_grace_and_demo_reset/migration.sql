-- AlterTable
ALTER TABLE "User" ADD COLUMN     "demoResetAt" TIMESTAMP(3),
ADD COLUMN     "previousRefreshTokenHash" TEXT,
ADD COLUMN     "refreshTokenRotatedAt" TIMESTAMP(3);
