import type { PageServerLoad } from './$types';

import { requireAuth } from '$server/auth/guards';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { memberService } from '$server/features/members/member.service';
import { qrService } from '$server/features/qr/qr.service';
import { error } from '@sveltejs/kit';

export const load: PageServerLoad = async (event) => {
	const actor = requireAuth(event);
	const canViewQr = await accessControlService.userHasPermission(
		actor.userId,
		actor.role,
		'view_member_qr'
	);

	if (!canViewQr) {
		throw error(403, 'You do not have permission to view member QR codes.');
	}

	const member = await memberService.getMember(actor, event.params.memberId);
	const payload = qrService.getMemberPayload(member.qrToken);
	const qrSvg = await qrService.renderMemberSvg(member.qrToken);

	return {
		member,
		payload,
		qrSvg
	};
};
