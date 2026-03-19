import { z } from 'zod';

export const createLivestreamSchema = z.object({
	title: z.string().trim().min(2, 'Title must be at least 2 characters.').max(120),
	description: z.string().trim().max(500).default(''),
	providerType: z.enum(['youtube', 'facebook', 'custom']),
	embedUrl: z.url('Enter a valid embed URL.').trim()
});

export const updateLivestreamStatusSchema = z.object({
	sessionId: z.uuid(),
	status: z.enum(['draft', 'live', 'ended'])
});
