import {SES, SendRawEmailCommand} from '@aws-sdk/client-ses';
import {SESv2Client, SendEmailCommand} from '@aws-sdk/client-sesv2';
import axios from 'axios';
import {describe, expect, test} from 'vitest';
import {type Store} from '../src/store';
import {baseURL} from './globals';

const config = {
	endpoint: baseURL,
	region: 'ses-local-inbox',
	credentials: {accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING'},
};

const Data = Buffer.from([
	'From you@example.com Thu Nov  3 11:21:04 2022',
	'Received: second',
	'Received: first',
	'From: you@example.com',
	'To: someone@example.com',
	'Subject: Café',
	'X-Encoded: =?utf-8?B?SGk=?=',
	'X-Folded: one',
	' two: three',
	'',
	'Not-A-Header: this is the body',
].join('\r\n'));

const getEmails = async () => (await axios<Store>({baseURL, url: '/store'})).data.emails;

describe('raw headers', () => {
	const versions = [
		['v1', async () => new SES(config).send(new SendRawEmailCommand({RawMessage: {Data}}))],
		['v2', async () => new SESv2Client(config).send(new SendEmailCommand({Content: {Raw: {Data}}}))],
	] as const;

	test.each(versions)('are kept as sent with the %s API', async (version, send) => {
		await send();

		expect((await getEmails())[0]?.rawHeaders).toEqual([
			{name: 'Received', value: 'second'},
			{name: 'Received', value: 'first'},
			{name: 'From', value: 'you@example.com'},
			{name: 'To', value: 'someone@example.com'},
			{name: 'Subject', value: 'Café'},
			{name: 'X-Encoded', value: '=?utf-8?B?SGk=?='},
			{name: 'X-Folded', value: 'one two: three'},
		]);
	});

	test.each(versions)('are downloaded in the original message with the %s API', async (version, send) => {
		await send();
		const messageId = (await getEmails())[0]?.messageId;

		const {data} = await axios<{body: {data: number[]}}>({baseURL, url: '/get-emlContent', params: {messageId}});

		expect(Buffer.from(data.body.data).equals(Data)).toBe(true);
	});
});
