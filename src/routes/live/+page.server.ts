import { fail } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import { getActor, requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import {
	createLivestreamSchema,
	updateLivestreamStatusSchema
} from '$server/features/livestream/livestream.schema';
import { livestreamService } from '$server/features/livestream/livestream.service';
import { getHttpErrorDetails } from '$server/shared/errors/http-error-map';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const [sessions, canManageLivestream] = await Promise.all([
		livestreamService.listSessions(actor),
		accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_livestream'
		)
	]);

	return {
		sessions,
		canManageLivestream,
		activeSession: sessions.find((session) => session.status === 'live') ?? null
	};
};

export const actions: Actions = {
	createSession: async (event) => {
		const actor = getActor(event);
		if (!actor) {
			return fail(401, {
				intent: 'create-livestream',
				message: 'You must be signed in to create livestream sessions.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			title: String(formData.get('title') ?? ''),
			description: String(formData.get('description') ?? ''),
			providerType: String(formData.get('providerType') ?? 'youtube'),
			embedUrl: String(formData.get('embedUrl') ?? '')
		};

		const parsed = createLivestreamSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, {
				intent: 'create-livestream',
				form: values,
				errors: parsed.error.flatten().fieldErrors,
				message: 'Livestream details are invalid.'
			});
		}

		try {
			await livestreamService.createSession(actor, parsed.data);
			return {
				success: true,
				intent: 'create-livestream'
			};
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'create-livestream',
				form: values,
				errors:
					(details.details?.fieldErrors as
						| Record<string, string[] | undefined>
						| undefined) ?? {},
				message: details.message
			});
		}
	},

	updateStatus: async (event) => {
		const actor = getActor(event);
		if (!actor) {
			return fail(401, {
				intent: 'update-livestream',
				message: 'You must be signed in to update livestream status.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			sessionId: String(formData.get('sessionId') ?? ''),
			status: String(formData.get('status') ?? 'draft')
		};

		const parsed = updateLivestreamStatusSchema.safeParse(values);
		if (!parsed.success) {
			return fail(400, {
				intent: 'update-livestream',
				form: values,
				errors: parsed.error.flatten().fieldErrors,
				message: 'Livestream status update is invalid.'
			});
		}

		try {
			await livestreamService.updateStatus(actor, parsed.data);
			return {
				success: true,
				intent: 'update-livestream'
			};
		} catch (caught) {
			const details = getHttpErrorDetails(caught);
			return fail(details.status, {
				intent: 'update-livestream',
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
