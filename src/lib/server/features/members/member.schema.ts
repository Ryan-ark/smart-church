import { z } from 'zod';

export const memberIdSchema = z.uuid();

export const memberStatuses = ['active', 'inactive', 'visitor'] as const;
export const memberGenders = ['male', 'female', 'prefer_not_to_say'] as const;

export const createMemberSchema = z.object({
	firstName: z
		.string()
		.trim()
		.min(2, 'First name must be at least 2 characters.')
		.max(80),
	middleName: z.string().trim().max(80).default(''),
	lastName: z
		.string()
		.trim()
		.min(2, 'Last name must be at least 2 characters.')
		.max(80),
	suffix: z.string().trim().max(40).default(''),
	email: z.email('Enter a valid email address.').trim().toLowerCase().or(z.literal('')).default(''),
	phone: z.string().trim().max(30).default(''),
	address: z.string().trim().max(240).default(''),
	gender: z.enum(memberGenders).default('prefer_not_to_say'),
	membershipStatus: z.enum(memberStatuses).default('active'),
	ministryId: z.uuid().or(z.literal('')).default(''),
	notes: z.string().trim().max(500).default('')
});

export type CreateMemberInput = z.infer<typeof createMemberSchema>;
