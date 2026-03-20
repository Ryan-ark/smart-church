<script lang="ts">
	import type { PageData } from './$types';

	import Button from '$ui/components/button.svelte';

	let { data }: { data: PageData } = $props();

	let shareMessage = $state('');

	function getInitials(name: string) {
		return name
			.split(' ')
			.filter(Boolean)
			.slice(0, 2)
			.map((part) => part[0])
			.join('');
	}

	async function shareQr() {
		if (!navigator.share) {
			shareMessage = 'Sharing is not supported in this browser. Use copy or download instead.';
			return;
		}

		try {
			await navigator.share({
				title: `${data.member.fullNameDisplay} QR`,
				text: `Attendance QR for ${data.member.fullNameDisplay}`,
				url: window.location.href
			});
			shareMessage = 'QR card shared successfully.';
		} catch {
			shareMessage = 'Sharing was cancelled or unavailable.';
		}
	}

	async function copyPayload() {
		try {
			await navigator.clipboard.writeText(data.payload);
			shareMessage = 'QR payload copied to the clipboard.';
		} catch {
			shareMessage = 'Unable to copy the QR payload in this browser.';
		}
	}

	function downloadQr() {
		const blob = new Blob([data.qrSvg], { type: 'image/svg+xml;charset=utf-8' });
		const url = URL.createObjectURL(blob);
		const link = document.createElement('a');
		link.href = url;
		link.download = `${data.member.memberCode}-qr.svg`;
		link.click();
		URL.revokeObjectURL(url);
		shareMessage = 'QR card downloaded as an SVG file.';
	}
</script>

<section class="workspace-page workspace-page--narrow">
	<div class="modal-shell static overflow-visible px-0 py-0">
		<div class="modal-card max-w-3xl">
			<div class="flex items-start justify-between gap-4">
				<div>
					<p class="kicker">Member QR Utility</p>
					<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight text-ink">
						{data.member.fullNameDisplay}
					</h1>
					<p class="mt-3 text-sm text-muted">
						{data.member.ministry?.name || data.member.membershipStatus}
						<span class="mx-2">-</span>
						{data.member.memberCode}
					</p>
				</div>

				<a class="mobile-header-back" href="/members" aria-label="Back to members">
					<svg viewBox="0 0 24 24" class="h-5 w-5 fill-none stroke-current stroke-[1.8]">
						<path d="M15 18 9 12l6-6" stroke-linecap="round" stroke-linejoin="round"></path>
					</svg>
				</a>
			</div>

			<div class="mt-8 grid gap-6 lg:grid-cols-[1fr_18rem]">
				<div class="rounded-[1.75rem] border border-line/80 bg-canvas/60 p-6 text-center">
					<div class="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand text-xl font-semibold uppercase tracking-[0.14em] text-white shadow-[var(--shadow-soft)]">
						{getInitials(data.member.fullNameDisplay)}
					</div>

					<div class="mt-6 rounded-[1.75rem] border border-line/80 bg-white p-6 shadow-[var(--shadow-soft)]">
						<div class="mx-auto max-w-[18rem]">
							{@html data.qrSvg}
						</div>
					</div>

					<p class="mt-5 max-w-lg text-sm leading-6 text-muted">
						Present this code to an authorized Smart Church scanner to record attendance for the selected event.
					</p>

					{#if shareMessage}
						<p class="mt-4 inline-flex rounded-full bg-brand-soft/45 px-4 py-2 text-sm text-brand-strong">
							{shareMessage}
						</p>
					{/if}
				</div>

				<aside class="space-y-4">
					<div class="desktop-surface p-5">
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Quick actions</p>
						<div class="mt-4 space-y-3">
							<Button type="button" block class="bg-ink hover:bg-ink/92" onclick={shareQr}>Share QR</Button>
							<Button type="button" variant="ghost" block onclick={copyPayload}>Copy payload</Button>
							<Button type="button" variant="secondary" block onclick={downloadQr}>Download SVG</Button>
							<a class="block" href="/scanner">
								<Button variant="ghost" block>Open scanner</Button>
							</a>
						</div>
					</div>

					<details class="desktop-surface p-5">
						<summary class="cursor-pointer text-sm font-semibold text-ink">View QR payload</summary>
						<p class="mt-3 break-all text-sm leading-6 text-muted">{data.payload}</p>
					</details>
				</aside>
			</div>
		</div>
	</div>
</section>
