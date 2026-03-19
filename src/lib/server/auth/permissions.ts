import { createAccessControl } from 'better-auth/plugins/access';
import { adminAc, defaultStatements } from 'better-auth/plugins/admin/access';

export const appRoles = ['admin', 'staff', 'scanner', 'viewer'] as const;

export type AppRole = (typeof appRoles)[number];

export type AuthActor = {
	userId: string;
	role: AppRole;
	email: string;
	name: string;
};

export const churchPermissionKeys = [
	'view_dashboard',
	'view_members',
	'create_members',
	'edit_members',
	'delete_members',
	'view_member_qr',
	'generate_qr',
	'scan_qr',
	'view_attendance',
	'manage_attendance',
	'view_livestream',
	'manage_livestream',
	'view_roles',
	'manage_roles',
	'manage_settings',
	'manage_users'
] as const;

export type ChurchPermissionKey = (typeof churchPermissionKeys)[number];

const statement = {
	...defaultStatements
} as const;

export const adminAccessControl = createAccessControl(statement);

export const adminRole = adminAccessControl.newRole({
	...adminAc.statements
});

export const staffRole = adminAccessControl.newRole({
	user: [],
	session: []
});

export const scannerRole = adminAccessControl.newRole({
	user: [],
	session: []
});

export const viewerRole = adminAccessControl.newRole({
	user: [],
	session: []
});

export const adminRoles = {
	admin: adminRole,
	staff: staffRole,
	scanner: scannerRole,
	viewer: viewerRole
} as const;

const rolePermissionMap: Record<AppRole, readonly ChurchPermissionKey[]> = {
	admin: churchPermissionKeys,
	staff: [
		'view_dashboard',
		'view_members',
		'create_members',
		'edit_members',
		'view_member_qr',
		'generate_qr',
		'view_attendance',
		'manage_attendance',
		'view_livestream'
	],
	scanner: [
		'view_dashboard',
		'view_members',
		'view_member_qr',
		'scan_qr',
		'view_attendance',
		'view_livestream'
	],
	viewer: ['view_dashboard', 'view_livestream']
};

export function normalizeRole(role: string | null | undefined): AppRole {
	const rawRoles = String(role ?? 'viewer')
		.split(',')
		.map((value) => value.trim().toLowerCase())
		.filter(Boolean);

	if (rawRoles.includes('admin')) {
		return 'admin';
	}

	if (rawRoles.includes('staff') || rawRoles.includes('manager')) {
		return 'staff';
	}

	if (rawRoles.includes('scanner')) {
		return 'scanner';
	}

	return 'viewer';
}

export function getDefaultRolePermissions(role: AppRole) {
	return [...rolePermissionMap[role]];
}

export function hasChurchPermission(
	role: AppRole,
	permission: ChurchPermissionKey
) {
	return rolePermissionMap[role].includes(permission);
}

export function canManageUsers(role: AppRole) {
	return hasChurchPermission(role, 'manage_users');
}

export function canCreateProjects(role: AppRole) {
	return role === 'admin' || role === 'staff';
}

export function canEditProjects(role: AppRole) {
	return role === 'admin' || role === 'staff';
}

export function canDeleteProjects(role: AppRole) {
	return role === 'admin';
}

export function canManageTasks(role: AppRole) {
	return role === 'admin' || role === 'staff';
}

export function canReadProjects(role: AppRole) {
	return role === 'admin' || role === 'staff' || role === 'viewer';
}
