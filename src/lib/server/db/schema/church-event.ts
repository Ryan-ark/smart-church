import { index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from './auth';

export const churchEventTypeEnum = pgEnum('church_event_type', [
	'mass',
	'worship_service',
	'prayer_meeting',
	'youth_event',
	'special_event'
]);

export const attendanceModeEnum = pgEnum('attendance_mode', [
	'qr_only',
	'manual_only',
	'qr_and_manual'
]);

export const churchEvents = pgTable(
	'church_events',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		title: text('title').notNull(),
		description: text('description'),
		eventType: churchEventTypeEnum('event_type').default('mass').notNull(),
		eventDate: timestamp('event_date', { withTimezone: true }).notNull(),
		startTime: timestamp('start_time', { withTimezone: true }),
		endTime: timestamp('end_time', { withTimezone: true }),
		attendanceMode: attendanceModeEnum('attendance_mode')
			.default('qr_and_manual')
			.notNull(),
		qrWindowStart: timestamp('qr_window_start', { withTimezone: true }),
		qrWindowEnd: timestamp('qr_window_end', { withTimezone: true }),
		location: text('location'),
		createdByUserId: text('created_by_user_id').references(() => users.id, {
			onDelete: 'set null'
		}),
		createdAt: timestamp('created_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.notNull()
	},
	(table) => [
		index('church_events_date_idx').on(table.eventDate),
		index('church_events_type_idx').on(table.eventType),
		index('church_events_created_by_idx').on(table.createdByUserId)
	]
);
