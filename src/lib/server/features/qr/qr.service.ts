import QRCode from 'qrcode';

export const qrService = {
	getMemberPayload(qrToken: string) {
		return `smart-church://member/${qrToken}`;
	},

	async renderMemberSvg(qrToken: string) {
		return QRCode.toString(this.getMemberPayload(qrToken), {
			type: 'svg',
			margin: 1,
			width: 256,
			color: {
				dark: '#1E3A8A',
				light: '#FFFFFF'
			}
		});
	}
};
