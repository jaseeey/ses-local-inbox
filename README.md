# ses-local-inbox

Test your app's emails without sending them. ses-local-inbox stands in for Amazon Simple Email Service (AWS SES) on your computer, accepts emails through the same V1 and V2 APIs, and shows them in a local web inbox.

![The inbox in its light theme, with a list of emails beside an open HTML email](./branding/html-email.png)

| Plain text email | Dark theme |
| - | - |
| ![A plain text email open in the inbox](./branding/text-email.png) | ![The inbox in its dark theme](./branding/dark-theme.png) |

This is a fork of [aws-ses-v2-local](https://github.com/domdomegg/aws-ses-v2-local) by [Adam Jones](https://github.com/domdomegg), who wrote the SES server it is built on. It is not a separate direction for the project: it follows the original's releases and keeps a set of changes on top. See [what this fork changes](#what-this-fork-changes).

## Quick start

With a current LTS version of [Node.js](https://nodejs.org/), run:

```sh
npx @jaseeey/ses-local-inbox
```

Open [localhost:8005](http://localhost:8005), then [point your app at it](#connect-your-app). Emails are kept in memory, so they are gone when the server stops.

To add it to a project instead, install it and use the `ses-local-inbox` command in your `package.json` scripts:

```sh
npm install --save-dev @jaseeey/ses-local-inbox
```

## What this fork changes

The SES APIs, templates and SMTP forwarding work as they do in the original. This fork adds:

| | Original | This fork |
| - | - | - |
| **Layout** | One page of stacked emails | Email list beside a reading pane, with separate screens on phones |
| **Finding emails** | Scrolling | Search, unread markers and arrow key navigation |
| **Themes** | Light and dark | Automatic, light and dark |
| **HTML emails** | Full width only | Desktop, tablet and phone previews, on computers |
| **Headers** | Not shown | Headers view, with the original headers of raw emails |
| **Deleting** | All emails at once | One email or all of them |
| **Email scripts** | Not isolated from the page | Blocked by a sandbox |

It also adds two things to the HTTP API: `DELETE /store/:messageId`, and a `rawHeaders` field on raw emails in `GET /store`. Raw emails also download as the original message, with every header intact.

Some API error messages still start with `aws-ses-v2-local`, which makes it easier to bring in changes from the original.

### Versions

Each version shows which aws-ses-v2-local version it is based on. The last two digits are this fork's own release number, and everything before them comes from the original:

| aws-ses-v2-local | This fork |
| - | - |
| 2.11.0 | 2.11.1, 2.11.2 and so on |
| 2.11.1 | 2.11.101, 2.11.102 and so on |
| 2.12.0 | 2.12.1, 2.12.2 and so on |

This means that 2.11.1 of this fork is based on 2.11.0 of the original, not 2.11.1. Each [release](https://github.com/jaseeey/ses-local-inbox/releases) also names the original version it includes.

## Features

**SES APIs**

| API | Operations |
| - | - |
| V1 | `SendEmail`, `SendRawEmail` |
| V2 sending | `SendEmail` (simple, raw and template), `SendBulkEmail` |
| V2 templates | `CreateEmailTemplate`, `GetEmailTemplate`, `ListEmailTemplates`, `UpdateEmailTemplate`, `DeleteEmailTemplate`, `TestRenderEmailTemplate` |
| V2 account | `GetAccount` |

- Realistic responses that work with the AWS CLI and the AWS SDKs for JavaScript, Java, Python, Go, C++, .NET, PHP and Ruby
- To, Cc, Bcc, Reply-To and From addresses, custom headers and attachments
- [Handlebars templates](#email-templates), rendered the way SES renders them
- Optional forwarding to a real SMTP server

**Inbox**

- New emails appear as they are sent
- HTML, plain text, source and header views
- Attachment and `.eml` downloads
- Works offline

**Running it**

- Use it from the command line, as a Node.js library with TypeScript definitions, or in Docker

## Connect your app

Set the SES endpoint to `http://localhost:8005`. The region and credentials can be any text, but they must be present.

<details open>
<summary>JavaScript: V2 API with AWS SDK v3 (recommended)</summary>

```javascript
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';

const ses = new SESv2Client({
    endpoint: 'http://localhost:8005',
    region: 'local',
    credentials: { accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING' },
});

await ses.send(new SendEmailCommand({
    FromEmailAddress: 'sender@example.com',
    Destination: { ToAddresses: ['receiver@example.com'] },
    Content: {
        Simple: {
            Subject: { Data: 'This is the subject' },
            Body: { Text: { Data: 'This is the email contents' } },
        },
    },
}));
```

</details>

<details>
<summary>JavaScript: V1 API with AWS SDK v3</summary>

```javascript
import { SES, SendEmailCommand } from '@aws-sdk/client-ses';

const ses = new SES({
    endpoint: 'http://localhost:8005',
    region: 'local',
    credentials: { accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING' },
});

await ses.send(new SendEmailCommand({
    Source: 'sender@example.com',
    Destination: { ToAddresses: ['receiver@example.com'] },
    Message: {
        Subject: { Data: 'This is the subject' },
        Body: { Text: { Data: 'This is the email contents' } },
    },
}));
```

</details>

<details>
<summary>JavaScript: V2 API with AWS SDK v2</summary>

```javascript
import AWS from 'aws-sdk';

const ses = new AWS.SESV2({
    endpoint: 'http://localhost:8005',
    region: 'local',
    credentials: { accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING' },
});

await ses.sendEmail({
    FromEmailAddress: 'sender@example.com',
    Destination: { ToAddresses: ['receiver@example.com'] },
    Content: {
        Simple: {
            Subject: { Data: 'This is the subject' },
            Body: { Text: { Data: 'This is the email contents' } },
        },
    },
}).promise();
```

</details>

<details>
<summary>JavaScript: Nodemailer 7 or later</summary>

```javascript
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import nodemailer from 'nodemailer';

const sesClient = new SESv2Client({
    endpoint: 'http://localhost:8005',
    region: 'local',
    credentials: { accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING' },
});
const transporter = nodemailer.createTransport({ SES: { sesClient, SendEmailCommand } });

await transporter.sendMail({
    from: 'sender@example.com',
    to: ['receiver@example.com'],
    subject: 'This is the subject',
    text: 'This is the email contents',
    attachments: [{
        filename: 'some-file.txt',
        contentType: 'text/plain',
        content: 'This is the attachment',
    }],
});
```

</details>

Using the Serverless Framework? Adam Jones also maintains [serverless-offline-ses-v2](https://github.com/domdomegg/serverless-offline-ses-v2).

## Configuration

| Command line option | Default | Purpose |
| - | - | - |
| `--port` | `8005` | Port to listen on |
| `--host` | `::` | Address to listen on. The default accepts connections from other devices on your network. Use `127.0.0.1` to keep it to your computer. |

| Environment variable | Purpose |
| - | - |
| `AWS_SES_ACCOUNT` | JSON returned by `GetAccount` |
| `SMTP_TRANSPORT` | JSON [Nodemailer SMTP options](https://nodemailer.com/smtp). When set, emails are also forwarded to that server. |
| `AWS_SES_STRICT_TEMPLATE_RENDERING` | Set to `true` to [reject missing template variables](#missing-variables) |

See [.env.example](./.env.example) for sample values. The server does not load `.env` files itself.

### Docker

Build and run the image from a copy of this repository:

```sh
docker build -t ses-local-inbox .
docker run --rm -p 8005:8005 ses-local-inbox
```

There is also a [compose.yaml](./compose.yaml) to copy from.

### As a library

```javascript
const { default: server } = require('@jaseeey/ses-local-inbox');

server({ port: 8005 });
```

In TypeScript compiled to CommonJS, use `import server from '@jaseeey/ses-local-inbox'`.

## HTTP API

Use these to check emails from your own tests.

| Request | Result |
| - | - |
| `GET /store` | All emails and templates as JSON. Add `?since=` with a Unix timestamp in seconds for emails from then on. |
| `DELETE /store/:messageId` | Deletes one email |
| `POST /clear-store` | Deletes all emails and templates |
| `GET /health-check` | Returns `200` when the server is running |

## Email templates

Templates are rendered with [Handlebars](https://handlebarsjs.com/), the same engine SES uses. Variables (`{{name}}`), dotted paths (`{{user.name}}`), `{{#each}}`, `{{#if}}`, `{{#unless}}` and the other built-in helpers all work.

As on SES, values are **not** HTML-escaped, so escape untrusted input before adding it to the template data.

For `SendBulkEmail`, each entry's `ReplacementTemplateData` is merged into the default `TemplateData`. Replacement values win, nested objects are merged, and arrays are replaced whole. Anything an entry leaves out uses the default.

### Missing variables

A variable missing from the data renders as an empty string and the email still sends. SES also accepts these requests, but reports the rendering failure later.

To catch mistakes sooner, set `AWS_SES_STRICT_TEMPLATE_RENDERING=true`. `SendEmail` then returns a `400`, and `SendBulkEmail` marks the entry as `FAILED`. This is stricter than SES, so leave it off if you want matching behaviour.

`TestRenderEmailTemplate` always returns a `400` for a missing variable, as SES does.

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) to get set up.

If a change to the SES APIs would help everyone, please consider sending it to [the original project](https://github.com/domdomegg/aws-ses-v2-local) too.

## Credits

- [Adam Jones](https://github.com/domdomegg) created and maintains [aws-ses-v2-local](https://github.com/domdomegg/aws-ses-v2-local), with help from [its contributors](https://github.com/domdomegg/aws-ses-v2-local/graphs/contributors).
- [Jason Ilicic](https://github.com/jaseeey) maintains this fork.
- The inbox uses the [Figtree](https://github.com/erikdkennedy/figtree) typeface, under the [SIL Open Font License](./static/figtree-LICENSE.txt).

Released under the [MIT License](./LICENSE).
