import { relations } from 'drizzle-orm';

import { accounts, sessions, users, verifications } from './auth';
import {
	churchPermissions,
	churchRolePermissions,
	churchRoles,
	churchUserRoles
} from './access-control';
import { attendanceRecords } from './attendance';
import {
	chatConversationMembers,
	chatConversations,
	chatMessages
} from './chat';
import { churchEvents } from './church-event';
import { churchSettings } from './church-settings';
import { mediaCallParticipants, mediaCallSessions } from './media';
import { members } from './member';
import { ministries } from './ministry';
import { liveRoomMembers, liveRooms, liveRoomSessions } from './live';
import { livestreamSessions } from './livestream';
import { projects } from './project';
import { tasks } from './task';

export { accounts, sessions, users, verifications } from './auth';
export * from './access-control';
export * from './attendance';
export * from './chat';
export * from './church-event';
export * from './church-settings';
export * from './media';
export * from './member';
export * from './ministry';
export * from './live';
export * from './livestream';
export * from './project';
export * from './task';

export const usersRelations = relations(users, ({ many }) => ({
	sessions: many(sessions),
	accounts: many(accounts),
	churchUserRoles: many(churchUserRoles)
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
	user: one(users, {
		fields: [sessions.userId],
		references: [users.id]
	})
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
	user: one(users, {
		fields: [accounts.userId],
		references: [users.id]
	})
}));

export const chatConversationRelations = relations(
	chatConversations,
	({ one, many }) => ({
		createdBy: one(users, {
			fields: [chatConversations.createdByUserId],
			references: [users.id]
		}),
		members: many(chatConversationMembers),
		messages: many(chatMessages)
	})
);

export const chatConversationMemberRelations = relations(
	chatConversationMembers,
	({ one }) => ({
		conversation: one(chatConversations, {
			fields: [chatConversationMembers.conversationId],
			references: [chatConversations.id]
		}),
		user: one(users, {
			fields: [chatConversationMembers.userId],
			references: [users.id]
		})
	})
);

export const chatMessageRelations = relations(chatMessages, ({ one }) => ({
	conversation: one(chatConversations, {
		fields: [chatMessages.conversationId],
		references: [chatConversations.id]
	}),
	sender: one(users, {
		fields: [chatMessages.senderUserId],
		references: [users.id]
	})
}));

export const mediaCallSessionRelations = relations(
	mediaCallSessions,
	({ one, many }) => ({
		conversation: one(chatConversations, {
			fields: [mediaCallSessions.conversationId],
			references: [chatConversations.id]
		}),
		initiatedBy: one(users, {
			fields: [mediaCallSessions.initiatedByUserId],
			references: [users.id]
		}),
		participants: many(mediaCallParticipants)
	})
);

export const mediaCallParticipantRelations = relations(
	mediaCallParticipants,
	({ one }) => ({
		callSession: one(mediaCallSessions, {
			fields: [mediaCallParticipants.callSessionId],
			references: [mediaCallSessions.id]
		}),
		user: one(users, {
			fields: [mediaCallParticipants.userId],
			references: [users.id]
		})
	})
);

export const liveRoomRelations = relations(liveRooms, ({ one, many }) => ({
	createdBy: one(users, {
		fields: [liveRooms.createdByUserId],
		references: [users.id]
	}),
	members: many(liveRoomMembers),
	sessions: many(liveRoomSessions)
}));

export const liveRoomMemberRelations = relations(liveRoomMembers, ({ one }) => ({
	room: one(liveRooms, {
		fields: [liveRoomMembers.roomId],
		references: [liveRooms.id]
	}),
	user: one(users, {
		fields: [liveRoomMembers.userId],
		references: [users.id]
	})
}));

export const liveRoomSessionRelations = relations(
	liveRoomSessions,
	({ one }) => ({
		room: one(liveRooms, {
			fields: [liveRoomSessions.roomId],
			references: [liveRooms.id]
		}),
		host: one(users, {
			fields: [liveRoomSessions.hostUserId],
			references: [users.id]
		})
	})
);

export const projectRelations = relations(projects, ({ many }) => ({
	tasks: many(tasks)
}));

export const taskRelations = relations(tasks, ({ one }) => ({
	project: one(projects, {
		fields: [tasks.projectId],
		references: [projects.id]
	})
}));

export const ministriesRelations = relations(ministries, ({ many }) => ({
	members: many(members)
}));

export const membersRelations = relations(members, ({ one, many }) => ({
	ministry: one(ministries, {
		fields: [members.ministryId],
		references: [ministries.id]
	}),
	attendanceRecords: many(attendanceRecords)
}));

export const churchEventsRelations = relations(churchEvents, ({ one, many }) => ({
	createdBy: one(users, {
		fields: [churchEvents.createdByUserId],
		references: [users.id]
	}),
	attendanceRecords: many(attendanceRecords)
}));

export const attendanceRecordsRelations = relations(
	attendanceRecords,
	({ one }) => ({
		member: one(members, {
			fields: [attendanceRecords.memberId],
			references: [members.id]
		}),
		event: one(churchEvents, {
			fields: [attendanceRecords.eventId],
			references: [churchEvents.id]
		}),
		scannedBy: one(users, {
			fields: [attendanceRecords.scannedByUserId],
			references: [users.id]
		})
	})
);

export const churchRolesRelations = relations(churchRoles, ({ many }) => ({
	userRoles: many(churchUserRoles),
	rolePermissions: many(churchRolePermissions)
}));

export const churchPermissionsRelations = relations(
	churchPermissions,
	({ many }) => ({
		rolePermissions: many(churchRolePermissions)
	})
);

export const churchRolePermissionsRelations = relations(
	churchRolePermissions,
	({ one }) => ({
		role: one(churchRoles, {
			fields: [churchRolePermissions.roleId],
			references: [churchRoles.id]
		}),
		permission: one(churchPermissions, {
			fields: [churchRolePermissions.permissionId],
			references: [churchPermissions.id]
		})
	})
);

export const churchUserRolesRelations = relations(churchUserRoles, ({ one }) => ({
	user: one(users, {
		fields: [churchUserRoles.userId],
		references: [users.id]
	}),
	role: one(churchRoles, {
		fields: [churchUserRoles.roleId],
		references: [churchRoles.id]
	})
}));

export const livestreamSessionsRelations = relations(
	livestreamSessions,
	({ one }) => ({
		createdBy: one(users, {
			fields: [livestreamSessions.createdByUserId],
			references: [users.id]
		})
	})
);

export const churchSettingsRelations = relations(churchSettings, () => ({}));
