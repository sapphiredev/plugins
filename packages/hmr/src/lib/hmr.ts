import { type Piece, type Store, Result, container } from '@sapphire/framework';
import { watch, type ChokidarOptions } from 'chokidar';
import { relative, resolve } from 'node:path';

export interface HMROptions extends ChokidarOptions {
	enabled?: boolean;
	silent?: boolean;
}

/**
 * Watches the piece directories of all {@link Store | stores} registered in {@link container.stores}.
 *
 * HMR is enabled by default. Set `enabled` to `false` to skip watching or `silent` to `true` to suppress
 * informational logs. All other {@link HMROptions | options} are passed to {@link https://github.com/paulmillr/chokidar | chokidar}.
 */
export function start({ enabled = true, silent = false, ...options }: HMROptions = {}) {
	// Do not enable plugin when enabled is false
	if (!enabled) return;

	if (!silent) container.logger.info('[HMR-Plugin]: Enabled. Watching for piece changes.');

	for (const store of container.stores.values()) {
		watch([...store.paths], options)
			.on('change', async (path) => handlePiecePathUpdate(store, resolve(options.cwd ?? '.', path), silent))
			.on('unlink', async (path) => handlePiecePathDelete(store, resolve(options.cwd ?? '.', path), silent));
	}
}

async function handlePiecePathDelete(store: Store<Piece>, path: string, silent: boolean) {
	if (!store.strategy.filter(path)) return;

	const pieceToDelete = store.find((piece) => piece.location.full === path);
	if (!pieceToDelete) return;

	const result = await Result.fromAsync(async () => {
		await pieceToDelete.unload();
		if (!silent) container.logger.info(`[HMR-Plugin]: Unloaded ${pieceToDelete.name} piece from ${pieceToDelete.store.name} store.`);
	});

	// eslint-disable-next-line promise/prefer-await-to-callbacks
	result.inspectErr((error) =>
		container.logger.error(`[HMR-Plugin]: Failed to unload ${pieceToDelete.name} piece from ${pieceToDelete.store.name} store.`, error)
	);
}

async function handlePiecePathUpdate(store: Store<Piece>, path: string, silent: boolean) {
	if (!store.strategy.filter(path)) return;

	const pieceToUpdate = store.find((piece) => piece.location.full === path);

	const result = await Result.fromAsync(async () => {
		if (pieceToUpdate) {
			await pieceToUpdate.reload();
			if (!silent) container.logger.info(`[HMR-Plugin]: reloaded ${pieceToUpdate.name} piece from ${pieceToUpdate.store.name} store.`);
		} else {
			const rootPath = [...store.paths].find((storePath) => path.startsWith(storePath));
			if (!rootPath) throw new Error(`[HMR-Plugin]: Could not find root path for ${path}.`);

			const piecesLoaded = await store.load(rootPath, relative(rootPath, path));
			const piecesLoadedNames = piecesLoaded.map((piece) => piece.name);
			const piecesLoadedStoreNames = piecesLoaded.map((piece) => piece.store.name);
			if (!silent)
				container.logger.info(
					`[HMR-Plugin]: Loaded ${piecesLoadedNames.join(', ')} piece(s) from ${[...new Set(piecesLoadedStoreNames)].join(', ')} store(s).`
				);
		}
	});

	// eslint-disable-next-line promise/prefer-await-to-callbacks
	result.inspectErr((error) => container.logger.error(`[HMR-Plugin]: Failed to load pieces from ${path}.`, error));
}
