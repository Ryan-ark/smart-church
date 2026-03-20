<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import FormField from '$ui/components/form-field.svelte';
	import Input from '$ui/components/input.svelte';
	import Textarea from '$ui/components/textarea.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	type FormShape = {
		form?: Record<string, unknown>;
		errors?: Record<string, string[] | undefined>;
		message?: string;
		intent?: string;
	};

	function getFormState(): FormShape {
		return (form ?? {}) as FormShape;
	}

	function getValue(field: 'name' | 'slug' | 'description') {
		const formState = getFormState();
		if (formState.intent === 'create-role' && formState.form && field in formState.form) {
			const value = formState.form[field];
			return typeof value === 'string' ? value : '';
		}
		return '';
	}

	function getSelectedPermissions() {
		const formState = getFormState();
		if (formState.intent === 'create-role' && formState.form?.permissions) {
			const value = formState.form.permissions;
			return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];
		}
		return [];
	}

	function getError(field: 'name' | 'slug' | 'description' | 'permissions') {
		const formState = getFormState();
		if (formState.intent !== 'create-role' || !formState.errors) {
			return undefined;
		}
		const value = formState.errors[field];
		return Array.isArray(value) ? value[0] : undefined;
	}
</script>

<section class="workspace-page">
	<header class="page-header">
		<div class="page-header-grid">
			<div>
				<p class="kicker">Role Builder</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">Create a church role</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-muted sm:text-base">
					Build a custom role from the church permission catalog. Keep the editor manageable by working in grouped permissions rather than one long unstructured list.
				</p>
			</div>
			<div class="action-strip">
				<a href="/roles">
					<Button variant="ghost">Back to roles</Button>
				</a>
			</div>
		</div>
	</header>

	<div class="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
		<section class="section-card">
			<form class="space-y-6" method="POST" action="?/createRole">
				{#if form?.intent === 'create-role' && form?.message}
					<div class="rounded-[1.35rem] border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">{form.message}</div>
				{/if}

				<div class="grid gap-4 lg:grid-cols-2">
					<Input id="name" name="name" label="Role name" required value={getValue('name')} error={getError('name')} />
					<Input id="slug" name="slug" label="Role slug" required placeholder="ministry-lead" value={getValue('slug')} error={getError('slug')} />
				</div>

				<Textarea id="description" name="description" label="Description" rows={3} value={getValue('description')} error={getError('description')} />

				<FormField label="Permissions" forId="permissions" error={getError('permissions')} hint="Pick the exact church capabilities this role should have.">
					{#snippet children()}
						<div class="space-y-6">
							{#each data.permissionGroups as group}
								<section class="desktop-surface p-5">
									<h2 class="font-display text-xl font-semibold text-ink">{group.label}</h2>
									<div class="mt-4 grid gap-3 md:grid-cols-2">
										{#each group.permissions as permission}
											<label class="desktop-surface flex items-start gap-3 px-4 py-4 text-sm text-ink">
												<input type="checkbox" name="permissions" value={permission.key} class="mt-1 h-4 w-4 rounded border-line text-brand focus:ring-brand" checked={getSelectedPermissions().includes(permission.key)} />
												<span class="space-y-1">
													<span class="block font-semibold">{permission.key}</span>
													<span class="block text-muted">{permission.description}</span>
												</span>
											</label>
										{/each}
									</div>
								</section>
							{/each}
						</div>
					{/snippet}
				</FormField>

				<div class="action-strip">
					<Button type="submit">Create role</Button>
					<a href="/roles">
						<Button type="button" variant="ghost">Cancel</Button>
					</a>
				</div>
			</form>
		</section>

		<aside class="space-y-6">
			<section class="section-card">
				<p class="kicker">Editor Guidance</p>
				<h2 class="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">Keep roles focused</h2>
				<p class="mt-4 text-sm leading-7 text-muted">
					Prefer clear, church-specific roles with only the permissions needed for actual ministry operations and administration.
				</p>
			</section>
		</aside>
	</div>
</section>
