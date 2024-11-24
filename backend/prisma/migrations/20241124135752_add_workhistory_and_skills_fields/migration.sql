-- AlterTable
ALTER TABLE "User" ADD COLUMN     "profilePhoto" TEXT NOT NULL DEFAULT 'default-profile-photo.png',
ADD COLUMN     "skills" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "workHistory" TEXT NOT NULL DEFAULT '';
