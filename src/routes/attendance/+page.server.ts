import { fail } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import { getActor, requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { attendanceService } from '$server/features/attendance/attendance.service';
import { createEventSchema } from '$server/features/events/event.schema';
import { eventService } from '$server/features/events/event.service';
import { getHttpErrorDetails } from '$server/shared/errors/http-error-map';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const [todayRecords, upcomingEvents, recentEvents, canManageAttendance, canScanQr] =
		await Promise.all([
			attendanceService.listRecent(actor),
			eventService.listUpcoming(actor),
			eventService.listRecent(actor),
			accessControlService.userHasPermission(
				actor.userId,
				actor.role,
				'manage_attendance'
			),
			accessControlService.userHasPermission(actor.userId, actor.role, 'scan_qr')
		]);

	return {
		todayRecords,
		upcomingEvents,
		recentEvents,
		canManageAttendance,
		canScanQr
	};
};

export const actions: Actions = {
	createEvent: async (event) => {
		const actor = getActor(event);
		if (!actor) {
			return fail(401, {
				intent: 'create-event',
				message: 'You must be signed in to create events.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			title: String(formData.get('title') ?? ''),
			description: String(formData.get('description') ?? ''),
			eventType: String(formData.get('eventType') ?? 'mass'),
			eventDate: String(formData.get('eventDate') ?? ''),
			location: String(formData.get('location') ?? ''),
			attendanceMode: String(formData.get('attendanceMode') ?? 'qr_and_manual')
		};

		const parsed = createEventSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, {
				intent: 'create-event',
				form: values,
				errors: parsed.error.flatten().fieldErrors,
				message: 'Event details are invalid.'
			});
		}

		try {
			await eventService.createEvent(actor, parsed.data);
			return {
				success: true,
				intent: 'create-event'
			};
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'create-event',
				form: values,
				errors:
					(details.details?.fieldErrors as
						| Record<string, string[] | undefined>
						| undefined) ?? {},
				message: details.message
			});
		}
	}
};
