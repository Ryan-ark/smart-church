import { asc, eq, inArray } from 'drizzle-orm';

import { getDb } from '$server/db/client';
import {
	churchPermissions,
	churchRolePermissions,
	churchRoles,
	churchUserRoles,
	users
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
	},

	async listPermissions() {
		const db = getDb();

		return db
			.select({
				id: churchPermissions.id,
				key: churchPermissions.key,
				description: churchPermissions.description,
				category: churchPermissions.category
			})
			.from(churchPermissions)
			.orderBy(asc(churchPermissions.category), asc(churchPermissions.key));
	},

	async findRoleById(roleId: string) {
		const db = getDb();

		return db.query.churchRoles.findFirst({
			where: eq(churchRoles.id, roleId)
		});
	},

	async findRoleBySlug(slug: string) {
		const db = getDb();

		return db.query.churchRoles.findFirst({
			where: eq(churchRoles.slug, slug)
		});
	},

	async createRole(input: {
		name: string;
		slug: string;
		description: string;
		isSystemRole: boolean;
	}) {
		const db = getDb();
		const [created] = await db
			.insert(churchRoles)
			.values({
				name: input.name,
				slug: input.slug,
				description: input.description || null,
				isSystemRole: input.isSystemRole,
				updatedAt: new Date()
			})
			.returning();

		return created ?? null;
	},

	async updateRoleMetadata(
		roleId: string,
		input: {
			name: string;
			slug: string;
			description: string;
		}
	) {
		const db = getDb();
		const [updated] = await db
			.update(churchRoles)
			.set({
				name: input.name,
				slug: input.slug,
				description: input.description || null,
				updatedAt: new Date()
			})
			.where(eq(churchRoles.id, roleId))
			.returning();

		return updated ?? null;
	},

	async replaceRolePermissions(roleId: string, permissionKeys: string[]) {
		const db = getDb();
		const uniquePermissionKeys = [...new Set(permissionKeys)];
		const permissions =
			uniquePermissionKeys.length === 0
				? []
				: await db
						.select({
							id: churchPermissions.id
						})
						.from(churchPermissions)
						.where(inArray(churchPermissions.key, uniquePermissionKeys));

		await db.transaction(async (tx) => {
			await tx
				.delete(churchRolePermissions)
				.where(eq(churchRolePermissions.roleId, roleId));

			if (permissions.length === 0) {
				return;
			}

			await tx.insert(churchRolePermissions).values(
				permissions.map((permission) => ({
					roleId,
					permissionId: permission.id
				}))
			);
		});
	},

	async deleteRole(roleId: string) {
		const db = getDb();

		await db.delete(churchRoles).where(eq(churchRoles.id, roleId));
	},

	async findUserById(userId: string) {
		const db = getDb();

		return db.query.users.findFirst({
			where: eq(users.id, userId)
		});
	},

	async listUsersWithRoles() {
		const db = getDb();

		return db
			.select({
				userId: users.id,
				name: users.name,
				email: users.email,
				banned: users.banned,
				authRole: users.role,
				roleId: churchRoles.id,
				roleName: churchRoles.name,
				roleSlug: churchRoles.slug,
				roleIsSystem: churchRoles.isSystemRole
			})
			.from(users)
			.leftJoin(churchUserRoles, eq(churchUserRoles.userId, users.id))
			.leftJoin(churchRoles, eq(churchRoles.id, churchUserRoles.roleId))
			.orderBy(asc(users.name), asc(churchRoles.name));
	},

	async replaceUserRoles(userId: string, roleId: string) {
		const db = getDb();

		await db.transaction(async (tx) => {
			await tx.delete(churchUserRoles).where(eq(churchUserRoles.userId, userId));
			await tx.insert(churchUserRoles).values({
				userId,
				roleId
			});
		});
	},

	async updateUserCompatibilityRole(userId: string, role: string) {
		const db = getDb();

		await db.update(users).set({ role }).where(eq(users.id, userId));
	}
};
