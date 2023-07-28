const { default: axios } = require('axios');
require('dotenv').config({ path: './config.env' });
const QueueConnection = require('../utils/queue');

const {queue_names} = require('../constants');

function startWorker() {
	const queueConn = new QueueConnection(queue_names.DESIGNS_TABLE_QUEUE);

	queueConn.listen(async (msg) => {
		console.log('[x] Receive msg:');

		const data = JSON.parse(msg.content.toString());

		console.log('[x] Updating design: ', data.id);

		try {
			await axios.patch(
				`${process.env.API_URL}/api/v1/designs/${data.id}`,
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
