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
import {
	attendanceLogFiltersSchema,
	recordManualAttendanceSchema,
	recordQrAttendanceSchema
} from './attendance.schema';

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

	async listLogs(actor: AuthActor, input: unknown = {}) {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_attendance'
		);

		if (!canView) {
			throw new AuthorizationError();
		}

		const parsed = attendanceLogFiltersSchema.safeParse(input);
		if (!parsed.success) {
			throw new ValidationError('Attendance filters are invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		return attendanceRepository.listLogs(parsed.data);
	},

	async listEventRoster(actor: AuthActor, eventId: string) {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_attendance'
		);

		if (!canView) {
			throw new AuthorizationError();
		}

		return attendanceRepository.listByEventId(eventId);
	},

	async getEventAttendanceSummary(actor: AuthActor, eventId: string) {
		const canView = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'view_attendance'
		);

		if (!canView) {
			throw new AuthorizationError();
		}

		const roster = await attendanceRepository.listByEventId(eventId);
		const counts = {
			total: roster.length,
			present: 0,
			late: 0,
			absent: 0
		};

		for (const record of roster) {
			counts[record.status] += 1;
		}

		return counts;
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

		if (event.attendanceMode === 'manual_only') {
			throw new ValidationError(
				'This event only accepts manual attendance entries.',
				{
					fieldErrors: {
						eventId: ['This event only accepts manual attendance entries.']
					}
				}
			);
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
			throw new ConflictError(
				'This member has already been recorded for the selected event.',
				{
					memberId: member.id,
					eventId: event.id
				}
			);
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
	},

	async recordManualAttendance(actor: AuthActor, input: unknown) {
		const canManage = await accessControlService.userHasPermission(
			actor.userId,
			actor.role,
			'manage_attendance'
		);

		if (!canManage) {
			throw new AuthorizationError();
		}

		const parsed = recordManualAttendanceSchema.safeParse(input);
		if (!parsed.success) {
			throw new ValidationError('Manual attendance data is invalid.', {
				fieldErrors: parsed.error.flatten().fieldErrors
			});
		}

		const [event, member] = await Promise.all([
			eventRepository.findById(parsed.data.eventId),
			memberRepository.findById(parsed.data.memberId)
		]);

		if (!event) {
			throw new NotFoundError('Event not found.', {
				eventId: parsed.data.eventId
			});
		}

		if (!member) {
			throw new NotFoundError('Member not found.', {
				memberId: parsed.data.memberId
			});
		}

		if (event.attendanceMode === 'qr_only') {
			throw new ValidationError('This event only accepts QR attendance.', {
				fieldErrors: {
					eventId: ['This event only accepts QR attendance.']
				}
			});
		}

		const existing = await attendanceRepository.findByMemberAndEvent(
			member.id,
			event.id
		);

		if (existing) {
			throw new ConflictError(
				'This member has already been recorded for the selected event.',
				{
					fieldErrors: {
						memberId: [
							'This member has already been recorded for the selected event.'
						]
					},
					memberId: member.id,
					eventId: event.id
				}
			);
		}

		const record = await attendanceRepository.createRecord({
			memberId: member.id,
			eventId: event.id,
			scannedByUserId: actor.userId,
			source: 'manual',
			status: parsed.data.status,
			notes: parsed.data.notes || null
		});

		return {
			record,
			member,
			event
		};
	}
};
