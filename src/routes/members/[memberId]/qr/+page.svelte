<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<section class="mx-auto grid max-w-5xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
	<div class="panel p-6 sm:p-8">
		<p class="kicker">Member QR</p>
		<h1 class="page-title mt-3">{data.member.fullNameDisplay}</h1>
		<p class="page-copy mt-4">
			This QR code can be used by authorized scanner accounts to record attendance
			for church events.
		</p>

		<div class="mt-6 rounded-[1.75rem] border border-line bg-white p-4 text-sm text-muted">
			<p>Member code: {data.member.memberCode}</p>
			<p class="mt-2">Payload: {data.payload}</p>
		</div>
	</div>

	<div class="panel p-6 sm:p-8">
		<div class="rounded-[1.75rem] border border-line bg-white p-6">
			{@html data.qrSvg}
		</div>
	</div>
</section>
