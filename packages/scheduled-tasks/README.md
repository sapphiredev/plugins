<div align="center">

![Sapphire Logo](https://raw.githubusercontent.com/sapphiredev/assets/main/banners/SapphireCommunity.png)

# @sapphire/plugin-scheduled-tasks

**Plugin for <a href="https://github.com/sapphiredev/framework">@sapphire/framework</a> to add support for scheduled tasks using <a href="https://github.com/taskforcesh/bullmq">bullmq</a>.**

[![GitHub](https://img.shields.io/github/license/sapphiredev/plugins)](https://github.com/sapphiredev/plugins/blob/main/LICENSE.md)
[![npm bundle size](https://img.shields.io/bundlephobia/min/@sapphire/plugin-scheduled-tasks?logo=webpack&style=flat-square)](https://bundlephobia.com/result?p=@sapphire/plugin-scheduled-tasks)
[![npm](https://img.shields.io/npm/v/@sapphire/plugin-scheduled-tasks?color=crimson&logo=npm&style=flat-square)](https://www.npmjs.com/package/@sapphire/plugin-scheduled-tasks)

</div>

## Description

Run background work as Sapphire pieces backed by a BullMQ queue. For example, enqueue a reminder with its payload now and have a worker run it after a delay, or register a recurring task that collects statistics.

## Features

- Create immediate or delayed jobs through `container.tasks`, with task names and payloads typed through the `ScheduledTasks` interface.
- Schedule recurring jobs by interval or cron pattern, with a timezone for cron schedules.
- List jobs and schedulers, and listen for task success, task failure, or queue connection errors.

## Installation

`@sapphire/plugin-scheduled-tasks` depends on the following packages. Be sure to install these along with this package!

- [`@sapphire/framework`](https://www.npmjs.com/package/@sapphire/framework)

BullMQ is installed with the plugin. Configure a Redis connection in `tasks.bull.connection` before starting the bot.

```sh
npm install @sapphire/plugin-scheduled-tasks @sapphire/framework
```

---

## Usage

This registers the necessary options and methods in the Sapphire client to be able to use the schedule plugin.

```typescript
// Main bot file
// Be sure to register the plugin before instantiating the client.
import '@sapphire/plugin-scheduled-tasks/register';
```

Then, you can configure the plugin in the configuration options in your SapphireClient extension class or initializer. This will either be located in your new SapphireClient constructor call, or super in your constructor method if you use an extension class.

```typescript
const options = {
	...otherClientOptionsGoHere,
	tasks: {
		/* You can add your Bull options here, for example we can configure custom Redis connection options: */
		bull: {
			connection: {
				port: 8888, // Defaults to 6379, but if your Redis server runs on another port configure it here
				password: 'very-strong-password', // If your Redis server requires a password configure it here
				host: 'localhost', // The host at which the redis server is found
				db: 2 // Redis database number, defaults to 0 but can be any value between 0 and 15
			}
		}
	}
};
```

In order to use the scheduled tasks anywhere other than a piece (commands, arguments, preconditions, etc.), you must first import the `container` property of `@sapphire/framework`. For pieces, you can simply use `this.container.tasks` to access this plugin's methods.

This is a simple example that creates a task to be run in 2 seconds from a service.

```typescript
import { container } from '@sapphire/framework';

export class MyAwesomeService {
	public createAwesomeTask() {
		const payload = { awesome: true };
		container.tasks.create({ name: 'awesome', payload }, 2000);
	}
}
```

Here is an example mute command, demonstrating the use of `this.container.tasks` from within a piece by omitting the explicit import.

```typescript
// mute command

import { Command, CommandOptions } from '@sapphire/framework';
import type { Message } from 'discord.js';

export class MuteCommand extends Command {
	public constructor(context: Command.LoaderContext) {
		super(context, {
			description: 'Mute a user'
		});
	}

	public async run(message: Message) {
		// create a task to unmute the user in 1 minute
		const payload = { authorId: message.author.id };
		this.container.tasks.create({ name: 'unmute', payload }, 60_000);
	}
}
```

### Create a task handler

Repeated tasks use the task name as their BullMQ scheduler ID by default. Creating the same task with a new interval, cron pattern, or timezone updates that schedule. To keep parallel schedules for the same task, give each a distinct `customJobOptions.jobId`.

`listRepeated` returns scheduler records; pass a record's `key` to `client.removeJobScheduler` to stop that schedule. When migrating an existing queue, remove legacy repeatable jobs using BullMQ v5 before registering the replacement schedulers.

Scheduled tasks use their own store, like other types of pieces. You can create a directory alongside your commands directory named `scheduled-tasks` and place your tasks there, but they must inherit from `ScheduledTask`, like so.

#### Manual task example

##### Creating the Piece:

```typescript
import { ScheduledTask } from '@sapphire/plugin-scheduled-tasks';

export class ManualTask extends ScheduledTask {
	public constructor(context: ScheduledTask.LoaderContext, options: ScheduledTask.Options) {
		super(context, options);
	}

	public async run(payload: unknown) {
		this.container.logger.info('I ran!', payload);
	}
}

declare module '@sapphire/plugin-scheduled-tasks' {
	interface ScheduledTasks {
		manual: never;
	}
}
```

##### Using Manual Tasks

```typescript
const payload = { awesome: true };
container.tasks.create({ name: 'manual', payload }, 5000);
```

#### Pattern Task Example

Pattern jobs are currently only supported by the Redis strategy.

##### Creating the Piece

```typescript
import { ScheduledTask } from '@sapphire/plugin-scheduled-tasks';

export class PatternTask extends ScheduledTask {
	public constructor(context: ScheduledTask.LoaderContext, options: ScheduledTask.Options) {
		super(context, {
			...options,
			pattern: '0 * * * *'
		});
	}

	public async run() {
		this.container.logger.info('I run every hour at *:00');
	}
}

declare module '@sapphire/plugin-scheduled-tasks' {
	interface ScheduledTasks {
		pattern: never;
	}
}
```

##### Using Pattern tasks

Pattern & Interval tasks are loaded automatically.

#### Interval task example

##### Creating the Piece:

```typescript
import { ScheduledTask } from '@sapphire/plugin-scheduled-tasks';

export class IntervalTask extends ScheduledTask {
	public constructor(context: ScheduledTask.LoaderContext, options: ScheduledTask.Options) {
		super(context, {
			...options,
			interval: 60_000 // 60 seconds
		});
	}

	public async run() {
		this.container.logger.info('I run every minute');
	}
}

declare module '@sapphire/plugin-scheduled-tasks' {
	interface ScheduledTasks {
		interval: never;
	}
}
```

## Buy us some doughnuts

Sapphire Community is and always will be open source, even if we don't get donations. That being said, we know there are amazing people who may still want to donate just to show their appreciation. Thank you very much in advance!

We accept donations through Open Collective, Ko-fi, Paypal, Patreon and GitHub Sponsorships. You can use the buttons below to donate through your method of choice.

|   Donate With   |                       Address                       |
| :-------------: | :-------------------------------------------------: |
| Open Collective | [Click Here](https://sapphirejs.dev/opencollective) |
|      Ko-fi      |      [Click Here](https://sapphirejs.dev/kofi)      |
|     Patreon     |    [Click Here](https://sapphirejs.dev/patreon)     |
|     PayPal      |     [Click Here](https://sapphirejs.dev/paypal)     |

## Contributors

Please make sure to read the [Contributing Guide][contributing] before making a pull request.

Thank you to all the people who already contributed to Sapphire!

<a href="https://github.com/sapphiredev/plugins/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=sapphiredev/plugins" />
</a>

[contributing]: https://github.com/sapphiredev/.github/blob/main/.github/CONTRIBUTING.md
