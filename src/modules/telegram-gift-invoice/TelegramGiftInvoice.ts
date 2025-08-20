import bigInt from 'big-integer';
import { Result } from 'src/types.js';
import { fail, ok } from 'src/utils.js';
import { TelegramClient, Api } from 'telegram';

export class TelegramGiftInvoice {
	constructor() {}

	async createInvoice(
		receiverID: bigInt.BigInteger,
		receiverAccessHash: bigInt.BigInteger,
		giftID: bigInt.BigInteger
	): Promise<Result<Api.InputInvoiceStarGift>> {
		try {
			const invoice = new Api.InputInvoiceStarGift({
				peer: new Api.InputPeerUser({
					userId: receiverID,
					accessHash: receiverAccessHash
				}),
				giftId: giftID,
				hideName: true
			});

			return ok(invoice);
		} catch (error: unknown) {
			if (error instanceof Api.RpcError) {
				return fail(`[${this.constructor.name} Error]: ${error.errorMessage}`, error);
			} else {
				return fail(`[${this.constructor.name} Error]: ${(error as any).message}`, error);
			}
		}
	}
}
