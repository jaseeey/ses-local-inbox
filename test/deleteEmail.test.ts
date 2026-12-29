import {SESv2Client, SendEmailCommand} from '@aws-sdk/client-sesv2';
import axios from 'axios';
import {describe, expect, test} from 'vitest';
import {type Store} from '../src/store';
import {baseURL} from './globals';

const ses = new SESv2Client({
	endpoint: baseURL,
	region: 'ses-local-inbox',
	credentials: {accessKeyId: 'ANY_STRING', secretAccessKey: 'ANY_STRING'},
});

const sendEmail = async (subject: string) => (await ses.send(new SendEmailCommand({
	FromEmailAddress: 'sender@example.com',
	Destination: {ToAddresses: ['receiver@example.com']},
	Content: {Simple: {Subject: {Data: subject}, Body: {Text: {Data: 'Contents'}}}},
}))).MessageId!;

const getSubjects = async () => (await axios<Store>({baseURL, url: '/store'})).data.emails.map((e) => e.subject);

const deleteEmail = async (messageId: string) => axios({
	method: 'delete', baseURL, url: `/store/${messageId}`, validateStatus: () => true,
});

describe('DELETE /store/:messageId', () => {
	test('deletes only the given email', async () => {
		await sendEmail('first');
		const messageId = await sendEmail('second');
		await sendEmail('third');

		expect((await deleteEmail(messageId)).status).toBe(200);

		expect(await getSubjects()).toEqual(['first', 'third']);
	});

	test('returns 404 and keeps other emails when the email does not exist', async () => {
		await sendEmail('first');

		expect((await deleteEmail('missing')).status).toBe(404);

		expect(await getSubjects()).toEqual(['first']);
	});
});
