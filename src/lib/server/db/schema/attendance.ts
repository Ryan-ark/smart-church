import { index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from './auth';
import { churchEvents } from './church-event';
import { members } from './member';

export const attendanceSourceEnum = pgEnum('attendance_source', [
	'qr_scan',
	'manual',
	'import'
]);

export const attendanceStatusEnum = pgEnum('attendance_status', [
	'present',
	'late',
	'absent'
]);

export const attendanceRecords = pgTable(
	'attendance_records',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		memberId: uuid('member_id')
			.notNull()
			.references(() => members.id, { onDelete: 'cascade' }),
		eventId: uuid('event_id')
			.notNull()
			.references(() => churchEvents.id, { onDelete: 'cascade' }),
		attendanceSource: attendanceSourceEnum('attendance_source')
			.default('qr_scan')
			.notNull(),
		scannedByUserId: text('scanned_by_user_id').references(() => users.id, {
			onDelete: 'set null'
		}),
		scannedAt: timestamp('scanned_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
		status: attendanceStatusEnum('status').default('present').notNull(),
		notes: text('notes'),
		createdAt: timestamp('created_at', { withTimezone: true })
			.defaultNow()
			.notNull()
	},
	(table) => [
		index('attendance_records_member_idx').on(table.memberId),
		index('attendance_records_event_idx').on(table.eventId),
		index('attendance_records_scanned_by_idx').on(table.scannedByUserId)
	]
);
