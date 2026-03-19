<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<section class="panel p-6 sm:p-8">
	<div class="flex items-center justify-between gap-4">
		<div>
			<p class="kicker">Roles</p>
			<h1 class="page-title mt-3">Church roles and permissions</h1>
			<p class="page-copy mt-4">
				This first pass exposes the seeded system roles and their effective
				permissions so admin users can verify the access model.
			</p>
		</div>
		<p class="text-sm text-muted">{data.roles.length} role(s)</p>
	</div>

	<div class="mt-8 space-y-6">
		{#each data.roles as role}
			<section class="rounded-[1.75rem] border border-line bg-white/90 p-5">
				<div class="flex flex-wrap items-start justify-between gap-3">
					<div>
						<h2 class="font-display text-2xl font-semibold text-ink">
							{role.name}
						</h2>
						<p class="mt-1 text-sm text-muted">{role.description}</p>
					</div>
					<span class="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-strong">
						{role.slug}
					</span>
				</div>

				<div class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
					{#each data.permissionKeys as permission}
						<div class={`rounded-2xl border px-4 py-3 text-sm ${role.permissions.includes(permission) ? 'border-success/30 bg-success/5 text-ink' : 'border-line bg-canvas/60 text-muted'}`}>
							{permission}
						</div>
					{/each}
				</div>
			</section>
		{/each}
	</div>
</section>
