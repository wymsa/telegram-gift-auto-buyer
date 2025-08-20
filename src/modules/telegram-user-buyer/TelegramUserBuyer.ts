import { Result } from 'src/types.js';
import { fail, ok } from 'src/utils.js';
import { TelegramClient, Api } from 'telegram';

export class TelegramUserBuyer {
	constructor(private readonly telegramClient: TelegramClient) {}

	async getStarsBalance(): Promise<Result<number>> {
		try {
			const starsStatusSelf = await this.telegramClient.invoke(
				new Api.payments.GetStarsStatus({
					peer: new Api.InputPeerSelf()
				})
			);

			return ok(starsStatusSelf.balance.amount.valueOf());
		} catch (error: unknown) {
			if (error instanceof Api.RpcError) {
				return fail(`[${this.constructor.name} Error]: ${error.errorMessage}`, error);
			} else {
				return fail(`[${this.constructor.name} Error]: ${(error as any).message}`, error);
			}
		}
	}
}
