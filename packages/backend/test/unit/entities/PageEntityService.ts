/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { describe, expect, test, vi } from 'vitest';
import { PageEntityService } from '@/core/entities/PageEntityService.js';
import { MAX_PAGE_BLOCKS } from '@/const.js';
import type { MiPage } from '@/models/Page.js';

function createService() {
	const pagesRepository = { update: vi.fn(async () => undefined) };
	const pageLikesRepository = { exists: vi.fn(async () => false) };
	const driveFilesRepository = { findBy: vi.fn(async () => []) };
	const userEntityService = { pack: vi.fn(async () => ({})) };
	const driveFileEntityService = { pack: vi.fn(async () => ({})), packMany: vi.fn(async () => []) };
	const idService = { parse: () => ({ date: new Date(0) }) };

	const service = new PageEntityService(
		pagesRepository as any,
		pageLikesRepository as any,
		driveFilesRepository as any,
		userEntityService as any,
		driveFileEntityService as any,
		idService as any,
	);
	return { service, pagesRepository, driveFilesRepository };
}

function createPage(content: MiPage['content']): MiPage {
	return {
		id: 'page',
		updatedAt: new Date(0),
		title: 'a',
		name: 'a',
		summary: null,
		alignCenter: false,
		hideTitleWhenPinned: false,
		font: 'sans-serif',
		userId: 'user',
		user: null,
		eyeCatchingImageId: null,
		eyeCatchingImage: null,
		content,
		variables: [],
		script: '',
		visibility: 'public',
		visibleUserIds: [],
		likedCount: 0,
	};
}

describe('PageEntityService', () => {
	describe('pack', () => {
		test('migrates legacy input blocks', async () => {
			const { service, pagesRepository } = createService();
			const page = createPage([
				{ type: 'section', children: [{ type: 'input', inputType: 'number', default: '1' }] },
				{ type: 'input', inputType: 'text' },
			]);

			const packed = await service.pack(page);

			expect(packed.content).toEqual([
				{ type: 'section', children: [{ type: 'numberInput', inputType: 'number', default: 1 }] },
				{ type: 'textInput', inputType: 'text' },
			]);
			expect(pagesRepository.update).toHaveBeenCalledOnce();
		});

		test('does not write back input blocks that cannot be migrated', async () => {
			const { service, pagesRepository } = createService();
			const page = createPage([{ type: 'input', inputType: 'unknown' }]);

			await service.pack(page);

			expect(pagesRepository.update).not.toHaveBeenCalled();
		});

		test('does not migrate content when the traversal is cut off', async () => {
			const { service, pagesRepository } = createService();
			const content = [
				{ type: 'input', inputType: 'text' },
				...Array.from({ length: MAX_PAGE_BLOCKS }, () => ({ type: 'text' })),
			];
			const page = createPage(structuredClone(content));

			const packed = await service.pack(page);

			expect(packed.content).toEqual(content);
			expect(pagesRepository.update).not.toHaveBeenCalled();
		});

		test('loads attached files with one query', async () => {
			const { service, driveFilesRepository } = createService();
			const page = createPage([
				{ type: 'image', fileId: 'a' },
				{ type: 'section', children: [{ type: 'image', fileId: 'a' }, { type: 'image', fileId: 'b' }, { type: 'image' }] },
			]);

			await service.pack(page);

			expect(driveFilesRepository.findBy).toHaveBeenCalledOnce();
			expect(driveFilesRepository.findBy).toHaveBeenCalledWith({
				userId: page.userId,
				id: expect.objectContaining({ value: ['a', 'b'] }),
			});
		});

		test('tolerates malformed legacy content', async () => {
			const { service } = createService();
			const page = createPage([
				{ type: 'section', children: [null, 1, 'x'] },
				{ type: 'section', children: 'x' },
				{ type: 'section', children: {} },
			]);

			await expect(service.pack(page)).resolves.toBeDefined();
		});
	});
});
