-- DropForeignKey
ALTER TABLE "QuizParticipation" DROP CONSTRAINT "QuizParticipation_roomId_fkey";

-- AlterTable
ALTER TABLE "QuizParticipation" ALTER COLUMN "roomId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "QuizParticipation" ADD CONSTRAINT "QuizParticipation_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "Room"("id") ON DELETE SET NULL ON UPDATE CASCADE;
