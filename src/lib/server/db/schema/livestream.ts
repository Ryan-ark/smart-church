import { index, pgEnum, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { users } from './auth';

export const livestreamStatusEnum = pgEnum('livestream_status', [
	'draft',
	'live',
	'ended'
]);

export const livestreamProviderEnum = pgEnum('livestream_provider', [
	'youtube',
	'facebook',
	'custom'
]);

export const livestreamSessions = pgTable(
	'livestream_sessions',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		title: text('title').notNull(),
		description: text('description'),
		status: livestreamStatusEnum('status').default('draft').notNull(),
		providerType: livestreamProviderEnum('provider_type')
			.default('youtube')
			.notNull(),
		embedUrl: text('embed_url'),
		streamUrl: text('stream_url'),
		thumbnailUrl: text('thumbnail_url'),
		startedAt: timestamp('started_at', { withTimezone: true }),
		endedAt: timestamp('ended_at', { withTimezone: true }),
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
		index('livestream_sessions_status_idx').on(table.status),
		index('livestream_sessions_started_idx').on(table.startedAt)
	]
);
