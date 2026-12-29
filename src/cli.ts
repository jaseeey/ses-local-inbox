#!/usr/bin/env node

import yargs from 'yargs';
import {hideBin} from 'yargs/helpers';
import server, {type Config} from '.';
import {getAddress} from './address';

// Parse the command line optional host and port arguments.

const argv = yargs(hideBin(process.argv))
	.option('host', {type: 'string'})
	.option('port', {type: 'number'})
	.parseSync();

const config: Partial<Config> = {};

if (typeof argv.host === 'string' && argv.host.trim()) {
	config.host = argv.host;
}

if (typeof argv.port === 'number' && !Number.isNaN(argv.port)) {
	config.port = argv.port;
}

console.log('ses-local-inbox: starting server...');
server(config)
	.then((s) => {
		console.log(`ses-local-inbox: server running at ${getAddress(s)}`);
	})
	.catch((error: unknown) => {
		console.log('ses-local-inbox: failed to start server');
		console.error(error);
		process.exit(1);
	});
