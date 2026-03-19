import { fail } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import { getActor, requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { attendanceService } from '$server/features/attendance/attendance.service';
import { eventService } from '$server/features/events/event.service';
import { getHttpErrorDetails } from '$server/shared/errors/http-error-map';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const canScan = await accessControlService.userHasPermission(
		actor.userId,
		actor.role,
		'scan_qr'
	);

	return {
		canScan,
		events: canScan ? await eventService.listUpcoming(actor) : [],
		selectedEventId: event.url.searchParams.get('eventId') ?? ''
	};
};

export const actions: Actions = {
	recordAttendance: async (event) => {
		const actor = getActor(event);
		if (!actor) {
			return fail(401, {
				intent: 'record-attendance',
				message: 'You must be signed in to record attendance.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			eventId: String(formData.get('eventId') ?? ''),
			qrValue: String(formData.get('qrValue') ?? '')
		};

		try {
			const result = await attendanceService.recordQrAttendance(actor, values);
			return {
				success: true,
				intent: 'record-attendance',
				message: `${result.member.fullNameDisplay} recorded for ${result.event.title}.`,
				memberName: result.member.fullNameDisplay
			};
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'record-attendance',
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
