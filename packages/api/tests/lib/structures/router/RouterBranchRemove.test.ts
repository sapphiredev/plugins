import { RouterRoot } from '../../../../src';
import { makeRoute } from '../../../shared';

describe('RouterBranch removal', () => {
test('GIVEN a static branch added and removed with the same route instance THEN it is removed', () => {
const root = new RouterRoot();
const route = makeRoute('hello');
root.add(route);

expect(root.remove(route)).toBe(true);
expect(root.find(['hello'])).toBeNull();
});

test('GIVEN nested static branches THEN removing the nested route works', () => {
const root = new RouterRoot();
root.add(makeRoute('a'));
const nested = makeRoute('a/b');
root.add(nested);

expect(root.remove(nested)).toBe(true);
expect(root.find(['a', 'b'])).toBeNull();
expect(root.find(['a'])).not.toBeNull();
});

test('GIVEN a dynamic route added and removed with the same route instance THEN it is removed', () => {
const root = new RouterRoot();
const route = makeRoute('[id]');
root.add(route);

expect(root.remove(route)).toBe(true);
expect(root.find(['42'])).toBeNull();
});
});
