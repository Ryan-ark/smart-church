import { error, fail, redirect } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import { getActor, requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { updateEventSchema } from '$server/features/events/event.schema';
import { eventService } from '$server/features/events/event.service';
import { getHttpErrorDetails } from '$server/shared/errors/http-error-map';

function toDateTimeLocal(value: string | Date) {
	const date = new Date(value);
	const year = date.getFullYear();
	const month = `${date.getMonth() + 1}`.padStart(2, '0');
	const day = `${date.getDate()}`.padStart(2, '0');
	const hours = `${date.getHours()}`.padStart(2, '0');
	const minutes = `${date.getMinutes()}`.padStart(2, '0');
	return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const canManageAttendance = await accessControlService.userHasPermission(
		actor.userId,
		actor.role,
		'manage_attendance'
	);

	if (!canManageAttendance) {
		throw error(403, 'You do not have permission to edit events.');
	}

	const eventRecord = await eventService.getEvent(actor, event.params.eventId);

	return {
		event: eventRecord,
		formDefaults: {
			title: eventRecord.title,
			description: eventRecord.description ?? '',
			eventType: eventRecord.eventType,
			eventDate: toDateTimeLocal(eventRecord.eventDate),
			location: eventRecord.location ?? '',
			attendanceMode: eventRecord.attendanceMode
		}
	};
};

export const actions: Actions = {
	default: async (event) => {
		const actor = getActor(event);
		if (!actor) {
			return fail(401, {
				intent: 'update-event',
				message: 'You must be signed in to update events.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			eventId: event.params.eventId,
			title: String(formData.get('title') ?? ''),
			description: String(formData.get('description') ?? ''),
			eventType: String(formData.get('eventType') ?? 'mass'),
			eventDate: String(formData.get('eventDate') ?? ''),
			location: String(formData.get('location') ?? ''),
			attendanceMode: String(formData.get('attendanceMode') ?? 'qr_and_manual')
		};

		const parsed = updateEventSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, {
				intent: 'update-event',
				form: values,
				errors: parsed.error.flatten().fieldErrors,
				message: 'Event details are invalid.'
			});
		}

		try {
			await eventService.updateEvent(actor, parsed.data);
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'update-event',
				form: values,
				errors:
					(details.details?.fieldErrors as
						| Record<string, string[] | undefined>
						| undefined) ?? {},
				message: details.message
			});
		}

		throw redirect(303, `/attendance/events/${event.params.eventId}`);
	}
};
