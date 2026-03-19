import type { LayoutServerLoad } from './$types';

import { accessControlService } from '$server/features/access-control/access-control.service';
import {
	canCreateProjects,
	canManageUsers,
	normalizeRole
} from '$server/auth/permissions';

export const load: LayoutServerLoad = async ({ locals }) => {
	const role = normalizeRole(locals.user?.role);
	const permissionState = locals.isAuthenticated
		? await accessControlService.getResolvedPermissionState(locals.user?.id ?? null, role)
		: await accessControlService.getResolvedPermissionState(null, role);

	return {
		auth: {
			user: locals.user,
			session: locals.session,
			isAuthenticated: locals.isAuthenticated,
			role,
			permissions: {
				canCreateProjects: locals.isAuthenticated
					? canCreateProjects(role)
					: false,
				canManageUsers: locals.isAuthenticated ? canManageUsers(role) : false,
				...permissionState
			}
		}
	};
};
