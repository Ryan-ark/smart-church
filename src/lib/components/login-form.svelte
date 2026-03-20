<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

	let {
		emailValue = '',
		passwordValue = '',
		emailError,
		passwordError,
		message,
		next = ''
	}: {
		emailValue?: string;
		passwordValue?: string;
		emailError?: string;
		passwordError?: string;
		message?: string;
		next?: string;
	} = $props();
</script>

<Card.Card>
	<Card.CardHeader class="space-y-2">
		<Card.CardTitle class="text-2xl font-semibold tracking-tight">Sign in</Card.CardTitle>
		<Card.CardDescription>
			Use your email and password to open the church operations workspace.
		</Card.CardDescription>
	</Card.CardHeader>

	<Card.CardContent>
		<form class="grid gap-5" method="POST">
			{#if message}
				<div class="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
					{message}
				</div>
			{/if}

			<div class="grid gap-2">
				<Label for="email">Email</Label>
				<Input
					id="email"
					name="email"
					type="email"
					placeholder="admin@example.com"
					autocomplete="email"
					required
					value={emailValue}
					aria-invalid={Boolean(emailError)}
				/>
				{#if emailError}
					<p class="text-sm text-destructive">{emailError}</p>
				{/if}
			</div>

			<div class="grid gap-2">
				<div class="flex items-center justify-between gap-3">
					<Label for="password">Password</Label>
					<span class="text-muted-foreground text-xs">Server validated</span>
				</div>
				<Input
					id="password"
					name="password"
					type="password"
					autocomplete="current-password"
					required
					value={passwordValue}
					aria-invalid={Boolean(passwordError)}
				/>
				{#if passwordError}
					<p class="text-sm text-destructive">{passwordError}</p>
				{/if}
			</div>

			<input type="hidden" name="next" value={next} />

			<Button type="submit" class="w-full">
				Sign in
			</Button>

			<div class="rounded-md border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
				Access remains permission-scoped after authentication across attendance, members,
				livestreams, and administration.
			</div>
		</form>
	</Card.CardContent>
</Card.Card>
