import type { PageServerLoad } from './$types';

import { requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { attendanceService } from '$server/features/attendance/attendance.service';
import { eventService } from '$server/features/events/event.service';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const eventRecord = await eventService.getEvent(actor, event.params.eventId);
	const [roster, summary, canManageAttendance, canScanQr] = await Promise.all([
		attendanceService.listEventRoster(actor, event.params.eventId),
		attendanceService.getEventAttendanceSummary(actor, event.params.eventId),
		accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_attendance'
		),
		accessControlService.userHasPermission(actor.userId, actor.role, 'scan_qr')
	]);

	return {
		event: eventRecord,
		roster,
		summary,
		canManageAttendance,
		canScanQr
	};
};
