import 'dotenv/config';

import constants from 'src/constants.js';
import { TelegramClient, sessions, Api } from 'telegram';

import chalk from 'chalk';
import fs from 'node:fs/promises';
import { TelegramUserBuyer } from 'src/modules/telegram-user-buyer/TelegramUserBuyer.js';
import { TelegramStarGifts } from 'src/modules/telegram-star-gifts/TelegramStarGifts.js';
import { TelegramUserReceiver } from 'src/modules/telegram-user-receiver/TelegramUserReceiver.js';
import { TelegramGiftService } from 'src/modules/telegram-gift/TelegramService.js';
import path from 'node:path';
import { ApplicationSettings } from 'src/types.js';
import { fail } from 'src/utils.js';
import { ApplicationBootstrapper } from 'src/modules/application-bootstrap/ApplicationBootstrapper.js';

async function main() {
	const bootstrap = new ApplicationBootstrapper();

	// ЗАГРУЗКА КОНФИГА settings.json
	const config = await bootstrap.loadConfig();
	if (!config.success) throw new Error(config.error, { cause: config.errorStack });
	console.log('Конфиг загружен');

	// ЗАГРУЗКА ДАННЫХ АККАУНТА ПОКУПАТЕЛЯ
	const buyerCredentials = bootstrap.loadBuyerCredentials('account_1');
	if (!buyerCredentials.success) throw new Error(buyerCredentials.error);
	console.log(
		`Аккаунт покупатель ${buyerCredentials.data.name} (${buyerCredentials.data.phoneNumber}) загружен`
	);

	// ЗАГРУЗКА ТЕЛЕГРАММ КЛИЕНТА
	const telegramClient = await bootstrap.connectToTelegramClient(buyerCredentials.data);
	if (!telegramClient.success)
		throw new Error(telegramClient.error, { cause: telegramClient.errorStack });

	console.log(`Телеграм клиент загружен: ${(await telegramClient.data.getMe()).username}`);

	// const accountName = await rl.question('Enter unique account name: ');
	// const accountName = 'account_1';
	// const jsonSettings: ApplicationSettings = JSON.parse(
	// 	await fs.readFile(path.join(process.cwd(), 'settings.json'), 'utf-8')
	// );
	// const buyer = jsonSettings.buyers.find((buyer) => buyer.name === accountName);
	// const { username } = jsonSettings.receiver;

	// if (!buyer) {
	// 	console.log(`Buyer with name ${accountName} not found`);
	// 	rl.close();
	// 	return;
	// }

	// const client = new TelegramClient(new sessions.MemorySession(), buyer.apiID, buyer.apiHash, {
	// 	connectionRetries: 5
	// });
	// await client.start({
	// 	phoneNumber: buyer.phoneNumber,
	// 	phoneCode: async () => await rl.question('Enter verification code: '),
	// 	onError: (error) => console.error(error)
	// });

	// const telegramUserReceiver = new TelegramUserReceiver(client);
	// const receiver = await telegramUserReceiver.getReceiver('djsadjasdsdjasdjsadjsajsadj');

	// if (!receiver.success) {
	// 	console.log(`Receiver with username ${'djsadjasdsdjasdjsadjsajsadj'} not found`);
	// 	rl.close();
	// 	await client.destroy();
	// 	return;
	// }

	// console.log(client.session.save());

	// const telegramUserBuyer = new TelegramUserBuyer(client);
	// const telegramUserReceiver = new TelegramUserReceiver(client);
	// const telegramStarGifts = new TelegramStarGifts(client);

	// const telegramGiftService = new TelegramGiftService(client);

	// const receiver = await telegramUserReceiver.getReceiver('wymsa');
	// if (!receiver.success) throw new Error(receiver.error);

	// const buyerBalance = await telegramUserBuyer.getStarsBalance();
	// if (!buyerBalance.success) {
	// 	throw new Error(buyerBalance.error);
	// }

	// console.log(`Account balance: ${buyerBalance.data} stars`);

	// const gifts = await telegramStarGifts.getAllAvailableStarGifts();
	// if (!gifts.success) throw new Error(gifts.error);

	// // 7 не лимитка 100 звёзд
	// for (const gift of gifts.data) {
	// 	console.log(gift);
	// 	// const attemp = await telegramGiftService.buyGift(gifts.data[7]!.id, {
	// 	// 	id: receiver.data.id,
	// 	// 	accessHash: receiver.data.accessHash
	// 	// });

	// 	// if (attemp.success) console.log(`Подарок с ID: ${gift.id} успешно куплен`);
	// 	// else console.log(`Ошибка покупки подарка с ID: ${gift.id}, причина: ${attemp.error}`);
	// }

	// const attemp = await telegramGiftService.buyGift(gifts.data[1]!.id, {
	// 	id: receiver.data.id,
	// 	accessHash: receiver.data.accessHash
	// });

	// console.log(attemp);

	process.on('SIGINT', async () => {
		await telegramClient.data.disconnect();
		console.log('SIGINT received');
		process.exit(0);
	});
	process.on('SIGTERM', async () => {
		await telegramClient.data.disconnect();
		console.log('SIGTERM received');
		process.exit(0);
	});
	process.on('SIGHUP', async () => {
		await telegramClient.data.disconnect();
		console.log('SIGHUP received');
		process.exit(0);
	});
}

main().catch((error) => {
	console.log(error.message);
	console.log('trace', error);
});
