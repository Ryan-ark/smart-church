import type { PageServerLoad } from './$types';

import { error } from '@sveltejs/kit';

import { requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { churchPermissionKeys } from '$server/auth/permissions';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const canView = await accessControlService.userHasPermission(
		actor.userId,
		actor.role,
		'view_roles'
	);

	if (!canView) {
		throw error(403, 'You do not have permission to view church roles.');
	}

	return {
		roles: await accessControlService.listRoles(),
		permissionKeys: churchPermissionKeys
	};
};
