/*
  Warnings:

  - Added the required column `content` to the `SafetyDocument` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_SafetyDocument" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "docType" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "revisionNo" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_SafetyDocument" ("createdAt", "docType", "fileUrl", "id", "isActive", "revisionNo", "title") SELECT "createdAt", "docType", "fileUrl", "id", "isActive", "revisionNo", "title" FROM "SafetyDocument";
DROP TABLE "SafetyDocument";
ALTER TABLE "new_SafetyDocument" RENAME TO "SafetyDocument";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
