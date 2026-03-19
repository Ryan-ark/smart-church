import { desc, eq } from 'drizzle-orm';

import { getDb } from '$server/db/client';
import { livestreamSessions } from '$server/db/schema';

export const livestreamRepository = {
	async listSessions() {
		const db = getDb();
		return db.query.livestreamSessions.findMany({
			orderBy: [desc(livestreamSessions.createdAt)]
		});
	},

	async findById(sessionId: string) {
		const db = getDb();
		return db.query.livestreamSessions.findFirst({
			where: eq(livestreamSessions.id, sessionId)
		});
	},

	async create(input: {
		title: string;
		description: string;
		providerType: 'youtube' | 'facebook' | 'custom';
		embedUrl: string;
		createdByUserId: string;
	}) {
		const db = getDb();
		const [created] = await db
			.insert(livestreamSessions)
			.values({
				title: input.title,
				description: input.description || null,
				providerType: input.providerType,
				embedUrl: input.embedUrl,
				status: 'draft',
				createdByUserId: input.createdByUserId,
				updatedAt: new Date()
			})
			.returning();
		return created;
	},

	async updateStatus(sessionId: string, status: 'draft' | 'live' | 'ended') {
		const db = getDb();
		const now = new Date();
		const [updated] = await db
			.update(livestreamSessions)
			.set({
				status,
				startedAt: status === 'live' ? now : undefined,
				endedAt: status === 'ended' ? now : undefined,
				updatedAt: now
			})
			.where(eq(livestreamSessions.id, sessionId))
			.returning();

		return updated ?? null;
	}
};
