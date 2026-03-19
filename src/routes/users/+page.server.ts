import { error, fail } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import {
	createManagedUserSchema,
	updateManagedUserChurchRoleSchema
} from '$server/auth/auth.schema';
import { auth } from '$server/auth/auth';
import { getActor, requireAuth } from '$server/auth/guards';
import { appRoles } from '$server/auth/permissions';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { getHttpErrorDetails } from '$server/shared/errors/http-error-map';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const canManage = await accessControlService.userHasPermission(
		actor.userId,
		actor.role,
		'manage_users'
	);

	if (!canManage) {
		throw error(403, 'You do not have permission to manage church users.');
	}

	const [roles, users] = await Promise.all([
		accessControlService.listRoles(),
		accessControlService.listUsersWithRoles(actor)
	]);

	return {
		compatibilityRoles: appRoles,
		roles,
		users
	};
};

export const actions: Actions = {
	createUser: async (event) => {
		const actor = getActor(event);

		if (!actor) {
			return fail(401, {
				intent: 'create-user',
				message: 'You must be signed in to create accounts.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			name: String(formData.get('name') ?? ''),
			email: String(formData.get('email') ?? ''),
			password: String(formData.get('password') ?? ''),
			roleId: String(formData.get('roleId') ?? '')
		};

		const parsed = createManagedUserSchema.safeParse(values);

		if (!parsed.success) {
			return fail(400, {
				intent: 'create-user',
				form: values,
				errors: parsed.error.flatten().fieldErrors,
				message: 'User details are invalid.'
			});
		}

		try {
			const role = await accessControlService.getRole(parsed.data.roleId);
			const compatibilityRole = (
				appRoles.includes(role.slug as (typeof appRoles)[number])
					? role.slug
					: 'viewer'
			) as (typeof appRoles)[number];

			await auth.api.createUser({
				body: {
					name: parsed.data.name,
					email: parsed.data.email,
					password: parsed.data.password,
					role: compatibilityRole
				}
			});

			const createdUsers = await auth.api.listUsers({
				query: {
					limit: 100,
					sortBy: 'createdAt',
					sortDirection: 'desc'
				}
			});
			const createdUser = createdUsers.users.find(
				(user) => user.email.toLowerCase() === parsed.data.email
			);

			if (!createdUser) {
				return fail(400, {
					intent: 'create-user',
					form: values,
					errors: {},
					message:
						'The account was created, but its church role could not be assigned automatically.'
				});
			}

			await accessControlService.assignRoleToUser(actor, {
				userId: createdUser.id,
				roleId: parsed.data.roleId
			});

			return {
				success: true,
				intent: 'create-user'
			};
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'create-user',
				form: values,
				errors:
					(details.details?.fieldErrors as
						| Record<string, string[] | undefined>
						| undefined) ?? {},
				message:
					details.message === 'An unexpected server error occurred.'
						? 'Unable to create the user. The email may already exist.'
						: details.message
			});
		}
	},

	updateRole: async (event) => {
		const actor = getActor(event);

		if (!actor) {
			return fail(401, {
				intent: 'update-role',
				message: 'You must be signed in to update church roles.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			userId: String(formData.get('userId') ?? ''),
			roleId: String(formData.get('roleId') ?? '')
		};

		const parsed = updateManagedUserChurchRoleSchema.safeParse(values);

		if (!parsed.success) {
			return fail(400, {
				intent: 'update-role',
				userId: values.userId,
				form: values,
				errors: parsed.error.flatten().fieldErrors,
				message: 'Role update is invalid.'
			});
		}

		try {
			await accessControlService.assignRoleToUser(actor, parsed.data);

			return {
				success: true,
				intent: 'update-role',
				userId: parsed.data.userId
			};
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'update-role',
				userId: values.userId,
				form: values,
				errors:
					(details.details?.fieldErrors as
						| Record<string, string[] | undefined>
						| undefined) ?? {},
				message: details.message
			});
		}
	}
};
