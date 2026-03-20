import { fail } from '@sveltejs/kit';

import type { Actions, PageServerLoad } from './$types';

import { getActor, requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { createMemberSchema } from '$server/features/members/member.schema';
import { memberService } from '$server/features/members/member.service';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const canViewMembers = await accessControlService.userHasPermission(
		actor.userId,
		actor.role,
		'view_members'
	);
	const selectedStatus = event.url.searchParams.get('status')?.trim() ?? 'all';

	if (!canViewMembers) {
		return {
			members: [],
			ministries: [],
			search: '',
			selectedStatus,
			canCreateMembers: false
		};
	}

	const search = event.url.searchParams.get('search')?.trim() ?? '';
	const [members, ministries, canCreateMembers] = await Promise.all([
		memberService.listMembers(actor, search),
		memberService.listMinistries(),
		accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'create_members'
		)
	]);

	return {
		members,
		ministries,
		search,
		selectedStatus,
		canCreateMembers
	};
};

export const actions: Actions = {
	createMember: async (event) => {
		const actor = getActor(event);

		if (!actor) {
			return fail(401, {
				intent: 'create-member',
				message: 'You must be signed in to add members.'
			});
		}

		const formData = await event.request.formData();
		const values = {
			firstName: String(formData.get('firstName') ?? ''),
			middleName: String(formData.get('middleName') ?? ''),
			lastName: String(formData.get('lastName') ?? ''),
			suffix: String(formData.get('suffix') ?? ''),
			email: String(formData.get('email') ?? ''),
			phone: String(formData.get('phone') ?? ''),
			address: String(formData.get('address') ?? ''),
			gender: String(formData.get('gender') ?? 'prefer_not_to_say'),
			membershipStatus: String(formData.get('membershipStatus') ?? 'active'),
			ministryId: String(formData.get('ministryId') ?? ''),
			notes: String(formData.get('notes') ?? '')
		};

		const parsed = createMemberSchema.safeParse(values);

		if (!parsed.success) {
			return fail(400, {
				intent: 'create-member',
				form: values,
				errors: parsed.error.flatten().fieldErrors,
				message: 'Member details are invalid.'
			});
		}

		try {
			await memberService.createMember(actor, parsed.data);

			return {
				success: true,
				intent: 'create-member'
			};
		} catch (error) {
			return fail(400, {
				intent: 'create-member',
				form: values,
				errors: {},
				message:
					error instanceof Error
						? error.message
						: 'Unable to create member right now.'
			});
		}
	}
};
