import type { ChurchPermissionKey } from '$server/auth/permissions';

export type PermissionState = Record<ChurchPermissionKey, boolean>;

export type RoleSummary = {
	id: string;
	name: string;
	slug: string;
	description: string | null;
	isSystemRole: boolean;
	permissions: ChurchPermissionKey[];
};

export type PermissionCatalogItem = {
	key: ChurchPermissionKey;
	description: string;
	category: string;
};

export type PermissionCatalogGroup = {
	category: string;
	label: string;
	permissions: PermissionCatalogItem[];
};

export type UserRoleSummary = {
	id: string;
	name: string;
	slug: string;
	isSystemRole: boolean;
};

export type UserRoleAssignmentSummary = {
	userId: string;
	name: string;
	email: string;
	banned: boolean;
	authRole: string | null;
	assignedRoles: UserRoleSummary[];
};
