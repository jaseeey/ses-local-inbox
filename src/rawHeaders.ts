import {type ParsedMail} from 'mailparser';

/**
 * Lists the headers of a parsed MIME message as they were sent, in order and without decoding their values.
 *
 * @param {ParsedMail} message - The parsed message.
 * @returns {{name: string, value: string}[]} - The headers, with folded values joined onto one line.
 */
export const getRawHeaders = ({headerLines}: ParsedMail): {name: string; value: string}[] => headerLines
	.map(({line}) => {
		// Mailparser reads header bytes as latin1, which garbles unencoded UTF-8
		const header = Buffer.from(line, 'latin1').toString().replace(/\r?\n(?=[ \t])/g, '');
		const separator = header.indexOf(':');
		return {name: header.slice(0, separator).trim(), value: header.slice(separator + 1).trim()};
	})
	// Skips lines that are not headers, such as the "From sender date" line that starts mbox messages
	.filter(({name}) => /^\S+$/.test(name));
