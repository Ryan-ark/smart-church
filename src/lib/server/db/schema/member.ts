import { index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { ministries } from './ministry';

export const memberGenderEnum = pgEnum('member_gender', [
	'male',
	'female',
	'prefer_not_to_say'
]);

export const memberStatusEnum = pgEnum('member_status', [
	'active',
	'inactive',
	'visitor'
]);

export const members = pgTable(
	'members',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		memberCode: text('member_code').notNull().unique(),
		firstName: text('first_name').notNull(),
		middleName: text('middle_name'),
		lastName: text('last_name').notNull(),
		suffix: text('suffix'),
		fullNameDisplay: text('full_name_display').notNull(),
		birthDate: timestamp('birth_date', { withTimezone: true }),
		gender: memberGenderEnum('gender').default('prefer_not_to_say').notNull(),
		phone: text('phone'),
		email: text('email'),
		address: text('address'),
		membershipStatus: memberStatusEnum('membership_status')
			.default('active')
			.notNull(),
		ministryId: uuid('ministry_id').references(() => ministries.id, {
			onDelete: 'set null'
		}),
		qrToken: text('qr_token').notNull().unique(),
		notes: text('notes'),
		photoUrl: text('photo_url'),
		createdAt: timestamp('created_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.notNull()
	},
	(table) => [
		index('members_code_idx').on(table.memberCode),
		index('members_last_name_idx').on(table.lastName),
		index('members_ministry_idx').on(table.ministryId),
		index('members_status_idx').on(table.membershipStatus)
	]
);
