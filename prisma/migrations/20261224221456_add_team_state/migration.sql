-- CreateTable
CREATE TABLE "team_state" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "at" DOUBLE PRECISION NOT NULL,
    "data" JSONB NOT NULL,

    CONSTRAINT "team_state_pkey" PRIMARY KEY ("id")
);
