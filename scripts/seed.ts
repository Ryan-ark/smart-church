import 'dotenv/config';

import { betterAuth } from 'better-auth';
import { eq, sql } from 'drizzle-orm';

import { closeDbConnections, getDb } from '../src/lib/server/db/client';
import {
	churchPermissions,
	churchRolePermissions,
	churchRoles,
	churchSettings,
	churchUserRoles,
	churchEvents,
	livestreamSessions,
	ministries,
	members,
	users
} from '../src/lib/server/db/schema';
import { getServerEnv } from '../src/lib/config/env.server';
import {
	appRoles,
	churchPermissionKeys,
	getDefaultRolePermissions,
	normalizeRole
} from '../src/lib/server/auth/permissions';
import { getAuthOptions } from '../src/lib/server/auth/options';

const roleDescriptions: Record<(typeof appRoles)[number], string> = {
	admin: 'Full church administration access.',
	staff: 'Can manage members and attendance operations.',
	scanner: 'Can scan attendance and view member QR details.',
	viewer: 'Can view the dashboard and livestream pages.'
};

async function ensureBootstrapAdmin() {
	const env = getServerEnv();
	const auth = betterAuth(getAuthOptions());

	if (!env.BOOTSTRAP_ADMIN_EMAIL || !env.BOOTSTRAP_ADMIN_PASSWORD) {
		return null;
	}

	const db = getDb();
	const [existingAdmin] = await db
		.select({
			id: users.id,
			email: users.email,
			name: users.name,
			role: users.role
		})
		.from(users)
		.where(eq(users.email, env.BOOTSTRAP_ADMIN_EMAIL))
		.limit(1);

	if (existingAdmin) {
		return existingAdmin;
	}

	await auth.api.createUser({
		body: {
			email: env.BOOTSTRAP_ADMIN_EMAIL,
			password: env.BOOTSTRAP_ADMIN_PASSWORD,
			name: env.BOOTSTRAP_ADMIN_NAME || 'Smart Church Admin',
			role: 'admin'
		}
	});

	const [createdAdmin] = await db
		.select({
			id: users.id,
			email: users.email,
			name: users.name,
			role: users.role
		})
		.from(users)
		.where(eq(users.email, env.BOOTSTRAP_ADMIN_EMAIL))
		.limit(1);

	return createdAdmin ?? null;
}

async function ensurePermissions() {
	const db = getDb();

	for (const key of churchPermissionKeys) {
		await db
			.insert(churchPermissions)
			.values({
				key,
				description: key.replaceAll('_', ' '),
				category: key.split('_')[0]
			})
			.onConflictDoNothing({
				target: churchPermissions.key
			});
	}
}

async function ensureRoles() {
	const db = getDb();

	for (const role of appRoles) {
		await db
			.insert(churchRoles)
			.values({
				name: role.charAt(0).toUpperCase() + role.slice(1),
				slug: role,
				description: roleDescriptions[role],
				isSystemRole: true,
				updatedAt: new Date()
			})
			.onConflictDoNothing({
				target: churchRoles.slug
			});
	}
}

async function ensureRolePermissions() {
	const db = getDb();
	const roleRows = await db.query.churchRoles.findMany();
	const permissionRows = await db.query.churchPermissions.findMany();

	for (const role of roleRows) {
		const keys = getDefaultRolePermissions(normalizeRole(role.slug));

		for (const key of keys) {
			const permission = permissionRows.find((entry) => entry.key === key);

			if (!permission) {
				continue;
			}

			await db
				.insert(churchRolePermissions)
				.values({
					roleId: role.id,
					permissionId: permission.id
				})
				.onConflictDoNothing();
		}
	}
}

async function ensureAdminChurchRole(adminUserId: string) {
	const db = getDb();
	const adminRole = await db.query.churchRoles.findFirst({
		where: eq(churchRoles.slug, 'admin')
	});

	if (!adminRole) {
		return;
	}

	await db
		.insert(churchUserRoles)
		.values({
			userId: adminUserId,
			roleId: adminRole.id
		})
		.onConflictDoNothing();
}

async function ensureChurchSettings() {
	const db = getDb();
	const [existing] = await db.select({ id: churchSettings.id }).from(churchSettings).limit(1);

	if (existing) {
		return;
	}

	await db.insert(churchSettings).values({
		churchName: 'Smart Church Parish',
		primaryColor: '#1E3A8A',
		secondaryColor: '#D4AF37',
		timezone: 'Asia/Manila',
		attendanceQrExpiryPolicy: 'static',
		defaultEventType: 'mass',
		updatedAt: new Date()
	});
}

async function ensureMinistries() {
	const db = getDb();
	const existingCount = await db
		.select({ value: sql<number>`count(*)::int` })
		.from(ministries)
		.then((rows) => rows[0]?.value ?? 0);

	if (existingCount > 0) {
		return;
	}

	await db.insert(ministries).values([
		{
			name: 'Choir Ministry',
			description: 'Music and liturgical song support.',
			isActive: true,
			updatedAt: new Date()
		},
		{
			name: 'Youth Ministry',
			description: 'Youth formation and service activities.',
			isActive: true,
			updatedAt: new Date()
		},
		{
			name: 'Ushering Ministry',
			description: 'Reception, seating, and worship assistance.',
			isActive: true,
			updatedAt: new Date()
		}
	]);
}

async function ensureMembers() {
	const db = getDb();
	const existingCount = await db
		.select({ value: sql<number>`count(*)::int` })
		.from(members)
		.then((rows) => rows[0]?.value ?? 0);

	if (existingCount > 0) {
		return;
	}

	const ministryRows = await db.query.ministries.findMany();
	const choir = ministryRows.find((entry) => entry.name === 'Choir Ministry');
	const youth = ministryRows.find((entry) => entry.name === 'Youth Ministry');

	await db.insert(members).values([
		{
			memberCode: 'MEM-001',
			firstName: 'Maria',
			lastName: 'Santos',
			fullNameDisplay: 'Maria Santos',
			gender: 'female',
			email: 'maria.santos@example.com',
			phone: '+63 900 000 0001',
			address: 'Manila, Philippines',
			membershipStatus: 'active',
			ministryId: choir?.id ?? null,
			qrToken: crypto.randomUUID(),
			notes: 'Sunday choir member.',
			updatedAt: new Date()
		},
		{
			memberCode: 'MEM-002',
			firstName: 'Jose',
			lastName: 'Reyes',
			fullNameDisplay: 'Jose Reyes',
			gender: 'male',
			email: 'jose.reyes@example.com',
			phone: '+63 900 000 0002',
			address: 'Quezon City, Philippines',
			membershipStatus: 'active',
			ministryId: youth?.id ?? null,
			qrToken: crypto.randomUUID(),
			notes: 'Youth volunteer.',
			updatedAt: new Date()
		},
		{
			memberCode: 'MEM-003',
			firstName: 'Angela',
			lastName: 'Cruz',
			fullNameDisplay: 'Angela Cruz',
			gender: 'female',
			email: 'angela.cruz@example.com',
			phone: '+63 900 000 0003',
			address: 'Pasig, Philippines',
			membershipStatus: 'visitor',
			qrToken: crypto.randomUUID(),
			updatedAt: new Date()
		}
	]);
}

async function ensureEventsAndLivestream(adminUserId: string) {
	const db = getDb();
	const existingEvents = await db
		.select({ value: sql<number>`count(*)::int` })
		.from(churchEvents)
		.then((rows) => rows[0]?.value ?? 0);

	if (existingEvents === 0) {
		const now = new Date();
		const nextSunday = new Date(now);
		nextSunday.setDate(now.getDate() + ((7 - now.getDay()) % 7 || 7));
		nextSunday.setHours(9, 0, 0, 0);

		await db.insert(churchEvents).values([
			{
				title: 'Sunday Mass',
				description: 'Regular parish Sunday worship service.',
				eventType: 'mass',
				eventDate: nextSunday,
				startTime: nextSunday,
				attendanceMode: 'qr_and_manual',
				location: 'Main Sanctuary',
				createdByUserId: adminUserId,
				updatedAt: new Date()
			}
		]);
	}

	const existingStreams = await db
		.select({ value: sql<number>`count(*)::int` })
		.from(livestreamSessions)
		.then((rows) => rows[0]?.value ?? 0);

	if (existingStreams === 0) {
		await db.insert(livestreamSessions).values({
			title: 'Sunday Mass Livestream',
			description: 'Primary weekend livestream slot.',
			status: 'draft',
			providerType: 'youtube',
			embedUrl: 'https://www.youtube.com/embed/live_stream?channel=demo',
			createdByUserId: adminUserId,
			updatedAt: new Date()
		});
	}
}

async function seed() {
	const adminUser = await ensureBootstrapAdmin();

	if (!adminUser) {
		throw new Error(
			'BOOTSTRAP_ADMIN_EMAIL and BOOTSTRAP_ADMIN_PASSWORD must be set before running the seed.'
		);
	}

	await ensurePermissions();
	await ensureRoles();
	await ensureRolePermissions();
	await ensureAdminChurchRole(adminUser.id);
	await ensureChurchSettings();
	await ensureMinistries();
	await ensureMembers();
	await ensureEventsAndLivestream(adminUser.id);

	console.info('Smart Church seed completed successfully.');
}

seed()
	.catch((error) => {
		console.error('Seed failed.', error);
		process.exitCode = 1;
	})
	.finally(async () => {
		await closeDbConnections();
	});
