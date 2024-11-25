/*
  Warnings:

  - You are about to drop the column `createdAt` on the `Connection` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `ConnectionRequest` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `Feed` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `Feed` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `PushSubscription` table. All the data in the column will be lost.
  - You are about to drop the column `createdAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `passwordHash` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `profilePhoto` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `workHistory` on the `User` table. All the data in the column will be lost.
  - Added the required column `created_at` to the `Connection` table without a default value. This is not possible if the table is not empty.
  - Added the required column `created_at` to the `ConnectionRequest` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `Feed` table without a default value. This is not possible if the table is not empty.
  - Added the required column `password_hash` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updated_at` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Connection" DROP COLUMN "createdAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "ConnectionRequest" DROP COLUMN "createdAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "Feed" DROP COLUMN "createdAt",
DROP COLUMN "updatedAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL;

-- AlterTable
ALTER TABLE "PushSubscription" DROP COLUMN "createdAt",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "createdAt",
DROP COLUMN "name",
DROP COLUMN "passwordHash",
DROP COLUMN "profilePhoto",
DROP COLUMN "updatedAt",
DROP COLUMN "workHistory",
ADD COLUMN     "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "full_name" TEXT,
ADD COLUMN     "password_hash" TEXT NOT NULL,
ADD COLUMN     "profile_photo_path" TEXT NOT NULL DEFAULT 'default-profile-photo.png',
ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "work_history" TEXT DEFAULT '',
ALTER COLUMN "skills" DROP NOT NULL;
