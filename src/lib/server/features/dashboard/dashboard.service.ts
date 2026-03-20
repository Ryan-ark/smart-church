import { and, count, eq, gte, lt } from 'drizzle-orm';

import { getDb } from '$server/db/client';
import {
	attendanceRecords,
	churchEvents,
	liveRoomSessions
} from '$server/db/schema';
import { memberQueries } from '$server/features/members/member.queries';

function getTodayRange() {
	const start = new Date();
	start.setHours(0, 0, 0, 0);
	const end = new Date(start);
	end.setDate(end.getDate() + 1);
	return { start, end };
}

export const dashboardService = {
	async getSummary() {
		const db = getDb();
		const today = getTodayRange();

		const [totalMembers, attendanceToday, activeLivestream, upcomingEvents] =
			await Promise.all([
				memberQueries.countMembers(),
				db
					.select({ value: count() })
					.from(attendanceRecords)
					.where(
						and(
							gte(attendanceRecords.scannedAt, today.start),
							lt(attendanceRecords.scannedAt, today.end)
						)
					)
					.then((rows) => rows[0]?.value ?? 0),
				db
					.select({ value: count() })
					.from(liveRoomSessions)
					.where(eq(liveRoomSessions.status, 'live'))
					.then((rows) => rows[0]?.value ?? 0),
				db.query.churchEvents.findMany({
					where: and(
						gte(churchEvents.eventDate, today.start),
						lt(
							churchEvents.eventDate,
							new Date(today.start.getTime() + 1000 * 60 * 60 * 24 * 14)
						)
					),
					orderBy: (table, { asc }) => [asc(table.eventDate)],
					limit: 3
				})
			]);

		return {
			totalMembers,
			attendanceToday,
			activeLivestream,
			upcomingEvents
		};
	}
};
