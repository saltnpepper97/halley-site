export const films: Record<string, { caption: string; description: string }> = {
	field: {
		caption: 'Moving a photo and moving the Field',
		description:
			'Drag the photo over another window, drag empty space to pan, then zoom out until the music player fits alongside both windows.',
	},
	workspaces: {
		caption: 'Sending a terminal to workspace 2',
		description:
			'The left monitor switches to 2 and back. Send the terminal to 2, then follow it. The right monitor stays on 1.',
	},
	tiling: {
		caption: 'From floating windows to tiles and back',
		description:
			'Tile the editor and browser, open a terminal to split the browser tile, swap the two right tiles, then turn tiling off.',
	},
	carry: {
		caption: 'Taking a photo to another workspace',
		description:
			'Pick up the photo, switch to workspace 2 with its thumbnail in the drawer, then put the photo down at its original size.',
	},
	browse: {
		caption: 'Bringing a hidden photo here',
		description:
			'Browse shows three hidden windows. Type mo to narrow the list, bring the photo beside the editor, then send it back without moving the view.',
	},
	pins: {
		caption: 'Keeping the player in view',
		description:
			'Pin the music player, pan, zoom out and switch workspaces. The player holds its screen position until you unpin it.',
	},
	'alt-tab': {
		caption: 'Switching between recent windows',
		description:
			'Hold Alt and press Tab three times to preview the terminal, photo and player on this workspace. Shift+Tab steps back to the photo. Release Alt to raise it in place.',
	},
	'zoom-fit': {
		caption: 'Finding a photo beyond the screen',
		description:
			'Fit both windows on the current workspace, cancel with Escape, then fit again and click the photo to centre it.',
	},
	decay: {
		caption: 'Decay is optional and off by default.',
		description:
			'With Decay enabled, typing starts a 45-second wait, shortened here. The terminal and previous editor stay clear. Moving the pointer restores the other windows.',
	},
};
