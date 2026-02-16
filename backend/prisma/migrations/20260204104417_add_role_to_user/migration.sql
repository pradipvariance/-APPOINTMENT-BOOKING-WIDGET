/*
  Warnings:

  - Added the required column `patient_email` to the `appointments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `patient_name` to the `appointments` table without a default value. This is not possible if the table is not empty.
  - Added the required column `patient_phone` to the `appointments` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "appointments" ADD COLUMN     "patient_email" TEXT NOT NULL,
ADD COLUMN     "patient_name" TEXT NOT NULL,
ADD COLUMN     "patient_phone" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'user',
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
