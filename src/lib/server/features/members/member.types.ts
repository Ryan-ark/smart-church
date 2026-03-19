export type MemberListItem = {
	id: string;
	memberCode: string;
	fullNameDisplay: string;
	firstName: string;
	lastName: string;
	email: string | null;
	phone: string | null;
	membershipStatus: 'active' | 'inactive' | 'visitor';
	ministryName: string | null;
	createdAt: Date;
};
