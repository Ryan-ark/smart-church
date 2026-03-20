<script lang="ts">
	import type { ActionData, PageData } from './$types';

	import Button from '$ui/components/button.svelte';
	import Input from '$ui/components/input.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	function getLoginValue(field: 'email' | 'password') {
		if (form?.form && field in form.form) {
			const value = form.form[field];
			return typeof value === 'string' ? value : '';
		}

		return '';
	}

	function getLoginError(field: 'email' | 'password') {
		if (!form?.errors) {
			return undefined;
		}

		const errors = form.errors as Record<string, string[] | undefined>;
		const value = errors[field];
		return Array.isArray(value) ? value[0] : undefined;
	}
</script>

<section class="auth-mobile-shell">
	<div class="auth-hero-card rounded-[2rem] p-8 text-white sm:p-10">
		<div
			class="inline-flex h-14 w-14 items-center justify-center rounded-[1.35rem] bg-white/12 text-lg font-semibold uppercase tracking-[0.24em] backdrop-blur"
		>
			SC
		</div>

		<p
			class="mt-8 text-xs font-semibold uppercase tracking-[0.24em] text-white/70"
		>
			Church Access
		</p>
		<h1
			class="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl"
		>
			Sign in to Smart Church
		</h1>
		<p class="mt-4 max-w-md text-sm leading-7 text-white/78 sm:text-base">
			A calm mobile workspace for members, attendance, scanning, and live
			ministry operations.
		</p>

		<div class="mt-8 space-y-3 text-sm text-white/72">
			<p>Admins manage users, roles, and church configuration.</p>
			<p>Staff keep members and attendance moving from the same app.</p>
			<p>
				Scanner and viewer roles only see the flows they are allowed to use.
			</p>
		</div>
	</div>

	<form class="panel space-y-6 rounded-[2rem] p-6 sm:p-8" method="POST">
		<div class="space-y-3">
			<p class="kicker">Welcome Back</p>
			<h2 class="font-display text-3xl font-semibold tracking-tight text-ink">
				Use your email and password
			</h2>
			<p class="text-sm leading-6 text-muted">
				Keep the sign-in flow short so the main church tasks stay one tap away.
			</p>
		</div>

		{#if form?.message}
			<div
				class="rounded-[1.4rem] border border-danger/30 bg-danger/5 px-4 py-3 text-sm text-danger"
			>
				{form.message}
			</div>
		{/if}

		<div class="space-y-4">
			<Input
				id="email"
				name="email"
				type="email"
				label="Email"
				autocomplete="email"
				placeholder="admin@example.com"
				required
				value={getLoginValue('email')}
				error={getLoginError('email')}
			/>

			<Input
				id="password"
				name="password"
				type="password"
				label="Password"
				autocomplete="current-password"
				required
				value={getLoginValue('password')}
				error={getLoginError('password')}
			/>
		</div>

		<input type="hidden" name="next" value={data.next} />

		<Button type="submit" block class="min-h-14 bg-ink hover:bg-ink/92"
			>Sign in</Button
		>

		<div
			class="rounded-[1.4rem] border border-line/80 bg-canvas/70 px-4 py-4 text-sm text-muted"
		>
			Session authentication and permission checks stay server-validated after
			sign-in.
		</div>
	</form>
</section>
