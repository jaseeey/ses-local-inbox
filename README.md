# ses-local-inbox

A local version of Amazon Simple Email Service (AWS SES) supporting both the [V1 API](https://docs.aws.amazon.com/ses/latest/APIReference/Welcome.html) and the [V2 API](https://docs.aws.amazon.com/ses/latest/APIReference-V2/Welcome.html). Currently focuses on the SendEmail and SendRawEmail endpoints.

Are you using serverless-offline? You might be interested in [serverless-offline-ses-v2](https://github.com/domdomegg/serverless-offline-ses-v2).

This is a fork of [aws-ses-v2-local](https://github.com/domdomegg/aws-ses-v2-local) by Adam Jones, with a redesigned email viewer.

![The inbox, with a list of emails beside an open HTML email](./branding/html-email.png)

| Text emails | Dark theme |
| - | - |
| ![The inbox showing a plain text email](./branding/text-email.png) | ![The inbox in its dark theme](./branding/dark-theme.png) |

## Features

- SES V1 SendEmail endpoint
- SES V1 SendRawEmail endpoint
- SES V2 SendEmail endpoint (both Simple, Raw and Template)
- SES V2 sendBulkEmail endpoint
- SES V2 createEmailTemplate endpoint
- SES V2 getEmailTemplate endpoint
- SES V2 listEmailTemplates endpoint
- SES V2 updateEmailTemplate endpoint
- SES V2 deleteEmailTemplate endpoint
- SES V2 testRenderEmailTemplate endpoint (returns the rendered MIME message)
- SES V2 getAccount endpoint (returns the content of the AWS_SES_ACCOUNT env variable)
- Handlebars email templates (variables, `{{#each}}`, `{{#if}}`, dotted paths, and other built-in helpers), matching AWS SES's rendering — see [Email templates](#email-templates)
- Realistic API responses, compatible with the AWS SDK (in JavaScript/TypeScript/Node.js, Java, Python, Go, C++, .NET, PHP, Ruby) and the AWS CLI
- To, Cc, Bcc, ReplyTo and From addresses
- Plain text and HTML emails
- Accept and view attachments
- View message headers
- Preview HTML emails at desktop, tablet and phone sizes
- Built in web inbox that updates live, with search, keyboard navigation, automatic, light and dark themes, and desktop, tablet and phone layouts
- API access to emails at `GET /store`, and `DELETE /store/:messageId` to delete one
- Health check endpoint at `GET /health-check`
- Control it from the CLI, or import it as a library
- TypeScript definitions
- Emails can be forwarded to a SMTP server via the SMTP_TRANSPORT env variable

## Install

```
npm install ses-local-inbox
```

## Usage

### Setting up ses-local-inbox

Run it as a command line tool (in your package.json scripts, or install it globally with `npm install -g ses-local-inbox`)

```
ses-local-inbox
```

Alternatively, you can import it and run it yourself (along with optional config for the port):

```typescript
import server from 'ses-local-inbox'

server({ port: 8005 })
console.log('ses-local-inbox: server up and running')
```

### Setting up your application

You can treat the server as an AWS SES endpoint. See the starter for your language:

<details>
<summary>JavaScript/TypeScript for the V2 API with the V3 SDK (recommended)</summary>

```typescript
import { SESv2Client, SendEmailCommand } from "@aws-sdk/client-sesv2"

const ses = new SESv2Client({
    endpoint: 'http://localhost:8005',
    region: 'ses-local-inbox',
    credentials: { accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING' },
});
await ses.send(new SendEmailCommand({
    FromEmailAddress: 'sender@example.com',
    Destination: { ToAddresses: ['receiver@example.com'] },
    Content: {
        Simple: {
            Subject: { Data: 'This is the subject' },
            Body: { Text: { Data: 'This is the email contents' } },
        }
    },
}))
```

</details>

<details>
<summary>JavaScript/TypeScript for the V1 API with the V3 SDK</summary>

```typescript
import { SES, SendEmailCommand } from '@aws-sdk/client-ses'

const ses = new SES({
    endpoint: 'http://localhost:8005',
    region: 'ses-local-inbox',
    credentials: { accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING' },
})
await ses.send(new SendEmailCommand({
    Source: 'sender@example.com',
    Destination: { ToAddresses: ['receiver@example.com'] },
    Message: {
        Subject: { Data: 'This is the subject' },
        Body: { Text: { Data: 'This is the email contents' } },
    },
}))
```

</details>

<details>
<summary>JavaScript/TypeScript for the V2 API with the V2 SDK</summary>

```typescript
import AWS from 'aws-sdk'

const ses = new AWS.SESV2({
    endpoint: 'http://localhost:8005',
    region: 'ses-local-inbox',
    credentials: { accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING' },
})
ses.sendEmail({
    FromEmailAddress: 'sender@example.com',
    Destination: { ToAddresses: ['receiver@example.com'] },
    Content: {
        Simple: {
            Subject: { Data: 'This is the subject' },
            Body: { Text: { Data: 'This is the email contents' } },
        }
    },
})
```

</details>

<details>
<summary>JavaScript/TypeScript with nodemailer for the V1 raw API with the V3 SDK</summary>

```typescript
import * as aws from '@aws-sdk/client-ses'

const ses = new aws.SES({
    endpoint: 'http://localhost:8005',
    region: 'ses-local-inbox',
    credentials: { accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING' },
})
const transporter = nodemailer.createTransport({ SES: { ses, aws } })

await transporter.sendMail({
    from: 'sender@example.com',
    to: ['receiver@example.com'],
    subject: 'This is the subject',
    text: 'This is the email contents',
    attachments: [{
        filename: `some-file.pdf`,
        contentType: 'application/pdf',
        content: Buffer.from(pdfBytes),
    }],
})
```

</details>

Using another language or version? Submit a PR to update this list :)

### Email templates

Templates created with `createEmailTemplate` are rendered with [Handlebars](https://handlebarsjs.com/), the same engine AWS SES uses. This supports variables (`{{name}}`), dotted paths (`{{user.name}}`), `{{#each}}`, `{{#if}}`/`{{#unless}}`, and the other built-in helpers. As on real SES, values are **not** HTML-escaped — escape untrusted input yourself before putting it in the template data.

`sendBulkEmail` merges each entry's `ReplacementTemplateData` into `DefaultContent.TemplateData` per key, matching real SES: replacement keys override the defaults (recursively for nested objects; arrays and scalar values are replaced wholesale), and keys the entry doesn't supply fall back to the default data. An empty (`{}`) or absent `ReplacementTemplateData` therefore uses the defaults unchanged.

#### Missing template variables

By default this mock matches SES's send behaviour: a variable referenced in a template but missing from the data renders as an empty string, and the send still succeeds (real SES accepts the request, returns a MessageId, and reports rendering failures asynchronously rather than as a synchronous API error).

If you would rather catch template/data mismatches locally, set the `AWS_SES_STRICT_TEMPLATE_RENDERING=true` environment variable. This makes a missing variable fail fast — a `400` for `sendEmail`, and a `FAILED` entry for `sendBulkEmail`. This is a **deliberate divergence from SES**, intended purely as a local debugging aid; leave it unset for parity.

`testRenderEmailTemplate` always fails fast (`400`) on a missing variable, regardless of this setting — real SES reports missing rendering attributes synchronously for this endpoint, since validating templates is its whole purpose.

### Viewing emails

Navigate to the address and port where the server is running in your browser (e.g. [`localhost:8005`](http://localhost:8005/)).

### Docker

A Dockerfile that bakes the `/dist/cli.js` is provided. There is also a `compose.yaml` template to create a container running the ses-local-inbox mock server.
