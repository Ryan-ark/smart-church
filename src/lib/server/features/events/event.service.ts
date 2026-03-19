import type { AuthActor } from '$server/auth/permissions';
import { accessControlService } from '$server/features/access-control/access-control.service';
import {
	AuthorizationError,
	NotFoundError,
	ValidationError
} from '$server/shared/errors/app-error';

import { createEventSchema } from './event.schema';
import { eventRepository } from './event.repository';

export const eventService = {
	async listUpcoming(actor: AuthActor) {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_attendance'
		);

		if (!canView) {
			throw new AuthorizationError();
		}

		return eventRepository.listUpcoming();
	},

	async listRecent(actor: AuthActor) {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_attendance'
		);

		if (!canView) {
			throw new AuthorizationError();
		}

		return eventRepository.listRecent();
	},

	async createEvent(actor: AuthActor, input: unknown) {
		const canManage = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_attendance'
		);

		if (!canManage) {
			throw new AuthorizationError();
		}

		const parsed = createEventSchema.safeParse(input);

		if (!parsed.success) {
			throw new ValidationError('Event data is invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		return eventRepository.create(actor.userId, parsed.data);
	},

	async getEvent(actor: AuthActor, eventId: string) {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_attendance'
		);

		if (!canView) {
			throw new AuthorizationError();
		}

		const event = await eventRepository.findById(eventId);
		if (!event) {
			throw new NotFoundError('Event not found.', { eventId });
		}
		return event;
	}
};
