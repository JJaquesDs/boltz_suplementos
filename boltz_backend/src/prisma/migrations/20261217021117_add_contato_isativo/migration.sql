/*
  Warnings:

  - Added the required column `contato` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "contato" TEXT NOT NULL,
ADD COLUMN     "isAtivo" BOOLEAN NOT NULL DEFAULT true;
