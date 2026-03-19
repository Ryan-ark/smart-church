import { z } from 'zod';

export const recordQrAttendanceSchema = z.object({
	eventId: z.uuid('Select a valid event.'),
	qrValue: z.string().trim().min(1, 'QR value is required.')
});

export type RecordQrAttendanceInput = z.infer<typeof recordQrAttendanceSchema>;
