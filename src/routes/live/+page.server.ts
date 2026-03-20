import { error, fail } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import { getActor, requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { createLiveRoomSchema } from '$server/features/live/live.schema';
import { liveService } from '$server/features/live/live.service';
import { getHttpErrorDetails } from '$server/shared/errors/http-error-map';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const [canViewLivestream, canManageLivestream] = await Promise.all([
		accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_livestream'
		),
		accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_livestream'
		)
	]);

	if (!canViewLivestream) {
		throw error(403, 'You do not have permission to view live rooms.');
	}

	const rooms = await liveService.listRooms(actor);

	return {
		rooms,
		canManageLivestream
	};
};

export const actions: Actions = {
	createRoom: async (event) => {
		const actor = getActor(event);
		if (!actor) {
			return fail(401, {
				intent: 'create-room',
				message: 'You must be signed in to create live rooms.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			title: String(formData.get('title') ?? '')
		};

		const canManageLivestream = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_livestream'
		);

		if (!canManageLivestream) {
			return fail(403, {
				intent: 'create-room',
				form: values,
				message: 'You do not have permission to create live rooms.'
			});
		}

		const parsed = createLiveRoomSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, {
				intent: 'create-room',
				form: values,
				errors: parsed.error.flatten().fieldErrors,
				message: 'Live room details are invalid.'
			});
		}

		try {
			const room = await liveService.createRoom(actor, parsed.data);
			return {
				success: true,
				intent: 'create-room',
				roomId: room.id,
				message: 'Live room created successfully.'
			};
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'create-room',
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
