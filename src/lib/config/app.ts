export const projectStatuses = ['active', 'paused', 'archived'] as const;

export type ProjectStatus = (typeof projectStatuses)[number];

export const appConfig = {
	name: 'Smart Church',
	description:
		'A church operations platform for members, attendance, livestreams, and role-aware administration.'
} as const;
