import { and, asc, desc, eq, gte, ilike, lte, or, sql } from 'drizzle-orm';

import { getDb } from '$server/db/client';
import { attendanceRecords, churchEvents, members } from '$server/db/schema';

import type { AttendanceLogFilters } from './attendance.schema';

export const attendanceRepository = {
	async listRecent(limit = 20) {
		const db = getDb();
		return db
			.select({
				id: attendanceRecords.id,
				scannedAt: attendanceRecords.scannedAt,
				status: attendanceRecords.status,
				source: attendanceRecords.attendanceSource,
				notes: attendanceRecords.notes,
				memberName: members.fullNameDisplay,
				memberCode: members.memberCode,
				eventTitle: churchEvents.title,
				eventDate: churchEvents.eventDate
			})
			.from(attendanceRecords)
			.innerJoin(members, eq(members.id, attendanceRecords.memberId))
			.innerJoin(churchEvents, eq(churchEvents.id, attendanceRecords.eventId))
			.orderBy(desc(attendanceRecords.scannedAt))
			.limit(limit);
	},

	async findByMemberAndEvent(memberId: string, eventId: string) {
		const db = getDb();
		return db.query.attendanceRecords.findFirst({
			where: and(
				eq(attendanceRecords.memberId, memberId),
				eq(attendanceRecords.eventId, eventId)
			)
		});
	},

	async listLogs(filters: AttendanceLogFilters, limit = 100) {
		const db = getDb();
		const conditions = [];

		if (filters.eventId) {
			conditions.push(eq(attendanceRecords.eventId, filters.eventId));
		}

		if (filters.status) {
			conditions.push(eq(attendanceRecords.status, filters.status));
		}

		if (filters.source) {
			conditions.push(eq(attendanceRecords.attendanceSource, filters.source));
		}

		if (filters.search) {
			conditions.push(
				or(
					ilike(members.fullNameDisplay, `%${filters.search}%`),
					ilike(members.memberCode, `%${filters.search}%`)
				)
			);
		}

		if (filters.dateFrom) {
			conditions.push(gte(churchEvents.eventDate, new Date(filters.dateFrom)));
		}

		if (filters.dateTo) {
			const inclusiveDate = new Date(filters.dateTo);
			inclusiveDate.setHours(23, 59, 59, 999);
			conditions.push(lte(churchEvents.eventDate, inclusiveDate));
		}

		return db
			.select({
				id: attendanceRecords.id,
				scannedAt: attendanceRecords.scannedAt,
				status: attendanceRecords.status,
				source: attendanceRecords.attendanceSource,
				notes: attendanceRecords.notes,
				memberId: members.id,
				memberCode: members.memberCode,
				memberName: members.fullNameDisplay,
				eventId: churchEvents.id,
				eventTitle: churchEvents.title,
				eventDate: churchEvents.eventDate
			})
			.from(attendanceRecords)
			.innerJoin(members, eq(members.id, attendanceRecords.memberId))
			.innerJoin(churchEvents, eq(churchEvents.id, attendanceRecords.eventId))
			.where(conditions.length ? and(...conditions) : undefined)
			.orderBy(desc(churchEvents.eventDate), desc(attendanceRecords.scannedAt))
			.limit(limit);
	},

	async listByEventId(eventId: string) {
		const db = getDb();
		return db
			.select({
				id: attendanceRecords.id,
				scannedAt: attendanceRecords.scannedAt,
				status: attendanceRecords.status,
				source: attendanceRecords.attendanceSource,
				notes: attendanceRecords.notes,
				memberId: members.id,
				memberCode: members.memberCode,
				memberName: members.fullNameDisplay,
				memberStatus: members.membershipStatus
			})
			.from(attendanceRecords)
			.innerJoin(members, eq(members.id, attendanceRecords.memberId))
			.where(eq(attendanceRecords.eventId, eventId))
			.orderBy(
				asc(members.lastName),
				asc(members.firstName),
				asc(attendanceRecords.scannedAt)
			);
	},

	async countByEventId(eventId: string) {
		const db = getDb();
		const [result] = await db
			.select({ value: sql<number>`count(*)` })
			.from(attendanceRecords)
			.where(eq(attendanceRecords.eventId, eventId));

		return Number(result?.value ?? 0);
	},

	async createRecord(input: {
		memberId: string;
		eventId: string;
		scannedByUserId: string;
		source: 'qr_scan' | 'manual';
		status?: 'present' | 'late' | 'absent';
		notes?: string | null;
	}) {
		const db = getDb();
		const [created] = await db
			.insert(attendanceRecords)
			.values({
				memberId: input.memberId,
				eventId: input.eventId,
				scannedByUserId: input.scannedByUserId,
				attendanceSource: input.source,
				status: input.status ?? 'present',
				notes: input.notes ?? null
			})
			.returning();

		return created;
	}
};
