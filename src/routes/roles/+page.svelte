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
				Church roles are now editable. System roles stay protected from deletion,
				while custom roles can be created and maintained here.
			</p>
		</div>
		<div class="flex items-center gap-3">
			<p class="text-sm text-muted">{data.roles.length} role(s)</p>
			{#if data.canManageRoles}
				<a href="/roles/create" class="no-underline">
					<span
						class="inline-flex rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm"
					>
						Create role
					</span>
				</a>
			{/if}
		</div>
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
					<div class="flex flex-wrap gap-2">
						<span class="rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-brand-strong">
							{role.slug}
						</span>
						{#if role.isSystemRole}
							<span
								class="rounded-full border border-warning/30 bg-warning/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-warning"
							>
								System role
							</span>
						{/if}
					</div>
				</div>

				<div class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
					{#each role.permissions as permission}
						<div class="rounded-2xl border border-success/30 bg-success/5 px-4 py-3 text-sm text-ink">
							{permission}
						</div>
					{/each}
				</div>

				{#if data.canManageRoles}
					<div class="mt-5 border-t border-line/80 pt-5">
						<a
							href={`/roles/${role.id}/edit`}
							class="text-sm font-semibold text-brand-strong no-underline"
						>
							Edit role
						</a>
					</div>
				{/if}
			</section>
		{/each}
	</div>
</section>
