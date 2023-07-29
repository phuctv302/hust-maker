const express = require('express');
const dotenv = require('dotenv');
const http = require('http');
const app = express();
const AutoSaver = require('true-autosaver');
const server = http.createServer(app);

app.enable('trust proxy');

const { queue_names } = require('./constants');

const ArrayUtils = require('./utils/array');
const QueueConnection = require('./utils/queue');

dotenv.config({ path: './config.env' });

process.on('uncaughtException', (error) => {
	console.error('Uncaught Exception:');
	console.log(error.name, error.message);

	process.exit(1);
});

const socketIo = require('socket.io')(server, {
	cors: {
		origin: [`http://${process.env.SERVER_HOST}`, 'http://127.0.0.1:3000', 'http://localhost'],
		method: ['GET', 'POST'],
		transports: ['websocket', 'polling'],
	},
	path: '/hm-socket',
	allowEIO3: true,
});

let countErrors = 0;
let designRooms = [];
let users = {};

const queueConn = new QueueConnection(queue_names.DESIGNS_TABLE_QUEUE_TEST);

socketIo.on('connection', async (socket) => {
	///Handle khi có connect từ client tới
	console.log('New client connected ' + socket.id);

	const autoSaver = new AutoSaver(
		`Design:${socket.id}`,
		5,
		3,
		async function (save_data) {
			// save to db
			if (typeof save_data.cacheObjects == 'string') {
				save_data.cacheObjects = JSON.parse(save_data.cacheObjects);
			}

			const data = JSON.stringify(save_data);
			
			await queueConn.produce(data);

			ArrayUtils.filterUniqueByKey(save_data).forEach(el => {
				socketIo.to(el.id).emit('saving-status', { value: 'saved' });
			});
		},
		{
			url: process.env.REDIS_URL || 'localhost:6379',
			auth: {
				username: process.env.REDIS_USERNAME,
				password: process.env.REDIS_PASSWORD,
			},
		}
	);

	// event when someone is editing canvas
	socket.on('edit-client', async function (data) {
		if (!data) {
			return;
		}

		if (data.cacheObjects) {
			await autoSaver.addData({...data});
		}

		await socketIo.to(data.id).emit('saving-status', { value: 'saving' });
		await socket.to(data?.id).emit('sendDataServer', data);
		console.log('[x] Broadcast data from Server: ', data.id);
	});

	socket.on('update-layer', async function (data) {
		if (!data) {
			return;
		}

		if (data.cacheObjects) {
			await autoSaver.addData({...data});
		}

		await socketIo.to(data.id).emit('saving-status', { value: 'saving' });
		await socket.to(data.id).emit('updated-layer', data);
		console.log('[x] Broadcast data from Server: ', data.id);
	});

	// socket.on('cursor-position', (cursorData) => {
	// 	socket.to(cursorData.id).emit('update-cursor-position', cursorData);
	// });

	// for displaying current online joiner
	socket.on('join-design', async ({ designId, user }) => {
		// join room for each design
		let design = designRooms.find((el) => el.id === designId);
		if (!design) {
			design = {
				id: designId,
				socketIds: [],
			};
			designRooms.push(design);
		}
		design.socketIds.push(socket.id);
		design.socketIds = [...new Set(design.socketIds)]; // remove duplicates
		socket.join(designId);

		users[socket.id] = user;

		// update online joiners
		let onlineJoiners = design.socketIds.map((socketId) => users[socketId]);
		onlineJoiners = ArrayUtils.filterUniqueByKey(onlineJoiners);
		socketIo.to(designId).emit('update-online-joiners', onlineJoiners);

		console.log(`Socket ${socket.id} joined design ${designId}`);
	});

	socket.on('disconnect', async () => {
		// user leave room

		const leavedDesignRoom = designRooms.find((design) => design.socketIds.includes(socket.id));

		if (leavedDesignRoom) {
			// socket.to(leavedDesignRoom.id).emit('user-disconnected', users[socket.id]);

			socket.leave(leavedDesignRoom.id);
			const index = leavedDesignRoom.socketIds.indexOf(socket.id);
			if (index !== -1) {
				leavedDesignRoom.socketIds.splice(index, 1);
			}

			let onlineJoiners = leavedDesignRoom.socketIds.map((socketId) => users[socketId]);
			onlineJoiners = ArrayUtils.filterUniqueByKey(onlineJoiners);
			socketIo.to(leavedDesignRoom.id).emit('update-online-joiners', onlineJoiners);
		}

		delete users[socket.id];
		console.log('Client disconnected');
	});
});

const startServer = () => {
	const PORT = process.env.PORT || 3001;
	server.listen(PORT, () => {
		console.log(`Server socket is running on port ${PORT}`);
	});
};
// Start server initially
startServer();

const restartInterval = 10 * 1000; // 10 seconds

const restartServer = () => {
	console.log('[*] Restarting server...');
	try {
		server.close();
	} catch (err) {
		console.log('[!] Error occured while closing server: ', err);
	}
	startServer();
};

// check error and restart interval
setInterval(() => {
	if (countErrors) {
		restartServer();
		countErrors = 0;
	}
}, restartInterval);

// Handler other process errors
process.on('unhandledRejection', (error) => {
	console.error('Unhandled Rejection;');
	console.log(error.name, error.message);

	// finish all pending request
	server.close(() => {
		process.exit(1);
	});
});
