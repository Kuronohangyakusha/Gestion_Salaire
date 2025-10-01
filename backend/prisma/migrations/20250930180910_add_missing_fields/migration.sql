/*
  Warnings:

  - You are about to drop the column `satut` on the `Employe` table. All the data in the column will be lost.
  - Added the required column `statut` to the `Employe` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Employe` DROP COLUMN `satut`,
    ADD COLUMN `statut` BOOLEAN NOT NULL;
