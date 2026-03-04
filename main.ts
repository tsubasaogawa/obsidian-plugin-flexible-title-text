import { Plugin } from "obsidian";

export default class FixedTitlePlugin extends Plugin {
	async onload() {
		this.updateTitle();

		// Re-apply when the active leaf changes (e.g. file opens change default title)
		this.registerEvent(
			this.app.workspace.on("active-leaf-change", () => {
				this.updateTitle();
			})
		);

		// Re-apply on layout-ready in case title is overwritten during startup
		this.app.workspace.onLayoutReady(() => {
			this.updateTitle();
		});
	}

	onunload() {
		// Nothing to clean up — Obsidian will restore the title on its own
	}

	private updateTitle() {
		const vaultName = this.app.vault.getName();
		const version = (this.app as any).version ?? "";
		document.title = version
			? `${vaultName} - Obsidian ${version}`
			: `${vaultName} - Obsidian`;
	}
}
