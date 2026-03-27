<script lang="ts">
	import { onMount } from 'svelte';
	import type { ActionData, PageData } from './$types';

	import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser';
	import {
		BarcodeFormat,
		ChecksumException,
		DecodeHintType,
		FormatException,
		NotFoundException
	} from '@zxing/library';
	import Button from '$ui/components/button.svelte';
	import EmptyState from '$ui/components/empty-state.svelte';
	import FormField from '$ui/components/form-field.svelte';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	type ScanFormShape = {
		form?: Record<string, unknown>;
		errors?: Record<string, string[] | undefined>;
		message?: string;
		intent?: string;
		success?: boolean;
		memberName?: string;
	};

	let videoElement = $state<HTMLVideoElement | null>(null);
	let barcodeStatus = $state('Preparing the camera...');
	let scannerReady = $state(false);
	let manualEntryOpen = $state(false);
	let qrValue = $state('');
	let hasDetectedCode = $state(false);

	let codeReader: BrowserMultiFormatReader | null = null;
	let scannerControls: IScannerControls | null = null;

	function getFormState() {
		return (form ?? {}) as ScanFormShape;
	}

	function buildReader() {
		const hints = new Map();
		hints.set(DecodeHintType.POSSIBLE_FORMATS, [
			BarcodeFormat.QR_CODE,
			BarcodeFormat.CODE_128,
			BarcodeFormat.CODE_39,
			BarcodeFormat.EAN_13,
			BarcodeFormat.EAN_8,
			BarcodeFormat.UPC_A,
			BarcodeFormat.UPC_E
		]);
		hints.set(DecodeHintType.TRY_HARDER, true);

		return new BrowserMultiFormatReader(hints);
	}

	function stopScanner() {
		scannerControls?.stop();
		scannerControls = null;
		codeReader = null;
		scannerReady = false;
	}

	function isRecoverableScanError(error: unknown) {
		return (
			error instanceof NotFoundException ||
			error instanceof ChecksumException ||
			error instanceof FormatException
		);
	}

	async function startScanner() {
		if (!videoElement || !navigator.mediaDevices || hasDetectedCode) {
			return;
		}

		stopScanner();
		barcodeStatus = 'Requesting camera access...';

		try {
			codeReader = buildReader();
			scannerControls = await codeReader.decodeFromConstraints(
				{
					audio: false,
					video: {
						facingMode: { ideal: 'environment' },
						width: { ideal: 1280 },
						height: { ideal: 720 }
					}
				},
				videoElement,
				(result, error) => {
					if (result && !hasDetectedCode) {
						const detectedCode = result.getText()?.trim();

						if (detectedCode) {
							qrValue = detectedCode;
							hasDetectedCode = true;
							manualEntryOpen = false;
							scannerReady = true;
							barcodeStatus =
								'Code captured. Confirm the event and record the attendance.';
							scannerControls?.stop();
							scannerControls = null;
						}

						return;
					}

					if (error && !isRecoverableScanError(error)) {
						barcodeStatus =
							'Camera is active, but decoding failed. Try a clearer code or use manual entry.';
					}
				}
			);

			scannerReady = true;
			barcodeStatus = 'Point the frame at a member QR or barcode.';
		} catch {
			stopScanner();
			barcodeStatus = 'Camera access was blocked or unavailable. Use manual entry instead.';
		}
	}

	function scanNext() {
		hasDetectedCode = false;
		qrValue = '';
		barcodeStatus = 'Point the frame at the next member QR or barcode.';
		void startScanner();
	}

	$effect(() => {
		const currentQrValue =
			typeof getFormState().form?.qrValue === 'string'
				? String(getFormState().form?.qrValue)
				: '';

		if (currentQrValue) {
			qrValue = currentQrValue;
			hasDetectedCode = true;
			stopScanner();
		}

		if (getFormState().success) {
			manualEntryOpen = false;
			hasDetectedCode = true;
			stopScanner();
		}
	});

	onMount(() => {
		if (data.canScan && data.events.length > 0) {
			void startScanner();
		}

		return () => {
			stopScanner();
		};
	});
</script>

<section class="workspace-page">
	<header class="page-header scanner-stage text-white">
		<div class="page-header-grid">
			<div>
				<p class="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">
					Check-in Station
				</p>
				<h1 class="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
					Desktop QR scanner workspace
				</h1>
				<p class="mt-4 max-w-3xl text-sm leading-7 text-white/72 sm:text-base">
					Keep the camera in the center, the selected event visible, and the confirmation controls
					alongside the live feed.
				</p>
			</div>

			<div class="action-strip">
				<Button
					type="button"
					variant="ghost"
					class="border-white/15 bg-white/10 text-white hover:bg-white/18"
					onclick={() => (manualEntryOpen = !manualEntryOpen)}
				>
					{manualEntryOpen ? 'Hide manual entry' : 'Paste QR manually'}
				</Button>
				{#if hasDetectedCode}
					<Button
						type="button"
						variant="ghost"
						class="border-white/15 bg-white/10 text-white hover:bg-white/18"
						onclick={scanNext}
					>
						Scan next
					</Button>
				{/if}
			</div>
		</div>
	</header>

	{#if !data.canScan}
		<EmptyState
			title="Scanner access is restricted"
			copy="Your current role does not have permission to record QR attendance."
		/>
	{:else if data.events.length === 0}
		<EmptyState
			title="No active events to scan into"
			copy="Create an event first so attendance can be recorded against it."
		/>
	{:else}
		<div class="grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_24rem]">
			<section class="scanner-stage overflow-hidden rounded-[2rem] p-5 text-white sm:p-6">
				<div class="flex items-center justify-between gap-4">
					<div>
						<p class="text-xs font-semibold uppercase tracking-[0.18em] text-white/58">
							Camera feed
						</p>
						<p class="mt-2 text-sm text-white/72">{barcodeStatus}</p>
					</div>
					{#if scannerReady}
						<span class="badge-muted border-white/10 bg-white/10 text-white/75">
							Live scanner
						</span>
					{/if}
				</div>

				<div class="relative mt-6 overflow-hidden rounded-[2rem] border border-white/10 bg-black">
					<video
						bind:this={videoElement}
						class="h-[26rem] w-full object-cover xl:h-[34rem]"
						muted
						playsinline
					></video>

					<div class="absolute inset-0 grid place-items-center px-6 py-10">
						<div class="scanner-frame"></div>
					</div>

					<div class="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink via-ink/70 to-transparent px-5 pb-6 pt-16">
						<p class="text-center text-sm text-white/80">{barcodeStatus}</p>
					</div>
				</div>
			</section>

			<aside class="space-y-6">
				<section class="scanner-control-card">
					<p class="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
						Selected event
					</p>
					<form class="mt-4 space-y-5" method="POST" action="?/recordAttendance">
						<FormField
							label="Event"
							forId="eventId"
							error={getFormState().intent === 'record-attendance'
								? getFormState().errors?.eventId?.[0]
								: undefined}
						>
							{#snippet children()}
								<select
									id="eventId"
									name="eventId"
									class="w-full rounded-[1.15rem] border border-white/10 bg-white/10 px-4 py-3.5 text-sm text-white focus:border-brand-soft focus:ring-brand-soft"
								>
									{#each data.events as event}
										<option
											value={event.id}
											selected={(typeof getFormState().form?.eventId === 'string'
												? String(getFormState().form?.eventId)
												: data.selectedEventId || data.events[0]?.id) === event.id}
										>
											{event.title} - {new Date(event.eventDate).toLocaleString()}
										</option>
									{/each}
								</select>
							{/snippet}
						</FormField>

						{#if getFormState().success}
							<div class="rounded-[1.5rem] border border-success/20 bg-success/10 p-5 text-white">
								<p class="text-xs font-semibold uppercase tracking-[0.18em] text-white/65">
									Attendance recorded
								</p>
								<h2 class="mt-3 font-display text-3xl font-semibold">
									{getFormState().memberName || 'Member recorded'}
								</h2>
								<p class="mt-3 text-sm leading-6 text-white/78">{getFormState().message}</p>
								<div class="mt-5">
									<Button
										type="button"
										class="bg-white text-brand-strong hover:bg-white/92"
										onclick={scanNext}
									>
										Scan next
									</Button>
								</div>
							</div>
						{:else}
							{#if getFormState().message}
								<div class="rounded-[1.35rem] border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-white">
									{getFormState().message}
								</div>
							{/if}

							{#if manualEntryOpen}
								<FormField
									label="Code value"
									forId="qrValue"
									error={getFormState().intent === 'record-attendance'
										? getFormState().errors?.qrValue?.[0]
										: undefined}
									hint="Paste the QR or barcode payload only if the camera cannot capture it."
								>
									{#snippet children()}
										<input
											id="qrValue"
											name="qrValue"
											class="w-full rounded-[1.15rem] border border-white/10 bg-white/10 px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:border-brand-soft focus:ring-brand-soft"
											bind:value={qrValue}
											placeholder="smart-church://member/... or barcode value"
											required
										/>
									{/snippet}
								</FormField>
							{:else}
								<div class="rounded-[1.35rem] border border-white/10 bg-white/6 px-4 py-4">
									<p class="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">
										Detected code
									</p>
									<p class="mt-3 break-all text-sm leading-6 text-white/80">
										{qrValue || 'Waiting for camera capture...'}
									</p>
								</div>
								<input type="hidden" name="qrValue" value={qrValue} />
							{/if}

							<Button type="submit" block class="bg-white text-brand-strong hover:bg-white/92">
								Record attendance
							</Button>
						{/if}
					</form>
				</section>

				<section class="scanner-control-card">
					<p class="text-xs font-semibold uppercase tracking-[0.18em] text-white/55">
						Operator notes
					</p>
					<div class="mt-4 space-y-3 text-sm leading-6 text-white/75">
						<p>Keep the event selected before scanning the next attendee.</p>
						<p>The camera now supports QR plus common 1D barcode formats through ZXing.</p>
						<p>Use manual entry only if the camera cannot capture the code clearly.</p>
					</div>
				</section>
			</aside>
		</div>
	{/if}
</section>
