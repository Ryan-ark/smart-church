<script lang="ts">
	import type { PageData } from './$types';

	import Button from '$ui/components/button.svelte';

	let { data }: { data: PageData } = $props();
</script>

<section class="workspace-page">
	<header class="page-header">
		<div class="page-header-grid">
			<div>
				<p class="kicker">Access Control</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
					Church roles and permissions
				</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					Use this screen as an administrative registry. Keep system roles readable, expose permission summaries, and move full editing to the dedicated create and edit routes.
				</p>
			</div>

			<div class="action-strip">
				<span class="badge-muted">{data.roles.length} roles</span>
				{#if data.canManageRoles}
					<a href="/roles/create">
						<Button>Create role</Button>
					</a>
				{/if}
			</div>
		</div>
	</header>

	<div class="workspace-grid">
		<section class="section-card">
			<div class="space-y-4">
				{#each data.roles as role}
					<article class="desktop-surface p-5">
						<div class="flex flex-wrap items-start justify-between gap-3">
							<div>
								<h2 class="font-display text-2xl font-semibold text-ink">{role.name}</h2>
								<p class="mt-2 text-sm leading-6 text-muted">{role.description}</p>
							</div>
							<div class="flex flex-wrap gap-2">
								<span class="badge-brand">{role.slug}</span>
								{#if role.isSystemRole}
									<span class="badge border border-warning/30 bg-warning/10 text-warning">System role</span>
								{/if}
							</div>
						</div>

						<div class="mt-5 flex flex-wrap gap-2">
							{#each role.permissions.slice(0, 6) as permission}
								<span class="badge-muted">{permission}</span>
							{/each}
							{#if role.permissions.length > 6}
								<span class="badge-muted">+{role.permissions.length - 6} more</span>
							{/if}
						</div>

						{#if data.canManageRoles}
							<div class="mt-5 border-t border-line/80 pt-5">
								<a href={`/roles/${role.id}/edit`} class="text-sm font-semibold text-brand-strong no-underline">
									Edit role
								</a>
							</div>
						{/if}
					</article>
				{/each}
			</div>
		</section>

		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Reading Guide</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
					Permission summaries
				</h2>
				<p class="mt-4 text-sm leading-7 text-muted">
					This index only exposes a summarized view. Use the editor routes to review the full permission matrix or update a role safely.
				</p>
			</section>
		</aside>
	</div>
</section>
