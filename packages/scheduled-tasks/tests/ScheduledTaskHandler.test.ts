import { EventEmitter } from 'node:events';
import { ScheduledTaskHandler } from '../src';

declare module '../src/lib/types/ScheduledTaskTypes' {
	interface ScheduledTasks {
		reminder: { message: string };
	}
}

const { add, upsert, list } = vi.hoisted(() => ({ add: vi.fn(), upsert: vi.fn(), list: vi.fn() }));
vi.mock('bullmq', () => ({
	Queue: class extends EventEmitter {
		public add = add;

		public upsertJobScheduler = upsert;

		public getJobSchedulers = list;
	},
	Worker: EventEmitter
}));

test('updates a task schedule across cadence changes and keeps custom job IDs independent', async () => {
	const handler = new ScheduledTaskHandler({ bull: { connection: {} } });
	const payload = { message: 'hello' };
	const task = { name: 'reminder', payload } as const;
	await handler.create(task, 500);
	expect(add).toHaveBeenCalledWith(task.name, payload, { delay: 500 });

	await handler.create(task, { repeated: true, interval: 1_000 });
	await handler.create(task, { repeated: true, pattern: '0 9 * * *', timezone: 'Europe/Amsterdam', customJobOptions: { attempts: 3 } });
	await handler.create(task, { repeated: true, interval: 5_000, customJobOptions: { jobId: 'second-reminder' } });
	expect(upsert).toHaveBeenNthCalledWith(1, task.name, { every: 1_000 }, { name: task.name, data: payload, opts: {} });
	expect(upsert).toHaveBeenNthCalledWith(
		2,
		task.name,
		{ pattern: '0 9 * * *', tz: 'Europe/Amsterdam' },
		{ name: task.name, data: payload, opts: { attempts: 3 } }
	);
	expect(upsert).toHaveBeenNthCalledWith(3, 'second-reminder', { every: 5_000 }, { name: task.name, data: payload, opts: {} });
	await handler.listRepeated({ start: 1, end: 2, asc: true });
	expect(list).toHaveBeenCalledWith(1, 2, true);
});
