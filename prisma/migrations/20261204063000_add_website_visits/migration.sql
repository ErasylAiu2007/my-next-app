CREATE TABLE "WebsiteVisit" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "visitorHash" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "WebsiteVisit_createdAt_idx" ON "WebsiteVisit"("createdAt");
CREATE INDEX "WebsiteVisit_visitorHash_createdAt_idx" ON "WebsiteVisit"("visitorHash", "createdAt");
