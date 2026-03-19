import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const churchSettings = pgTable('church_settings', {
	id: uuid('id').defaultRandom().primaryKey(),
	churchName: text('church_name').notNull(),
	logoUrl: text('logo_url'),
	primaryColor: text('primary_color').notNull(),
	secondaryColor: text('secondary_color').notNull(),
	timezone: text('timezone').notNull(),
	attendanceQrExpiryPolicy: text('attendance_qr_expiry_policy')
		.default('static')
		.notNull(),
	defaultEventType: text('default_event_type').default('mass').notNull(),
	updatedAt: timestamp('updated_at', { withTimezone: true })
		.defaultNow()
		.notNull()
});
