import type { Queue, JobState, QueueOptions, Job } from 'bullmq';
import type { ScheduledTaskCustomJobOptions } from '../structures/ScheduledTask';

/**
 * Options for a scheduled task handler.
 */
export interface ScheduledTaskHandlerOptions {
	bull: QueueOptions;
	queue?: string;
}

/**
 * Options for listing repeated scheduled tasks.
 */
export interface ScheduledTaskListRepeatedOptions {
	asc?: boolean;
	end?: number;
	start?: number;
}

/**
 * Options for listing scheduled tasks.
 */
export interface ScheduledTaskListOptions extends ScheduledTaskListRepeatedOptions {
	types: JobState[];
}

/**
 * A Bull queue client that can be used to schedule and manage scheduled tasks.
 */
export type BullClient = Queue<unknown>;

/**
 * The scheduler records returned by the BullMQ client.
 */
export type ScheduledTaskListRepeatedReturnType = Awaited<ReturnType<BullClient['getJobSchedulers']>>;

/**
 * Options for a scheduled task.
 */
export type ScheduledTasksTaskOptions = {
	repeated: boolean;
} & (
	| { customJobOptions?: ScheduledTaskCustomJobOptions; delay: number; interval?: never; pattern?: never; timezone?: never }
	| { customJobOptions?: ScheduledTaskCustomJobOptions; delay?: never; interval: number; pattern?: never; timezone?: never }
	| { customJobOptions?: ScheduledTaskCustomJobOptions; delay?: never; interval?: never; pattern: string; timezone: string }
);

/**
 * Represents a scheduled task that will be repeated at a specified interval.
 */
export interface ScheduledTaskCreateRepeatedTask {
	name: ScheduledTasksKeysNoPayload;
	options: ScheduledTasksTaskOptions;
}

/**
 * The registered tasks and their payload types. When registering new ones, it is recommended to use
 * [module augmentation](https://www.typescriptlang.org/docs/handbook/declaration-merging.html#module-augmentation) so
 * custom ones are registered.
 *
 * @remarks
 * - If the type is `never` or `undefined`, that means that there is no payload associated with that task.
 * - If the type is a union that contains `undefined`, then the payload will be optional.
 * @example
 * ```typescript
 * declare module '@sapphire/plugin-scheduled-tasks' {
 *   interface ScheduledTasks {
 *     // A task named `Mute` which requires no payload:
 *     Mute: never;
 *
 *     // A task named `Unmute` which requires a payload with a `userId` property:
 *     Unmute: {
 *       userId: string;
 *     };
 *
 *     // A task named `Ban` which has a payload with an optional `moderatorId` property:
 *     LogAction: {
 *       moderatorId?: string;
 *     };
 *   }
 * }
 * ```
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-empty-interface
export interface ScheduledTasks {}

/**
 * The keys of {@link ScheduledTasks}.
 */
export type ScheduledTasksKeys = keyof ScheduledTasks;

/**
 * The keys of {@link ScheduledTasks} with an optional or no payload.
 */
export type ScheduledTasksKeysNoPayload = {
	[K in ScheduledTasksKeys]: ScheduledTasks[K] extends never //
		? K
		: undefined extends ScheduledTasks[K] // Check if the type is a union that contains `undefined`
			? K
			: never;
}[ScheduledTasksKeys];

/**
 * The payload type of a {@link ScheduledTasks} entry.
 */
export type ScheduledTasksPayload<
	K extends ScheduledTasksKeys = ScheduledTasksKeys //
> = ScheduledTasksKeys extends never // Need to check `never` due to empty interfaces
	? undefined
	: ScheduledTasks[K] extends never // If the value is `never`, then there is no payload
		? undefined
		: ScheduledTasks[K];

/**
 * An entry in {@link ScheduledTasks} that has no payload.
 */
export interface ScheduledTasksResolvableNoPayload<
	K extends ScheduledTasksKeysNoPayload = ScheduledTasksKeysNoPayload //
> {
	name: K;
}

/**
 * An entry in {@link ScheduledTasks} with it's associated payload.
 */
export interface ScheduledTasksResolvablePayload<
	K extends ScheduledTasksKeys = ScheduledTasksKeys //
> {
	name: K;
	payload: ScheduledTasksPayload<K>;
}

export type ScheduledTasksResolvable =
	| ScheduledTasksKeysNoPayload //
	| ScheduledTasksResolvableNoPayload
	| ScheduledTasksResolvablePayload;

export type ScheduledTasksJob<T> =
	T extends ScheduledTasksResolvableNoPayload<infer R>
		? Job<ScheduledTasksPayload<R>>
		: T extends ScheduledTasksResolvablePayload<infer R>
			? Job<ScheduledTasksPayload<R>>
			: Job<undefined>;
