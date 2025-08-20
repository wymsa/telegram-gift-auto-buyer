import { TelegramGiftInvoice } from 'src/modules/telegram-gift-invoice/TelegramGiftInvoice.js';
import { TelegramStarGiftBuyer } from 'src/modules/telegram-star-gift-buyer/TelegramStarGiftBuyer.js';
import { TelegramStarGifts } from 'src/modules/telegram-star-gifts/TelegramStarGifts.js';
import { TelegramUserBuyer } from 'src/modules/telegram-user-buyer/TelegramUserBuyer.js';
import { TelegramUserReceiver } from 'src/modules/telegram-user-receiver/TelegramUserReceiver.js';
import { TelegramClient } from 'telegram';

import { BigInteger } from 'big-integer';
import { BoughtGift, GiftReceiver, Result } from 'src/types.js';
import { fail, ok } from 'src/utils.js';

export class TelegramGiftService {
	private readonly telegramGiftInvoice: TelegramGiftInvoice;
	private readonly telegramStarGiftBuyer: TelegramStarGiftBuyer;

	constructor(private readonly telegramClient: TelegramClient) {
		this.telegramGiftInvoice = new TelegramGiftInvoice();
		this.telegramStarGiftBuyer = new TelegramStarGiftBuyer(telegramClient);
	}

	//TODO: Проверять баланс и цену гифта тут (пока что на уровне вызовов)
	async buyGift(giftID: BigInteger, receiver: GiftReceiver): Promise<Result<BoughtGift>> {
		const { id, accessHash } = receiver;

		const invoice = await this.telegramGiftInvoice.createInvoice(id, accessHash, giftID);
		if (!invoice.success) throw new Error(`[${this.constructor.name}] Error: ${invoice.error}`);

		const paymentForm = await this.telegramStarGiftBuyer.createPaymentForm(invoice.data);
		if (!paymentForm.success)
			throw new Error(`[${this.constructor.name}] Error: ${paymentForm.error}`);

		const sendStarsForm = await this.telegramStarGiftBuyer.proccessPayment(
			paymentForm.data,
			invoice.data
		);
		if (!sendStarsForm.success)
			return fail(
				`[${this.constructor.name}] Error: ${sendStarsForm.error}`,
				sendStarsForm.errorStack
			);

		return ok({ giftID });
	}
}
