<div align="center">

![Sapphire Logo](https://raw.githubusercontent.com/sapphiredev/assets/main/banners/SapphireCommunity.png)

# @sapphire/plugin-api

**Plugin for <a href="https://github.com/sapphiredev/framework">@sapphire/framework</a> to expose a REST API.**

[![GitHub](https://img.shields.io/github/license/sapphiredev/plugins)](https://github.com/sapphiredev/plugins/blob/main/LICENSE.md)
[![npm bundle size](https://img.shields.io/bundlephobia/min/@sapphire/plugin-api?logo=webpack&style=flat-square)](https://bundlephobia.com/result?p=@sapphire/plugin-api)
[![npm](https://img.shields.io/npm/v/@sapphire/plugin-api?color=crimson&logo=npm&style=flat-square)](https://www.npmjs.com/package/@sapphire/plugin-api)

</div>

## Description

Run an HTTP server alongside your Sapphire client so a dashboard or another service can call your bot. Define endpoints as `Route` pieces and share request handling through `Middleware` pieces.

## Features

- Define a route and HTTP method in a filename such as `hello.get.ts`, or set them explicitly in the route options.
- Run middleware in priority order. Built-in middleware handles headers, cookies, and request bodies.
- Enable Discord OAuth2 callback and logout routes by configuring `api.auth`. The server can also run without authentication.

## Installation

`@sapphire/plugin-api` depends on the following packages. Be sure to install these along with this package!

- [`@sapphire/framework`](https://www.npmjs.com/package/@sapphire/framework)
- [`discord.js`](https://www.npmjs.com/package/discord.js)

You can use the following command to install this package, or replace `npm install` with your package manager of choice.

```sh
npm install @sapphire/plugin-api @sapphire/framework discord.js
```

---

## Usage

Start by importing the registration file in your project to use the plugin:

```js
import '@sapphire/plugin-api/register';
```

Pass server options under `api` when creating the client. For example, this serves routes under `/v1` and allows requests from your dashboard's origin:

```js
import { SapphireClient } from '@sapphire/framework';

const client = new SapphireClient({
	intents: [],
	api: {
		prefix: '/v1',
		origin: 'https://dashboard.example.com',
		listenOptions: { port: 4000 }
	}
});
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
