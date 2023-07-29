module.exports = {
	apps: [
		{
			name: `socket.server`,
			namespace: 'scheduler',
			script: `./server.js`,
			instances: 1,
		},
		{
			name: `worker.db`,
			script: `./workers/save.to.db.js`,
			instances: 3,
		},
	],
};