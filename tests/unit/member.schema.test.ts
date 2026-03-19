import { describe, expect, it } from 'vitest';

import { createMemberSchema } from '../../src/lib/server/features/members/member.schema';

describe('member schema', () => {
	it('accepts valid member input', () => {
		const result = createMemberSchema.safeParse({
			firstName: 'Maria',
			middleName: '',
			lastName: 'Santos',
			suffix: '',
			email: 'maria@example.com',
			phone: '+63 900 000 0001',
			address: 'Manila',
			gender: 'female',
			membershipStatus: 'active',
			ministryId: '',
			notes: 'Choir member'
		});

		expect(result.success).toBe(true);
	});

	it('rejects too-short names', () => {
		const result = createMemberSchema.safeParse({
			firstName: 'M',
			lastName: 'S',
			email: '',
			phone: '',
			address: '',
			gender: 'female',
			membershipStatus: 'active',
			ministryId: '',
			notes: ''
		});

		expect(result.success).toBe(false);
	});
});
