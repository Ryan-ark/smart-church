import {
	appRoles,
	churchPermissionKeys,
	getDefaultRolePermissions,
	hasChurchPermission,
	type AuthActor,
	type AppRole,
	type ChurchPermissionKey
} from '$server/auth/permissions';
import {
	AuthorizationError,
	ConflictError,
	NotFoundError,
	ValidationError
} from '$server/shared/errors/app-error';

import { accessControlRepository } from './access-control.repository';
import {
	assignUserRoleSchema,
	createRoleSchema,
	updateRoleSchema
} from './access-control.schema';

import type {
	PermissionCatalogGroup,
	PermissionCatalogItem,
	PermissionState,
	RoleSummary,
	UserRoleAssignmentSummary
} from './access-control.types';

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

	async listPermissionCatalog(): Promise<PermissionCatalogItem[]> {
		const rows = await accessControlRepository.listPermissions();

		return rows.map((row) => ({
			key: row.key as ChurchPermissionKey,
			description: row.description,
			category: row.category
		}));
	},

	async listPermissionGroups(): Promise<PermissionCatalogGroup[]> {
		const permissions = await this.listPermissionCatalog();
		const grouped = new Map<string, PermissionCatalogGroup>();

		for (const permission of permissions) {
			const existing =
				grouped.get(permission.category) ??
				({
					category: permission.category,
					label: permission.category
						.split('_')
						.map((value) => value.charAt(0).toUpperCase() + value.slice(1))
						.join(' '),
					permissions: []
				} satisfies PermissionCatalogGroup);

			existing.permissions.push(permission);
			grouped.set(permission.category, existing);
		}

		return [...grouped.values()];
	},

	async getRole(roleId: string) {
		const roles = await this.listRoles();
		const role = roles.find((entry) => entry.id === roleId);

		if (!role) {
			throw new NotFoundError('Role not found.', { roleId });
		}

		return role;
	},

	async createRole(actor: AuthActor, input: unknown) {
		const canManage = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_roles'
		);

		if (!canManage) {
			throw new AuthorizationError();
		}

		const parsed = createRoleSchema.safeParse(input);

		if (!parsed.success) {
			throw new ValidationError('Role data is invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		const existing = await accessControlRepository.findRoleBySlug(parsed.data.slug);
		if (existing) {
			throw new ConflictError('That role slug is already in use.', {
				fieldErrors: {
					slug: ['That role slug is already in use.']
				}
			});
		}

		const created = await accessControlRepository.createRole({
			name: parsed.data.name,
			slug: parsed.data.slug,
			description: parsed.data.description,
			isSystemRole: false
		});

		if (!created) {
			throw new ConflictError('Unable to create the role right now.');
		}

		await accessControlRepository.replaceRolePermissions(
			created.id,
			parsed.data.permissions
		);

		return this.getRole(created.id);
	},

	async updateRole(actor: AuthActor, input: unknown) {
		const canManage = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_roles'
		);

		if (!canManage) {
			throw new AuthorizationError();
		}

		const parsed = updateRoleSchema.safeParse(input);

		if (!parsed.success) {
			throw new ValidationError('Role data is invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		const existing = await accessControlRepository.findRoleById(parsed.data.roleId);

		if (!existing) {
			throw new NotFoundError('Role not found.', { roleId: parsed.data.roleId });
		}

		if (existing.isSystemRole && existing.slug !== parsed.data.slug) {
			throw new ValidationError('System role slugs cannot be changed.', {
				fieldErrors: {
					slug: ['System role slugs cannot be changed.']
				}
			});
		}

		const sameSlug = await accessControlRepository.findRoleBySlug(parsed.data.slug);
		if (sameSlug && sameSlug.id !== parsed.data.roleId) {
			throw new ConflictError('That role slug is already in use.', {
				fieldErrors: {
					slug: ['That role slug is already in use.']
				}
			});
		}

		await accessControlRepository.updateRoleMetadata(parsed.data.roleId, {
			name: parsed.data.name,
			slug: parsed.data.slug,
			description: parsed.data.description
		});
		await accessControlRepository.replaceRolePermissions(
			parsed.data.roleId,
			parsed.data.permissions
		);

		return this.getRole(parsed.data.roleId);
	},

	async deleteRole(actor: AuthActor, roleId: string) {
		const canManage = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_roles'
		);

		if (!canManage) {
			throw new AuthorizationError();
		}

		const existing = await accessControlRepository.findRoleById(roleId);

		if (!existing) {
			throw new NotFoundError('Role not found.', { roleId });
		}

		if (existing.isSystemRole) {
			throw new ValidationError('System roles cannot be deleted.', {
				fieldErrors: {
					roleId: ['System roles cannot be deleted.']
				}
			});
		}

		await accessControlRepository.deleteRole(roleId);
	},

	async listUsersWithRoles(actor: AuthActor): Promise<UserRoleAssignmentSummary[]> {
		const canManage = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_users'
		);

		if (!canManage) {
			throw new AuthorizationError();
		}

		const rows = await accessControlRepository.listUsersWithRoles();
		const grouped = new Map<string, UserRoleAssignmentSummary>();

		for (const row of rows) {
			const existing =
				grouped.get(row.userId) ??
				({
					userId: row.userId,
					name: row.name,
					email: row.email,
					banned: Boolean(row.banned),
					authRole: row.authRole,
					assignedRoles: []
				} satisfies UserRoleAssignmentSummary);

			if (row.roleId && row.roleName && row.roleSlug) {
				existing.assignedRoles.push({
					id: row.roleId,
					name: row.roleName,
					slug: row.roleSlug,
					isSystemRole: Boolean(row.roleIsSystem)
				});
			}

			grouped.set(row.userId, existing);
		}

		return [...grouped.values()];
	},

	async assignRoleToUser(actor: AuthActor, input: unknown) {
		const canManage = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_users'
		);

		if (!canManage) {
			throw new AuthorizationError();
		}

		const parsed = assignUserRoleSchema.safeParse(input);

		if (!parsed.success) {
			throw new ValidationError('User role assignment is invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		const [user, role] = await Promise.all([
			accessControlRepository.findUserById(parsed.data.userId),
			accessControlRepository.findRoleById(parsed.data.roleId)
		]);

		if (!user) {
			throw new NotFoundError('User not found.', { userId: parsed.data.userId });
		}

		if (!role) {
			throw new NotFoundError('Role not found.', { roleId: parsed.data.roleId });
		}

		await accessControlRepository.replaceUserRoles(parsed.data.userId, parsed.data.roleId);
		await accessControlRepository.updateUserCompatibilityRole(
			parsed.data.userId,
			getCompatibilityRole(role.slug)
		);

		return {
			userId: parsed.data.userId,
			roleId: parsed.data.roleId
		};
	},

	async getRolePermissionsBySlug(roleSlug: string) {
		return accessControlRepository.listPermissionKeysByRoleSlug(roleSlug);
	}
};

function getCompatibilityRole(roleSlug: string): AppRole {
	return appRoles.includes(roleSlug as AppRole) ? (roleSlug as AppRole) : 'viewer';
}
