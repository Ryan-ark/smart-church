import { memberRepository } from './member.repository';

export const memberQueries = {
	listMembers: (search = '') => memberRepository.list(search),
	listMinistries: () => memberRepository.listMinistries(),
	countMembers: () => memberRepository.countMembers()
};
