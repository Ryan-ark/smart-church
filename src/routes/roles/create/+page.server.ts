import { fail, redirect } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import { getActor, requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { getHttpErrorDetails } from '$server/shared/errors/http-error-map';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const canManage = await accessControlService.userHasPermission(
		actor.userId,
		actor.role,
		'manage_roles'
	);

	if (!canManage) {
		throw redirect(303, '/roles');
	}

	return {
		permissionGroups: await accessControlService.listPermissionGroups()
	};
};

export const actions: Actions = {
	createRole: async (event) => {
		const actor = getActor(event);

		if (!actor) {
			return fail(401, {
				intent: 'create-role',
				message: 'You must be signed in to create church roles.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			name: String(formData.get('name') ?? ''),
			slug: String(formData.get('slug') ?? ''),
			description: String(formData.get('description') ?? ''),
			permissions: formData.getAll('permissions').map(String)
		};

		let roleId = '';

		try {
			const role = await accessControlService.createRole(actor, values);
			roleId = role.id;
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'create-role',
				form: values,
				errors:
					(details.details?.fieldErrors as
						| Record<string, string[] | undefined>
						| undefined) ?? {},
				message: details.message
			});
		}

		throw redirect(303, `/roles/${roleId}/edit?created=1`);
	}
};
