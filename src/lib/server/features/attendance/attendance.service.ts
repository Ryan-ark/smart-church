import type { AuthActor } from '$server/auth/permissions';
import { accessControlService } from '$server/features/access-control/access-control.service';
import { eventRepository } from '$server/features/events/event.repository';
import { memberRepository } from '$server/features/members/member.repository';
import {
	AuthorizationError,
	ConflictError,
	NotFoundError,
	ValidationError
} from '$server/shared/errors/app-error';

import { attendanceRepository } from './attendance.repository';
import { recordQrAttendanceSchema } from './attendance.schema';

function extractQrToken(qrValue: string) {
	const trimmed = qrValue.trim();

	if (trimmed.startsWith('smart-church://member/')) {
		return trimmed.slice('smart-church://member/'.length);
	}

	if (trimmed.includes('/member/')) {
		return trimmed.slice(trimmed.lastIndexOf('/member/') + '/member/'.length);
	}

	return trimmed;
}

export const attendanceService = {
	async listRecent(actor: AuthActor) {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_attendance'
		);

		if (!canView) {
			throw new AuthorizationError();
		}

		return attendanceRepository.listRecent();
	},

	async recordQrAttendance(actor: AuthActor, input: unknown) {
		const canScan = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'scan_qr'
		);

		if (!canScan) {
			throw new AuthorizationError();
		}

		const parsed = recordQrAttendanceSchema.safeParse(input);
		if (!parsed.success) {
			throw new ValidationError('Attendance scan data is invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		const event = await eventRepository.findById(parsed.data.eventId);
		if (!event) {
			throw new NotFoundError('Event not found.', {
				eventId: parsed.data.eventId
			});
		}

		const qrToken = extractQrToken(parsed.data.qrValue);
		const member = await memberRepository.findByQrToken(qrToken);
		if (!member) {
			throw new NotFoundError('Member QR code was not recognized.', {
				qrValue: parsed.data.qrValue
			});
		}

		const existing = await attendanceRepository.findByMemberAndEvent(
			member.id,
			event.id
		);

		if (existing) {
			throw new ConflictError('This member has already been recorded for the selected event.', {
				memberId: member.id,
				eventId: event.id
			});
		}

		const record = await attendanceRepository.createRecord({
			memberId: member.id,
			eventId: event.id,
			scannedByUserId: actor.userId,
			source: 'qr_scan'
		});

		return {
			record,
			member,
			event
		};
	}
};
