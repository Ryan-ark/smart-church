import { asc, desc, eq, gte } from 'drizzle-orm';

import { getDb } from '$server/db/client';
import { churchEvents } from '$server/db/schema';

import type { CreateEventInput, UpdateEventInput } from './event.schema';

export const eventRepository = {
	async listUpcoming(limit = 10) {
		const db = getDb();
		return db.query.churchEvents.findMany({
			where: gte(churchEvents.eventDate, new Date()),
			orderBy: [asc(churchEvents.eventDate)],
			limit
		});
	},

	async listRecent(limit = 20) {
		const db = getDb();
		return db.query.churchEvents.findMany({
			orderBy: [desc(churchEvents.eventDate)],
			limit
		});
	},

	async findById(eventId: string) {
		const db = getDb();
		return db.query.churchEvents.findFirst({
			where: eq(churchEvents.id, eventId)
		});
	},

	async update(eventId: string, input: Omit<UpdateEventInput, 'eventId'>) {
		const db = getDb();
		const [updated] = await db
			.update(churchEvents)
			.set({
				title: input.title,
				description: input.description || null,
				eventType: input.eventType,
				eventDate: new Date(input.eventDate),
				startTime: new Date(input.eventDate),
				attendanceMode: input.attendanceMode,
				location: input.location || null,
				updatedAt: new Date()
			})
			.where(eq(churchEvents.id, eventId))
			.returning();

		return updated;
	},

	async create(actorUserId: string, input: CreateEventInput) {
		const db = getDb();
		const [created] = await db
			.insert(churchEvents)
			.values({
				title: input.title,
				description: input.description || null,
				eventType: input.eventType,
				eventDate: new Date(input.eventDate),
				startTime: new Date(input.eventDate),
				attendanceMode: input.attendanceMode,
				location: input.location || null,
				createdByUserId: actorUserId,
				updatedAt: new Date()
			})
			.returning();

		return created;
	}
};
