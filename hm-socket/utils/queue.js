const amqp = require('amqplib');

class QueueConnection {
	constructor() {
		this.connection = null;
	}

	async connect() {
		if (!this.connection) {
			try {
				let amqpHost = process.env.AMQP_HOST || '127.0.0.1';
				this.connection = await amqp.connect(`amqp://${amqpHost}:5672`);
				console.log('[x] Connected to RabbitMQ');
			} catch (error) {
				console.error('[!] Error connecting to RabbitMQ:', error);
			}
		}
		return this.connection;
	}

	async close() {
		if (this.connection) {
			try {
				await this.connection.close();
				console.log('Connection to RabbitMQ closed');
			} catch (error) {
				console.error('Error closing RabbitMQ connection:', error);
			}
		}
	}

	async produce(queueName, msg) {
		try {
			const conn = await this.connect();
			const channel = await conn.createChannel();
			await channel.assertQueue(queueName, { durable: true });

			channel.sendToQueue(queueName, Buffer.from(msg));
		} catch (err) {
			console.log(` [!] Error publishing message: ${err}`);
		}
	}

	async listen(queueName, cb) {
		const conn  = await this.connect();
		const channel = await conn.createChannel();
		await channel.assertQueue(queueName, { durable: true });
		await channel.prefetch(1);

		console.log('[x] Worker is waiting for messages in queue: ', queueName);

		channel.consume(queueName, async (msg) => {
			if (msg) {
				try {
					cb(msg);
					channel.ack(msg);
				} catch (err) {
					console.error('Error processing message:', err);
					channel.nack(msg, false, false);
				}
			}
		});
	}
}

module.exports = QueueConnection;
