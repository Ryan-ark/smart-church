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
