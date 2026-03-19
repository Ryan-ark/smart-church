import type { PageServerLoad } from './$types';

import { requireAuth } from '$server/auth/guards';
import { attendanceService } from '$server/features/attendance/attendance.service';
import { attendanceLogFiltersSchema } from '$server/features/attendance/attendance.schema';
import { eventService } from '$server/features/events/event.service';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const rawFilters = {
		eventId: event.url.searchParams.get('eventId') || undefined,
		status: event.url.searchParams.get('status') || undefined,
		source: event.url.searchParams.get('source') || undefined,
		search: event.url.searchParams.get('search') || undefined,
		dateFrom: event.url.searchParams.get('dateFrom') || undefined,
		dateTo: event.url.searchParams.get('dateTo') || undefined
	};

	const parsedFilters = attendanceLogFiltersSchema.safeParse(rawFilters);
	const filters = parsedFilters.success ? parsedFilters.data : {};

	const [logs, events] = await Promise.all([
		attendanceService.listLogs(actor, filters),
		eventService.listRecent(actor)
	]);

	return {
		logs,
		events,
		filters
	};
};
