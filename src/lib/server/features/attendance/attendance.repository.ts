import { and, desc, eq } from 'drizzle-orm';

import { getDb } from '$server/db/client';
import { attendanceRecords, churchEvents, members } from '$server/db/schema';

export const attendanceRepository = {
	async listRecent(limit = 20) {
		const db = getDb();
		return db
			.select({
				id: attendanceRecords.id,
				scannedAt: attendanceRecords.scannedAt,
				status: attendanceRecords.status,
				memberName: members.fullNameDisplay,
				eventTitle: churchEvents.title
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

	async createRecord(input: {
		memberId: string;
		eventId: string;
		scannedByUserId: string;
		source: 'qr_scan' | 'manual';
	}) {
		const db = getDb();
		const [created] = await db
			.insert(attendanceRecords)
			.values({
				memberId: input.memberId,
				eventId: input.eventId,
				scannedByUserId: input.scannedByUserId,
				attendanceSource: input.source,
				status: 'present'
			})
			.returning();

		return created;
	}
};
