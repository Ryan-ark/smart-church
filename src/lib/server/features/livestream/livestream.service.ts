import type { AuthActor } from '$server/auth/permissions';
import { accessControlService } from '$server/features/access-control/access-control.service';
import {
	AuthorizationError,
	NotFoundError,
	ValidationError
} from '$server/shared/errors/app-error';

import {
	createLivestreamSchema,
	updateLivestreamStatusSchema
} from './livestream.schema';
import { livestreamRepository } from './livestream.repository';

export const livestreamService = {
	async listSessions(actor: AuthActor) {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_livestream'
		);
		if (!canView) {
			throw new AuthorizationError();
		}
		return livestreamRepository.listSessions();
	},

	async createSession(actor: AuthActor, input: unknown) {
		const canManage = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_livestream'
		);
		if (!canManage) {
			throw new AuthorizationError();
		}

		const parsed = createLivestreamSchema.safeParse(input);
		if (!parsed.success) {
			throw new ValidationError('Livestream data is invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		return livestreamRepository.create({
			...parsed.data,
			createdByUserId: actor.userId
		});
	},

	async updateStatus(actor: AuthActor, input: unknown) {
		const canManage = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_livestream'
		);
		if (!canManage) {
			throw new AuthorizationError();
		}

		const parsed = updateLivestreamStatusSchema.safeParse(input);
		if (!parsed.success) {
			throw new ValidationError('Livestream update is invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		const updated = await livestreamRepository.updateStatus(
			parsed.data.sessionId,
			parsed.data.status
		);
		if (!updated) {
			throw new NotFoundError('Livestream session not found.', {
				sessionId: parsed.data.sessionId
			});
		}
		return updated;
	}
};
