import { Result, StarGift } from 'src/types.js';
import { fail, ok } from 'src/utils.js';
import { TelegramClient, Api } from 'telegram';

export class TelegramStarGifts {
	constructor(private readonly telegramClient: TelegramClient) {}

	async getAllAvailableStarGifts(): Promise<Result<StarGift[]>> {
		try {
			const availableGifts = (await this.telegramClient.invoke(
				new Api.payments.GetStarGifts({ hash: 0 })
			)) as Api.payments.StarGifts;

			const formattedStarGifts: StarGift[] = [];

			availableGifts.gifts.forEach((gift) => {
				const { limited, soldOut, id, stars, availabilityTotal, availabilityRemains } =
					gift as Api.StarGift;

				if (!soldOut) {
					formattedStarGifts.push({
						id,
						stars: stars.valueOf(),
						limited: !!limited,
						soldOut: !!soldOut,
						availabilityRemains: availabilityRemains ?? 0,
						availabilityTotal: availabilityTotal ?? 0
					});
				}
			});

			return ok(formattedStarGifts);
		} catch (error: unknown) {
			if (error instanceof Api.RpcError) {
				return fail(`[${this.constructor.name} Error]: ${error.errorMessage}`, error);
			} else {
				return fail(`[${this.constructor.name} Error]: ${(error as any).message}`, error);
			}
		}
	}

	//TODO: Проверка на soldout, availabilityRemains, availabilityTotal
	async getAllAvailableLimitedStarGifts(): Promise<Result<StarGift[]>> {
		try {
			const availableGifts = (await this.telegramClient.invoke(
				new Api.payments.GetStarGifts({ hash: 0 })
			)) as Api.payments.StarGifts;

			const formattedStarGifts: StarGift[] = [];

			availableGifts.gifts.forEach((gift) => {
				const {
					limited,
					soldOut,
					id,
					stars,
					availabilityTotal,
					availabilityRemains,
					firstSaleDate
				} = gift as Api.StarGift;

				if (limited) {
					formattedStarGifts.push({
						id,
						stars: stars.valueOf(),
						limited: !!limited,
						soldOut: !!soldOut,
						availabilityRemains: availabilityRemains ?? 0,
						availabilityTotal: availabilityTotal ?? 0
					});
				}
			});

			return ok(formattedStarGifts);
		} catch (error: unknown) {
			if (error instanceof Api.RpcError) {
				return fail(`[${this.constructor.name} Error]: ${error.errorMessage}`, error);
			} else {
				return fail(`[${this.constructor.name} Error]: ${(error as any).message}`, error);
			}
		}
	}
}
