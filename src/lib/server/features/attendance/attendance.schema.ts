import { z } from 'zod';

export const attendanceStatuses = ['present', 'late', 'absent'] as const;
export const attendanceSources = ['qr_scan', 'manual', 'import'] as const;

export const recordQrAttendanceSchema = z.object({
	eventId: z.uuid('Select a valid event.'),
	qrValue: z.string().trim().min(1, 'QR value is required.')
});

export const recordManualAttendanceSchema = z.object({
	eventId: z.uuid('Select a valid event.'),
	memberId: z.uuid('Select a valid member.'),
	status: z.enum(attendanceStatuses).default('present'),
	notes: z
		.string()
		.trim()
		.max(500, 'Notes must be 500 characters or fewer.')
		.default('')
});

export const attendanceLogFiltersSchema = z.object({
	eventId: z.uuid().optional(),
	status: z.enum(attendanceStatuses).optional(),
	source: z.enum(attendanceSources).optional(),
	search: z.string().trim().max(120).optional(),
	dateFrom: z.string().trim().optional(),
	dateTo: z.string().trim().optional()
});

export type RecordQrAttendanceInput = z.infer<typeof recordQrAttendanceSchema>;
export type RecordManualAttendanceInput = z.infer<
	typeof recordManualAttendanceSchema
>;
export type AttendanceLogFilters = z.infer<typeof attendanceLogFiltersSchema>;
