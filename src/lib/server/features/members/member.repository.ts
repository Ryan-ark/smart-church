import { asc, count, eq, ilike, or } from 'drizzle-orm';

import { getDb } from '$server/db/client';
import { members, ministries } from '$server/db/schema';

import type { CreateMemberInput } from './member.schema';

function buildFullName(input: CreateMemberInput) {
	return [input.firstName, input.middleName, input.lastName, input.suffix]
		.map((value) => value.trim())
		.filter(Boolean)
		.join(' ');
}

function generateMemberCode() {
	return `MEM-${Date.now().toString(36).toUpperCase()}`;
}

function generateQrToken() {
	return crypto.randomUUID();
}

export const memberRepository = {
	async list(search = '') {
		const db = getDb();

		return db
			.select({
				id: members.id,
				memberCode: members.memberCode,
				fullNameDisplay: members.fullNameDisplay,
				firstName: members.firstName,
				lastName: members.lastName,
				email: members.email,
				phone: members.phone,
				membershipStatus: members.membershipStatus,
				ministryName: ministries.name,
				createdAt: members.createdAt
			})
			.from(members)
			.leftJoin(ministries, eq(ministries.id, members.ministryId))
			.where(
				search.trim()
					? or(
							ilike(members.fullNameDisplay, `%${search.trim()}%`),
							ilike(members.memberCode, `%${search.trim()}%`),
							ilike(members.email, `%${search.trim()}%`)
						)
					: undefined
			)
			.orderBy(asc(members.lastName), asc(members.firstName));
	},

	async listMinistries() {
		const db = getDb();

		return db.query.ministries.findMany({
			orderBy: (table, { asc }) => [asc(table.name)]
		});
	},

	async create(input: CreateMemberInput) {
		const db = getDb();
		const [created] = await db
			.insert(members)
			.values({
				memberCode: generateMemberCode(),
				firstName: input.firstName,
				middleName: input.middleName || null,
				lastName: input.lastName,
				suffix: input.suffix || null,
				fullNameDisplay: buildFullName(input),
				gender: input.gender,
				email: input.email || null,
				phone: input.phone || null,
				address: input.address || null,
				membershipStatus: input.membershipStatus,
				ministryId: input.ministryId || null,
				qrToken: generateQrToken(),
				notes: input.notes || null,
				updatedAt: new Date()
			})
			.returning();

		return created;
	},

	async findById(memberId: string) {
		const db = getDb();

		return db.query.members.findFirst({
			where: eq(members.id, memberId),
			with: {
				ministry: true
			}
		});
	},

	async findByQrToken(qrToken: string) {
		const db = getDb();

		return db.query.members.findFirst({
			where: eq(members.qrToken, qrToken),
			with: {
				ministry: true
			}
		});
	},

	async countMembers() {
		const db = getDb();
		const [result] = await db.select({ value: count() }).from(members);
		return result?.value ?? 0;
	}
};
