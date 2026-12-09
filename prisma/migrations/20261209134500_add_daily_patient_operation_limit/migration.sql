ALTER TABLE `Appointment`
    ADD COLUMN `dailyOperationKey` CHAR(64) NULL;

UPDATE `Appointment` AS appointment
JOIN `Doctor` AS doctor ON doctor.`id` = appointment.`doctorId`
SET appointment.`dailyOperationKey` = SHA2(
    CONCAT(
        appointment.`patientId`,
        '|',
        doctor.`specialty`,
        '|',
        DATE_FORMAT(appointment.`startsAt`, '%Y-%m-%d')
    ),
    256
)
WHERE appointment.`status` = 'SCHEDULED';

CREATE UNIQUE INDEX `Appointment_dailyOperationKey_key`
    ON `Appointment`(`dailyOperationKey`);
