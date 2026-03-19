import { z } from 'zod';

export const churchEventTypes = [
	'mass',
	'worship_service',
	'prayer_meeting',
	'youth_event',
	'special_event'
] as const;

export const attendanceModes = [
	'qr_only',
	'manual_only',
	'qr_and_manual'
] as const;

export const createEventSchema = z.object({
	title: z
		.string()
		.trim()
		.min(2, 'Title must be at least 2 characters.')
		.max(120),
	description: z
		.string()
		.trim()
		.max(500, 'Description must be 500 characters or fewer.')
		.default(''),
	eventType: z.enum(churchEventTypes),
	eventDate: z.string().min(1, 'Event date is required.'),
	location: z.string().trim().max(160).default(''),
	attendanceMode: z.enum(attendanceModes).default('qr_and_manual')
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export const updateEventSchema = createEventSchema.extend({
	eventId: z.uuid('Event id is invalid.')
});
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
