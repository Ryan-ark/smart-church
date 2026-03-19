import { z } from 'zod';

export const createEventSchema = z.object({
	title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(120),
	description: z
		.string()
		.trim()
		.max(500, 'Description must be 500 characters or fewer.')
		.default(''),
	eventType: z.enum([
		'mass',
		'worship_service',
		'prayer_meeting',
		'youth_event',
		'special_event'
	]),
	eventDate: z.string().min(1, 'Event date is required.'),
	location: z.string().trim().max(160).default(''),
	attendanceMode: z.enum(['qr_only', 'manual_only', 'qr_and_manual']).default('qr_and_manual')
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
