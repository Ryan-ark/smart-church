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
		if (
			formState.intent === 'create-role' &&
			formState.form &&
			field in formState.form
		) {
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

<section class="panel p-6 sm:p-8">
	<div class="flex flex-wrap items-start justify-between gap-4">
		<div>
			<p class="kicker">Roles</p>
			<h1 class="page-title mt-3">Create a church role</h1>
			<p class="page-copy mt-4">
				Build a custom role from the church permission catalog. System roles
				remain in place, but custom operational roles can now be added safely.
			</p>
		</div>
		<a href="/roles" class="text-sm font-semibold text-brand-strong no-underline">
			Back to roles
		</a>
	</div>

	<form class="mt-8 space-y-6" method="POST" action="?/createRole">
		{#if form?.intent === 'create-role' && form?.message}
			<div class="rounded-3xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger">
				{form.message}
			</div>
		{/if}

		<div class="grid gap-4 lg:grid-cols-2">
			<Input
				id="name"
				name="name"
				label="Role name"
				required
				value={getValue('name')}
				error={getError('name')}
			/>
			<Input
				id="slug"
				name="slug"
				label="Role slug"
				required
				placeholder="ministry-lead"
				value={getValue('slug')}
				error={getError('slug')}
			/>
		</div>

		<Textarea
			id="description"
			name="description"
			label="Description"
			rows={3}
			value={getValue('description')}
			error={getError('description')}
		/>

		<FormField
			label="Permissions"
			forId="permissions"
			error={getError('permissions')}
			hint="Pick the exact church capabilities this role should have."
		>
			{#snippet children()}
				<div class="space-y-6">
					{#each data.permissionGroups as group}
						<section class="rounded-[1.5rem] border border-line bg-canvas/50 p-4">
							<h2 class="font-display text-xl font-semibold text-ink">
								{group.label}
							</h2>
							<div class="mt-4 grid gap-3 md:grid-cols-2">
								{#each group.permissions as permission}
									<label class="flex items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink">
										<input
											type="checkbox"
											name="permissions"
											value={permission.key}
											class="mt-1 h-4 w-4 rounded border-line text-brand focus:ring-brand"
											checked={getSelectedPermissions().includes(permission.key)}
										/>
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

		<div class="flex flex-wrap items-center gap-3">
			<Button type="submit">Create role</Button>
			<a href="/roles" class="text-sm font-semibold text-muted no-underline">Cancel</a>
		</div>
	</form>
</section>
