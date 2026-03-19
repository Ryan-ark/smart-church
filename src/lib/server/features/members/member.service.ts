import {
	NotFoundError,
	AuthorizationError,
	ValidationError
} from '$server/shared/errors/app-error';

import { createMemberSchema } from './member.schema';
import { memberQueries } from './member.queries';
import { memberRepository } from './member.repository';

import { accessControlService } from '$server/features/access-control/access-control.service';
import type { AuthActor } from '$server/auth/permissions';

export const memberService = {
	async listMembers(actor: AuthActor, search = '') {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_members'
		);

		if (!canView) {
			throw new AuthorizationError();
		}

		return memberQueries.listMembers(search);
	},

	async listMinistries() {
		return memberQueries.listMinistries();
	},

	async createMember(actor: AuthActor, input: unknown) {
		const canCreate = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'create_members'
		);

		if (!canCreate) {
			throw new AuthorizationError();
		}

		const parsed = createMemberSchema.safeParse(input);

		if (!parsed.success) {
			throw new ValidationError('Member data is invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		return memberRepository.create(parsed.data);
	},

	async getMember(actor: AuthActor, memberId: string) {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_members'
		);

		if (!canView) {
			throw new AuthorizationError();
		}

		const member = await memberRepository.findById(memberId);

		if (!member) {
			throw new NotFoundError('Member not found.', { memberId });
		}

		return member;
	}
};
