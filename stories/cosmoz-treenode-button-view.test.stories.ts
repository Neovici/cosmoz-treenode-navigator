import { building07Icon } from '@neovici/cosmoz-icons/untitled';
import { DefaultTree } from '@neovici/cosmoz-tree/cosmoz-default-tree';
import type { Meta, StoryObj } from '@storybook/web-components';
import { html, render } from 'lit-html';
import {
	findByShadowTestId,
	queryByShadowTestId,
} from 'shadow-dom-testing-library';
import { expect, userEvent, waitFor } from 'storybook/test';
import '../src/cosmoz-treenode-button-view';
import { treeSource } from '../src/util/source';
import { adminFilesTree } from './data/tree-data';
import { findRow, selectedNames } from './test-helpers';

const tree = new DefaultTree(adminFilesTree);

const meta: Meta = {
	title: 'Tests/CosmozTreenodeButtonView',
};

export default meta;

type Story = StoryObj;

export const WithShowReset: Story = {
	render: () => html`
		<div style="padding: 20px;">
			<cosmoz-treenode-button-view
				.tree=${tree}
				.nodePath=${'1.2.3'}
				show-reset
			></cosmoz-treenode-button-view>
		</div>
	`,
	play: async ({ canvasElement, step }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement & { nodePath: string };

		await step(
			'Reset button is shown when showReset is true and node is selected',
			async () => {
				await waitFor(async () => {
					const resetButton = await findByShadowTestId(el, 'reset-button');
					expect(resetButton).toBeTruthy();
				});
			},
		);

		await step('Reset button clears selection', async () => {
			const resetButton = await findByShadowTestId(el, 'reset-button');
			await userEvent.click(resetButton);

			await waitFor(() => {
				expect(el.nodePath).toBe('');
				// Reset button should disappear when no node is selected
				const resetButtonAfter = queryByShadowTestId(el, 'reset-button');
				expect(resetButtonAfter).toBeNull();
			});
		});
	},
};

export const DefaultIcon: Story = {
	render: () => html`
		<div style="padding: 20px;">
			<cosmoz-treenode-button-view .tree=${tree}></cosmoz-treenode-button-view>
		</div>
	`,
	play: async ({ canvasElement }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement;
		const building = document.createElement('div');
		render(building07Icon(), building);
		const expected = building.querySelector('path')?.getAttribute('d');

		await waitFor(() => {
			const icons = [
				...el.shadowRoot!.querySelectorAll('.default-icon path'),
			].map((path) => path.getAttribute('d'));
			expect(icons).toEqual([expected, expected]);
		});
	},
};

export const DefaultIconSizeAndColor: Story = {
	render: () => html`
		<div style="padding: 20px;">
			<cosmoz-treenode-button-view
				.tree=${tree}
				.opened=${true}
				size="sm"
			></cosmoz-treenode-button-view>
		</div>
	`,
	play: async ({ canvasElement }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement;

		await waitFor(() => {
			const widths = [...el.shadowRoot!.querySelectorAll('.default-icon')].map(
				(icon) => icon.getBoundingClientRect().width,
			);
			expect(widths).toEqual([14, 20]);
		});

		const probe = document.createElement('span');
		probe.style.color = 'var(--cz-color-fg-tertiary)';
		canvasElement.append(probe);
		const icon = el.shadowRoot!.querySelector('cosmoz-button .default-icon')!;
		expect(getComputedStyle(icon).color).toBe(getComputedStyle(probe).color);
		probe.remove();
	},
};

export const WithoutReset: Story = {
	render: () => html`
		<div style="padding: 20px;">
			<cosmoz-treenode-button-view
				.tree=${tree}
				.nodePath=${'1.2.3'}
			></cosmoz-treenode-button-view>
		</div>
	`,
	play: async ({ canvasElement, step }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement;

		await step('Reset button is hidden when showReset is false', async () => {
			await waitFor(() => {
				const resetButton = queryByShadowTestId(el, 'reset-button');
				expect(resetButton).toBeNull();
			});
		});
	},
};

export const DialogInteraction: Story = {
	render: () => html`
		<div style="padding: 20px;">
			<cosmoz-treenode-button-view .tree=${tree}></cosmoz-treenode-button-view>
		</div>
	`,
	play: async ({ canvasElement, step }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement;

		await step('Opens dialog on button click', async () => {
			const openButton = await findByShadowTestId(el, 'open-button');
			await userEvent.click(openButton);

			await waitFor(async () => {
				const dialog = (await findByShadowTestId(
					el,
					'dialog',
				)) as HTMLDialogElement;
				expect(dialog.open).toBe(true);
			});
		});

		await step(
			'The icon-only close button has a native accessible name',
			async () => {
				const close = el.shadowRoot!.querySelector('header cosmoz-button')!;
				expect(
					close.shadowRoot!.querySelector('button')!.getAttribute('aria-label'),
				).toBe('Close');
			},
		);

		await step('Closes dialog on cancel button click', async () => {
			const dialog = (await findByShadowTestId(
				el,
				'dialog',
			)) as HTMLDialogElement;
			const cancelButton = await findByShadowTestId(el, 'cancel-button');
			await userEvent.click(cancelButton);

			await waitFor(() => {
				expect(dialog.open).toBe(false);
			});
		});
	},
};

export const SelectButtonInteraction: Story = {
	render: () => html`
		<div style="padding: 20px;">
			<cosmoz-treenode-button-view .tree=${tree}></cosmoz-treenode-button-view>
		</div>
	`,
	play: async ({ canvasElement, step }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement & { nodePath: string };

		const openDialog = async () => {
			const openButton = await findByShadowTestId(el, 'open-button');
			await userEvent.click(openButton);
			await waitFor(async () => {
				const dialog = (await findByShadowTestId(
					el,
					'dialog',
				)) as HTMLDialogElement;
				expect(dialog.open).toBe(true);
			});
		};

		const getNavigator = () =>
			el.shadowRoot?.querySelector('cosmoz-treenode-navigator') as HTMLElement;

		const getSelectButton = async () =>
			(await findByShadowTestId(el, 'select-button')) as HTMLElement;

		const getCancelButton = async () =>
			await findByShadowTestId(el, 'cancel-button');

		await step('Select button is initially disabled', async () => {
			await openDialog();

			await waitFor(async () => {
				const selectButton = await getSelectButton();
				expect(selectButton).toBeTruthy();
				expect(selectButton.hasAttribute('disabled')).toBe(true);
			});
		});

		await step('Single-clicking a node enables the Select button', async () => {
			await userEvent.click(await findRow(getNavigator(), 'C:'));

			await waitFor(async () => {
				const selectButton = await getSelectButton();
				expect(selectButton.hasAttribute('disabled')).toBe(false);
			});
		});

		await step(
			'Clicking Select confirms selection and closes dialog',
			async () => {
				const selectButton = await getSelectButton();
				await userEvent.click(selectButton);

				await waitFor(async () => {
					const dialog = (await findByShadowTestId(
						el,
						'dialog',
					)) as HTMLDialogElement;
					expect(dialog.open).toBe(false);
					// nodePath should be updated (C: drive has path '1')
					expect(el.nodePath).toBe('1');
				});
			},
		);

		await step(
			'Cancel after highlighting does not change nodePath',
			async () => {
				// Store current nodePath
				const previousNodePath = el.nodePath;

				await openDialog();

				// C: is current, so its children are open: highlight one of them
				const navigator = getNavigator();
				await userEvent.click(await findRow(navigator, 'Users'));
				expect(selectedNames(navigator)).toEqual(['Users']);

				// Verify Select button is enabled
				await waitFor(async () => {
					const selectButton = await getSelectButton();
					expect(selectButton.hasAttribute('disabled')).toBe(false);
				});

				// Click Cancel
				const cancelButton = await getCancelButton();
				await userEvent.click(cancelButton);

				await waitFor(async () => {
					const dialog = (await findByShadowTestId(
						el,
						'dialog',
					)) as HTMLDialogElement;
					expect(dialog.open).toBe(false);
					// nodePath should remain unchanged
					expect(el.nodePath).toBe(previousNodePath);
				});
			},
		);

		await step(
			'Double-click on a node selects it and closes dialog',
			async () => {
				await openDialog();

				await userEvent.dblClick(await findRow(getNavigator(), 'Windows'));

				await waitFor(async () => {
					const dialog = (await findByShadowTestId(
						el,
						'dialog',
					)) as HTMLDialogElement;
					expect(dialog.open).toBe(false);
					// nodePath is the double-clicked node, C:/Windows
					expect(el.nodePath).toBe('1.2');
				});
			},
		);
	},
};

export const ExternalDialogControl: Story = {
	render: () => html`
		<div style="padding: 20px;">
			<cosmoz-treenode-button-view
				.tree=${tree}
				.opened=${true}
			></cosmoz-treenode-button-view>
		</div>
	`,
	play: async ({ canvasElement, step }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement & { opened: boolean };

		await step(
			'Dialog opens when opened property is set externally',
			async () => {
				await waitFor(async () => {
					const dialog = (await findByShadowTestId(
						el,
						'dialog',
					)) as HTMLDialogElement;
					expect(dialog.open).toBe(true);
				});
			},
		);

		await step(
			'Dialog closes when opened property is set to false externally',
			async () => {
				el.opened = false;

				await waitFor(async () => {
					const dialog = (await findByShadowTestId(
						el,
						'dialog',
					)) as HTMLDialogElement;
					expect(dialog.open).toBe(false);
				});
			},
		);

		await step(
			'Dialog re-opens when opened property is set to true again',
			async () => {
				el.opened = true;

				await waitFor(async () => {
					const dialog = (await findByShadowTestId(
						el,
						'dialog',
					)) as HTMLDialogElement;
					expect(dialog.open).toBe(true);
				});
			},
		);
	},
};

export const WithInvalidNodePath: Story = {
	render: () => html`
		<div style="padding: 20px;">
			<cosmoz-treenode-button-view
				.tree=${tree}
				.nodePath=${'999.888.777'}
			></cosmoz-treenode-button-view>
		</div>
	`,
	play: async ({ canvasElement, step }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement & { nodePath: string };

		await step('Button shows placeholder text for invalid path', async () => {
			const button = await findByShadowTestId(el, 'open-button');
			expect(button).toBeTruthy();
			expect(button?.textContent?.trim()).toContain('Select a node');
		});

		await step('Opens dialog to root nodes', async () => {
			const openButton = await findByShadowTestId(el, 'open-button');
			await userEvent.click(openButton);

			await waitFor(async () => {
				const dialog = (await findByShadowTestId(
					el,
					'dialog',
				)) as HTMLDialogElement;
				expect(dialog.open).toBe(true);
			});

			const navigator = el.shadowRoot?.querySelector(
				'cosmoz-treenode-navigator',
			) as HTMLElement;

			// The roots are open and nothing is highlighted
			await findRow(navigator, 'C:');
			await findRow(navigator, 'D:');
			expect(selectedNames(navigator)).toEqual([]);
		});

		await step('Can select a node successfully', async () => {
			const navigator = el.shadowRoot?.querySelector(
				'cosmoz-treenode-navigator',
			) as HTMLElement;

			await userEvent.click(await findRow(navigator, 'C:'));

			// Click Select button
			await waitFor(async () => {
				const selectButton = await findByShadowTestId(el, 'select-button');
				expect(selectButton.hasAttribute('disabled')).toBe(false);
			});

			const selectButton = await findByShadowTestId(el, 'select-button');
			await userEvent.click(selectButton);

			await waitFor(async () => {
				const dialog = (await findByShadowTestId(
					el,
					'dialog',
				)) as HTMLDialogElement;
				expect(dialog.open).toBe(false);
				// nodePath should be updated (C: drive has path '1')
				expect(el.nodePath).toBe('1');
			});
		});
	},
};

export const ReopensWithoutCanceledSelection: Story = {
	render: () => {
		const source = treeSource(tree);
		return html`<cosmoz-treenode-button-view
			.source=${{
				...source,
				getPath: (path: string) =>
					new Promise((resolve) =>
						setTimeout(() => resolve(source.getPath(path)), 200),
					),
			}}
			.nodePath=${'1'}
		></cosmoz-treenode-button-view>`;
	},
	play: async ({ canvasElement }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement & { nodePath: string };
		const open = await findByShadowTestId(el, 'open-button');
		await userEvent.click(open);
		const navigator = el.shadowRoot!.querySelector(
			'cosmoz-treenode-navigator',
		) as HTMLElement;
		await waitFor(async () =>
			userEvent.click(await findRow(navigator, 'Users')),
		);
		const select = await findByShadowTestId(el, 'select-button');
		await waitFor(() => expect(select.hasAttribute('disabled')).toBe(false));
		await userEvent.click(await findByShadowTestId(el, 'cancel-button'));
		await userEvent.click(open);
		await findByShadowTestId(navigator, 'loading');
		expect(select.hasAttribute('disabled')).toBe(true);
		await userEvent.click(select);
		expect(el.nodePath).toBe('1');
		await waitFor(() => expect(selectedNames(navigator)).toEqual(['C:']));
	},
};

const deepActiveElement = () => {
	let active = document.activeElement;
	while (active?.shadowRoot?.activeElement) {
		active = active.shadowRoot.activeElement;
	}
	return active;
};

export const FocusesSearchOnOpen: Story = {
	render: () => html`
		<cosmoz-treenode-button-view .tree=${tree}></cosmoz-treenode-button-view>
	`,
	play: async ({ canvasElement }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement & { opened: boolean };
		const search = async () =>
			(await findByShadowTestId(el, 'search-input')).shadowRoot!.querySelector(
				'input',
			);
		await userEvent.click(await findByShadowTestId(el, 'open-button'));
		await waitFor(async () => expect(deepActiveElement()).toBe(await search()));
		await userEvent.keyboard('{Escape}');
		await waitFor(() => expect(el.opened).toBe(false));
		await userEvent.click(await findByShadowTestId(el, 'open-button'));
		await waitFor(async () => expect(deepActiveElement()).toBe(await search()));
	},
};

export const ReopensAfterCloseRequest: Story = {
	render: () => html`
		<cosmoz-treenode-button-view .tree=${tree}></cosmoz-treenode-button-view>
	`,
	play: async ({ canvasElement }) => {
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement & { opened: boolean };
		const open = await findByShadowTestId(el, 'open-button');
		const dialog = (await findByShadowTestId(
			el,
			'dialog',
		)) as HTMLDialogElement;
		await userEvent.click(open);
		await waitFor(() => expect(dialog.open).toBe(true));
		// The same as the back button on mobile
		dialog.requestClose();
		await waitFor(() => expect(dialog.open).toBe(false));
		expect(el.opened).toBe(false);
		await userEvent.click(open);
		await waitFor(() => expect(dialog.open).toBe(true));
	},
};

export const EscapeClosesTheTopDialogFirst: Story = {
	render: () => html`
		<cosmoz-treenode-button-view .tree=${tree}></cosmoz-treenode-button-view>
		<dialog>On top</dialog>
	`,
	play: async ({ canvasElement }) => {
		// A native dialog only reacts to real keys, which Storybook itself can't press
		const browser = await import('vitest/browser').catch(() => undefined);
		if (!browser) return;
		const el = canvasElement.querySelector(
			'cosmoz-treenode-button-view',
		) as HTMLElement & { opened: boolean };
		const top = canvasElement.querySelector('dialog') as HTMLDialogElement;
		await browser.userEvent.click(await findByShadowTestId(el, 'open-button'));
		await waitFor(() => expect(el.opened).toBe(true));
		top.showModal();
		await browser.userEvent.keyboard('{Escape}');
		await waitFor(() => expect(top.open).toBe(false));
		expect(el.opened).toBe(true);
		await browser.userEvent.keyboard('{Escape}');
		await waitFor(() => expect(el.opened).toBe(false));
	},
};
