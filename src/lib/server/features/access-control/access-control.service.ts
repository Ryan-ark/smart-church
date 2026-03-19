import {
	churchPermissionKeys,
	getDefaultRolePermissions,
	hasChurchPermission,
	type AppRole,
	type ChurchPermissionKey
} from '$server/auth/permissions';

import { accessControlRepository } from './access-control.repository';

import type { PermissionState, RoleSummary } from './access-control.types';

function createPermissionState(keys: Iterable<ChurchPermissionKey>): PermissionState {
	const active = new Set(keys);

	return Object.fromEntries(
		churchPermissionKeys.map((key) => [key, active.has(key)])
	) as PermissionState;
}

export const accessControlService = {
	async getResolvedPermissionState(userId: string | null, fallbackRole: AppRole) {
		const defaultKeys = getDefaultRolePermissions(fallbackRole);

		if (!userId) {
			return createPermissionState(defaultKeys);
		}

		const databaseKeys = await accessControlRepository.listPermissionKeysForUser(
			userId
		);

		if (databaseKeys.length === 0) {
			return createPermissionState(defaultKeys);
		}

		return createPermissionState(databaseKeys as ChurchPermissionKey[]);
	},

	async userHasPermission(
		userId: string | null,
		fallbackRole: AppRole,
		permission: ChurchPermissionKey
	) {
		if (!userId) {
			return false;
		}

		const databaseKeys = await accessControlRepository.listPermissionKeysForUser(
			userId
		);

		if (databaseKeys.length === 0) {
			return hasChurchPermission(fallbackRole, permission);
		}

		return databaseKeys.includes(permission);
	},

	async listRoles(): Promise<RoleSummary[]> {
		const rows = await accessControlRepository.listRolesWithPermissions();
		const grouped = new Map<string, RoleSummary>();

		for (const row of rows) {
			const existing =
				grouped.get(row.roleId) ??
				({
					id: row.roleId,
					name: row.roleName,
					slug: row.roleSlug,
					description: row.roleDescription,
					isSystemRole: row.roleIsSystem,
					permissions: []
				} satisfies RoleSummary);

			if (row.permissionKey && !existing.permissions.includes(row.permissionKey as ChurchPermissionKey)) {
				existing.permissions.push(row.permissionKey as ChurchPermissionKey);
			}

			grouped.set(row.roleId, existing);
		}

		return [...grouped.values()];
	},

	async getRolePermissionsBySlug(roleSlug: string) {
		return accessControlRepository.listPermissionKeysByRoleSlug(roleSlug);
	}
};
