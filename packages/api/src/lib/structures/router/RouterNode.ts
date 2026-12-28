import { Collection } from 'discord.js';
import type { Route } from '../Route';
import type { MethodName } from '../http/HttpMethods';
import type { RouterBranch } from './RouterBranch';

export class RouterNode {
	/**
	 * The branch containing this node.
	 */
	public readonly parent: RouterBranch;

	/**
	 * The methods this node supports.
	 */
	readonly #methods = new Collection<MethodName, Route>();

	public constructor(parent: RouterBranch) {
		this.parent = parent;
	}

	public get path() {
		return this.parent.path;
	}

	/**
	 * Whether this node holds no routes.
	 */
	public get empty(): boolean {
		return this.#methods.size === 0;
	}

	public extractParameters(parts: readonly string[]): Record<string, string> {
		const parameters: Record<string, string> = {};

		let branch: RouterBranch | null = this.parent;
		do {
			if (branch.catchAll) {
				parameters[branch.name] = parts.slice(branch.depth - 1).join('/');
			} else if (branch.dynamic) {
				parameters[branch.name] = parts[branch.depth - 1];
			}

			branch = branch.parent;
		} while (branch);

		return parameters;
	}

	public get(method: MethodName): Route | null {
		return this.#methods.get(method) ?? null;
	}

	public set(method: MethodName, route: Route): this {
		this.#methods.set(method, route);
		return this;
	}

	public delete(method: MethodName, route: Route): boolean {
		const existing = this.#methods.get(method);
		if (existing === route) {
			this.#methods.delete(method);
			return true;
		}

		return false;
	}

	public methods(): IterableIterator<MethodName> {
		return this.#methods.keys();
	}
}
