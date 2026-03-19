import {
	boolean,
	index,
	pgTable,
	primaryKey,
	text,
	timestamp,
	uuid
} from 'drizzle-orm/pg-core';

import { users } from './auth';

export const churchRoles = pgTable(
	'church_roles',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		name: text('name').notNull(),
		slug: text('slug').notNull().unique(),
		description: text('description'),
		isSystemRole: boolean('is_system_role').default(true).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true })
			.defaultNow()
			.notNull(),
		updatedAt: timestamp('updated_at', { withTimezone: true })
			.defaultNow()
			.notNull()
	},
	(table) => [index('church_roles_slug_idx').on(table.slug)]
);

export const churchPermissions = pgTable(
	'church_permissions',
	{
		id: uuid('id').defaultRandom().primaryKey(),
		key: text('key').notNull().unique(),
		description: text('description').notNull(),
		category: text('category').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true })
			.defaultNow()
			.notNull()
	},
	(table) => [
		index('church_permissions_key_idx').on(table.key),
		index('church_permissions_category_idx').on(table.category)
	]
);

export const churchRolePermissions = pgTable(
	'church_role_permissions',
	{
		roleId: uuid('role_id')
			.notNull()
			.references(() => churchRoles.id, { onDelete: 'cascade' }),
		permissionId: uuid('permission_id')
			.notNull()
			.references(() => churchPermissions.id, { onDelete: 'cascade' }),
		createdAt: timestamp('created_at', { withTimezone: true })
			.defaultNow()
			.notNull()
	},
	(table) => [
		primaryKey({
			columns: [table.roleId, table.permissionId],
			name: 'church_role_permissions_pk'
		}),
		index('church_role_permissions_permission_idx').on(table.permissionId)
	]
);

export const churchUserRoles = pgTable(
	'church_user_roles',
	{
		userId: text('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		roleId: uuid('role_id')
			.notNull()
			.references(() => churchRoles.id, { onDelete: 'cascade' }),
		assignedAt: timestamp('assigned_at', { withTimezone: true })
			.defaultNow()
			.notNull()
	},
	(table) => [
		primaryKey({
			columns: [table.userId, table.roleId],
			name: 'church_user_roles_pk'
		}),
		index('church_user_roles_role_idx').on(table.roleId)
	]
);
