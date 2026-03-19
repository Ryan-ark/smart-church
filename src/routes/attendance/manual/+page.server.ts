import { error, fail } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import { getActor, requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { attendanceService } from '$server/features/attendance/attendance.service';
import { recordManualAttendanceSchema } from '$server/features/attendance/attendance.schema';
import { eventService } from '$server/features/events/event.service';
import { memberService } from '$server/features/members/member.service';
import { getHttpErrorDetails } from '$server/shared/errors/http-error-map';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const canManageAttendance = await accessControlService.userHasPermission(
		actor.userId,
		actor.role,
		'manage_attendance'
	);

	if (!canManageAttendance) {
		throw error(403, 'You do not have permission to add manual attendance.');
	}

	const [events, members] = await Promise.all([
		eventService.listRecent(actor),
		memberService.listMembers(actor)
	]);

	return {
		events,
		members,
		selectedEventId: event.url.searchParams.get('eventId') ?? ''
	};
};

export const actions: Actions = {
	default: async (event) => {
		const actor = getActor(event);
		if (!actor) {
			return fail(401, {
				intent: 'manual-attendance',
				message: 'You must be signed in to add manual attendance.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			eventId: String(formData.get('eventId') ?? ''),
			memberId: String(formData.get('memberId') ?? ''),
			status: String(formData.get('status') ?? 'present'),
			notes: String(formData.get('notes') ?? '')
		};

		const parsed = recordManualAttendanceSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, {
				intent: 'manual-attendance',
				form: values,
				errors: parsed.error.flatten().fieldErrors,
				message: 'Manual attendance details are invalid.'
			});
		}

		try {
			const result = await attendanceService.recordManualAttendance(
				actor,
				parsed.data
			);
			return {
				success: true,
				intent: 'manual-attendance',
				message: `${result.member.fullNameDisplay} was recorded for ${result.event.title}.`
			};
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'manual-attendance',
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
