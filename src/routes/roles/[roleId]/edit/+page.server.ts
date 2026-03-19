import { error, fail, redirect } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import { getActor, requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { getHttpErrorDetails } from '$server/shared/errors/http-error-map';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const [canView, canManage] = await Promise.all([
		accessControlService.userHasPermission(actor.userId, actor.role, 'view_roles'),
		accessControlService.userHasPermission(actor.userId, actor.role, 'manage_roles')
	]);

	if (!canView) {
		throw error(403, 'You do not have permission to view church roles.');
	}

	let role;

	try {
		role = await accessControlService.getRole(event.params.roleId);
	} catch (caught) {
		const details = getHttpErrorDetails(caught);
		throw error(details.status, details.message);
	}

	const [permissionGroups, users] = await Promise.all([
		accessControlService.listPermissionGroups(),
		canManage ? accessControlService.listUsersWithRoles(actor) : Promise.resolve([])
	]);

	return {
		role,
		permissionGroups,
		canManageRoles: canManage,
		roleUsers: users.filter((user) =>
			user.assignedRoles.some((assignedRole) => assignedRole.id === role.id)
		)
	};
};

export const actions: Actions = {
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
			roleId: event.params.roleId,
			name: String(formData.get('name') ?? ''),
			slug: String(formData.get('slug') ?? ''),
			description: String(formData.get('description') ?? ''),
			permissions: formData.getAll('permissions').map(String)
		};

		try {
			await accessControlService.updateRole(actor, values);
			return {
				success: true,
				intent: 'update-role'
			};
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'update-role',
				form: values,
				errors:
					(details.details?.fieldErrors as
						| Record<string, string[] | undefined>
						| undefined) ?? {},
				message: details.message
			});
		}
	},

	deleteRole: async (event) => {
		const actor = getActor(event);

		if (!actor) {
			return fail(401, {
				intent: 'delete-role',
				message: 'You must be signed in to delete church roles.'
			});
		}

		try {
			await accessControlService.deleteRole(actor, event.params.roleId);
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'delete-role',
				errors:
					(details.details?.fieldErrors as
						| Record<string, string[] | undefined>
						| undefined) ?? {},
				message: details.message
			});
		}

		throw redirect(303, '/roles?deleted=1');
	}
};
