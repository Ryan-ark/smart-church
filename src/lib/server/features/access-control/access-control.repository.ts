import { asc, eq } from 'drizzle-orm';

import { getDb } from '$server/db/client';
import {
	churchPermissions,
	churchRolePermissions,
	churchRoles,
	churchUserRoles
} from '$server/db/schema';

export const accessControlRepository = {
	async listRolesWithPermissions() {
		const db = getDb();

		const rows = await db
			.select({
				roleId: churchRoles.id,
				roleName: churchRoles.name,
				roleSlug: churchRoles.slug,
				roleDescription: churchRoles.description,
				roleIsSystem: churchRoles.isSystemRole,
				permissionKey: churchPermissions.key
			})
			.from(churchRoles)
			.leftJoin(
				churchRolePermissions,
				eq(churchRolePermissions.roleId, churchRoles.id)
			)
			.leftJoin(
				churchPermissions,
				eq(churchPermissions.id, churchRolePermissions.permissionId)
			)
			.orderBy(asc(churchRoles.name), asc(churchPermissions.key));

		return rows;
	},

	async listPermissionKeysForUser(userId: string) {
		const db = getDb();

		const rows = await db
			.select({
				key: churchPermissions.key
			})
			.from(churchUserRoles)
			.innerJoin(churchRoles, eq(churchRoles.id, churchUserRoles.roleId))
			.innerJoin(
				churchRolePermissions,
				eq(churchRolePermissions.roleId, churchRoles.id)
			)
			.innerJoin(
				churchPermissions,
				eq(churchPermissions.id, churchRolePermissions.permissionId)
			)
			.where(eq(churchUserRoles.userId, userId));

		return rows.map((row) => row.key);
	},

	async listPermissionKeysByRoleSlug(roleSlug: string) {
		const db = getDb();
		const rows = await db
			.select({
				key: churchPermissions.key
			})
			.from(churchRoles)
			.innerJoin(
				churchRolePermissions,
				eq(churchRolePermissions.roleId, churchRoles.id)
			)
			.innerJoin(
				churchPermissions,
				eq(churchPermissions.id, churchRolePermissions.permissionId)
			)
			.where(eq(churchRoles.slug, roleSlug));

		return rows.map((row) => row.key);
	}
};
