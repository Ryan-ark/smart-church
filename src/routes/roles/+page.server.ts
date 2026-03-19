import type { PageServerLoad } from './$types';

import { error } from '@sveltejs/kit';

import { requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const [canView, canManage] = await Promise.all([
		accessControlService.userHasPermission(actor.userId, actor.role, 'view_roles'),
		accessControlService.userHasPermission(actor.userId, actor.role, 'manage_roles')
	]);

	if (!canView) {
		throw error(403, 'You do not have permission to view church roles.');
	}

	return {
		roles: await accessControlService.listRoles(),
		canManageRoles: canManage
	};
};
