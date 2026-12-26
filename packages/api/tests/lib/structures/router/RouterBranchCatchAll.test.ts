import { RouterRoot } from '../../../../src';
import { makeRoute } from '../../../shared';

describe('RouterBranch catch-all', () => {
	test('GIVEN a catch-all route THEN multi-segment paths match with the remainder joined as one parameter', () => {
		const root = new RouterRoot();
		const route = makeRoute('users/[...slug]');
		root.add(route);

		const branch = root.find(['users', 'a', 'b', 'c']);
		expect(branch).not.toBeNull();
		expect(branch!.path).toBe('users/[...slug]');
		expect(branch!.node.get('GET')).toBe(route);
		expect(branch!.node.extractParameters(['users', 'a', 'b', 'c'])).toEqual({ slug: 'a/b/c' });
		});

	test('GIVEN a static route and a catch-all sibling THEN the static route wins where it matches', () => {
		const root = new RouterRoot();
		const exact = makeRoute('users/me');
		const fallback = makeRoute('users/[...slug]');
		root.add(exact);
		root.add(fallback);

		expect(root.find(['users', 'me'])!.node.get('GET')).toBe(exact);
		expect(root.find(['users', 'other'])!.node.get('GET')).toBe(fallback);
		});

	test('GIVEN a dynamic route and a catch-all sibling THEN the dynamic route wins for a single segment', () => {
		const root = new RouterRoot();
		const dynamic = makeRoute('users/[id]');
		const fallback = makeRoute('users/[...slug]');
		root.add(dynamic);
		root.add(fallback);

		const branch = root.find(['users', '42']);
		expect(branch!.node.get('GET')).toBe(dynamic);
		expect(branch!.node.extractParameters(['users', '42'])).toEqual({ id: '42' });

		expect(root.find(['users', 'a', 'b'])!.node.get('GET')).toBe(fallback);
		});

	test('GIVEN a catch-all route at the root THEN every path matches', () => {
		const root = new RouterRoot();
		const route = makeRoute('[...slug]');
		root.add(route);

		const branch = root.find(['anything', 'at', 'all']);
		expect(branch!.node.get('GET')).toBe(route);
		expect(branch!.node.extractParameters(['anything', 'at', 'all'])).toEqual({ slug: 'anything/at/all' });
		});

	test('GIVEN a catch-all route removed with the same route instance THEN the router no longer matches', () => {
		const root = new RouterRoot();
		const route = makeRoute('users/[...slug]');
		root.add(route);

		expect(root.remove(route)).toBe(true);
		expect(root.find(['users', 'a', 'b'])).toBeNull();
		expect(root.children).toHaveLength(0);
		});

	test('GIVEN a path without any matching branch THEN find returns null', () => {
		const root = new RouterRoot();
		root.add(makeRoute('users/[...slug]'));

		expect(root.find(['posts', 'a'])).toBeNull();
		});
});
