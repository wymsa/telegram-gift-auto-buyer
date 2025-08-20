import { GiftReceiver, Result } from 'src/types.js';
import { fail, ok } from 'src/utils.js';
import { TelegramClient, Api } from 'telegram';

export class TelegramUserReceiver {
	constructor(private readonly telegramClient: TelegramClient) {}

	async getReceiver(username: string): Promise<Result<GiftReceiver>> {
		try {
			const receiver: Api.contacts.ResolvedPeer = await this.telegramClient.invoke(
				new Api.contacts.ResolveUsername({ username: username })
			);

			const { id, accessHash } = receiver.users[0] as Api.User;

			if (!id || !accessHash)
				return fail(`[${this.constructor.name} Error] Receiver credentials are not found`);

			return ok({ id, accessHash });
		} catch (error: unknown) {
			if (error instanceof Api.RpcError) {
				return fail(`[${this.constructor.name} Error]: ${error.errorMessage}`, error);
			} else {
				return fail(`[${this.constructor.name} Error]: ${(error as any).message}`, error);
			}
		}
	}
}
