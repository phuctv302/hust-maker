import NextAuth from 'next-auth';
import EmailProvider from 'next-auth/providers/email';
import GitHubProvider from 'next-auth/providers/github';
import GoogleProvider from 'next-auth/providers/google';
import { MongoClient } from 'mongodb';
import { MongoDBAdapter } from '@auth/mongodb-adapter';

import getConfig from 'next/config';
const { serverRuntimeConfig, publicRuntimeConfig } = getConfig()

if (!publicRuntimeConfig.MONGODB_URI) {
	throw new Error('Invalid/Missing environment variable: "MONGODB_URI"');
}

const uri = publicRuntimeConfig.MONGODB_URI;
const options = {};

let client: MongoClient;
let clientPromise: Promise<MongoClient>;

if (publicRuntimeConfig.NODE_ENV === 'development') {
	// In development mode, use a global variable so that the value
	// is preserved across module reloads caused by HMR (Hot Module Replacement).
	if (!global._mongoClientPromise) {
		client = new MongoClient(uri, options);
		global._mongoClientPromise = client.connect();
	}
	clientPromise = global._mongoClientPromise;
} else {
	// In production mode, it's best to not use a global variable.
	client = new MongoClient(uri, options);
	clientPromise = client.connect();
}

export default NextAuth({
	providers: [
		GitHubProvider({
			clientId: publicRuntimeConfig.GITHUB_ID,
			clientSecret: publicRuntimeConfig.GITHUB_SECRET,
		}),
		GoogleProvider({
			clientId: publicRuntimeConfig.GOOGLE_CLIENT_ID,
			clientSecret: publicRuntimeConfig.GOOGLE_CLIENT_SECRET,
		}),
		EmailProvider({
			server: {
				host: publicRuntimeConfig.EMAIL_SERVER_HOST,
				port: publicRuntimeConfig.EMAIL_SERVER_PORT,
				auth: {
					user: publicRuntimeConfig.EMAIL_SERVER_USER,
					pass: publicRuntimeConfig.EMAIL_SERVER_PASSWORD,
				},
			},
			from: publicRuntimeConfig.EMAIL_FROM,
		}),
	],
	jwt: {
		maxAge: 60 * 60 * 24 * 30,
	},
	adapter: MongoDBAdapter(clientPromise),
});
