import { describe, expect, it } from 'vitest';

import {
	getDefaultRolePermissions,
	normalizeRole
} from '../../src/lib/server/auth/permissions';

describe('church permissions', () => {
	it('maps legacy manager accounts to staff', () => {
		expect(normalizeRole('manager')).toBe('staff');
	});

	it('grants scanner-specific permissions', () => {
		const permissions = getDefaultRolePermissions('scanner');

		expect(permissions).toContain('scan_qr');
		expect(permissions).not.toContain('manage_users');
	});
});
