const { default: axios } = require('axios');
const QueueConnection = require('../utils/queue');

const QUEUE_NAME = 'PERSIST_TABLE_DESIGNS';

function startWorker() {
	const queueConn = new QueueConnection();

	queueConn.listen(QUEUE_NAME, async (msg) => {
		console.log('[x] Receive msg:');

		const data = JSON.parse(msg.content.toString());

		console.log('[x] Updating design: ', data.id);

		try {
			await axios.patch(
				`http://${process.env.SERVER_HOST}:${process.env.SERVER_PORT}/api/v1/designs/${data.id}`,
				{
					elements: data.cacheObjects,
					thumbnail: data.thumbnail,
				},
				{
					headers: {
						Authorization: `Bearer ${data.token}`,
					},
				}
			);
			console.log('[x] Success persist data to DB');
		} catch (err) {
			console.log('Error persisting data to DB: ', err.response?.data?.message);
		}
	});
}

startWorker();
