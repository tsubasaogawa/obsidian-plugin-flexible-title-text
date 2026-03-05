import { Plugin, PluginSettingTab, App, Setting } from "obsidian";

interface FlexibleTitleTextPluginSettings {
	titleTemplate: string;
}

const DEFAULT_SETTINGS: FlexibleTitleTextPluginSettings = {
	titleTemplate: "{vaultName} - Obsidian {version}",
};

export default class FlexibleTitleTextPlugin extends Plugin {
	settings: FlexibleTitleTextPluginSettings;

	async onload() {
		await this.loadSettings();
		this.addSettingTab(new FlexibleTitleTextSettingTab(this.app, this));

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

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}

	updateTitle() {
		const vaultName = this.app.vault.getName();
		const version = (this.app as any).version ?? "";
		document.title = this.settings.titleTemplate
			.replace(/\{vaultName\}/g, vaultName)
			.replace(/\{version\}/g, version);
	}
}

class FlexibleTitleTextSettingTab extends PluginSettingTab {
	plugin: FlexibleTitleTextPlugin;

	constructor(app: App, plugin: FlexibleTitleTextPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		new Setting(containerEl)
			.setName("Title template")
			.setDesc(
				"Template for the window title. Use {vaultName} for the vault name and {version} for the Obsidian version."
			)
			.addText((text) =>
				text
					.setPlaceholder(DEFAULT_SETTINGS.titleTemplate)
					.setValue(this.plugin.settings.titleTemplate)
					.onChange(async (value) => {
						this.plugin.settings.titleTemplate = value;
						await this.plugin.saveSettings();
						this.plugin.updateTitle();
					})
			);
	}
}
