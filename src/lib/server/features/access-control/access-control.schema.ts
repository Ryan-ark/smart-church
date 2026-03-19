import { z } from 'zod';

import { churchPermissionKeys } from '$server/auth/permissions';

export const permissionKeySchema = z.enum(churchPermissionKeys);

export const createRoleSchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, 'Role name must be at least 2 characters.')
		.max(80, 'Role name must be 80 characters or fewer.'),
	slug: z
		.string()
		.trim()
		.min(2, 'Role slug must be at least 2 characters.')
		.max(80, 'Role slug must be 80 characters or fewer.')
		.regex(
			/^[a-z0-9]+(?:-[a-z0-9]+)*$/,
			'Role slug must use lowercase letters, numbers, and hyphens only.'
		),
	description: z
		.string()
		.trim()
		.max(240, 'Description must be 240 characters or fewer.')
		.default(''),
	permissions: z
		.array(permissionKeySchema)
		.min(1, 'Select at least one permission for this role.')
});

export const updateRoleSchema = createRoleSchema.extend({
	roleId: z.uuid('Role id is invalid.')
});

export const assignUserRoleSchema = z.object({
	userId: z.string().trim().min(1, 'User id is required.'),
	roleId: z.uuid('Role id is invalid.')
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type AssignUserRoleInput = z.infer<typeof assignUserRoleSchema>;
