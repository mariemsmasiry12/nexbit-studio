-- AlterTable
ALTER TABLE "projects" ADD COLUMN     "content_status" TEXT NOT NULL DEFAULT 'draft',
ADD COLUMN     "platform" TEXT,
ADD COLUMN     "scheduled_at" TIMESTAMPTZ(3);
