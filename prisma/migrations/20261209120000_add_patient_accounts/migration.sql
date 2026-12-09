ALTER TABLE `User`
    MODIFY `role` ENUM('RECEPTIONIST', 'DOCTOR', 'PATIENT') NOT NULL;

ALTER TABLE `Patient`
    ADD COLUMN `userId` INTEGER NULL;

CREATE UNIQUE INDEX `Patient_userId_key` ON `Patient`(`userId`);

ALTER TABLE `Patient`
    ADD CONSTRAINT `Patient_userId_fkey`
    FOREIGN KEY (`userId`) REFERENCES `User`(`id`)
    ON DELETE SET NULL ON UPDATE CASCADE;
