import type { PageServerLoad } from './$types';

import { requireAuth } from '$server/auth/guards';
import { dashboardService } from '$server/features/dashboard/dashboard.service';

export const load: PageServerLoad = async (event) => {
	requireAuth(event);

	return {
		summary: await dashboardService.getSummary()
	};
};
