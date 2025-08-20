import { BigInteger } from 'big-integer';
import * as z from 'zod/v4';

export const ApplicationSettingsSchema = z.object({
	receiver: z.object({ type: z.enum(['user', 'channel']), username: z.string().trim().nonempty() }),
	buyerSettings: z.object({ minBuyout: z.number().min(0), maxBuyout: z.number() }),
	buyers: z.array(
		z.object({
			name: z.string().trim().nonempty(),
			phoneNumber: z.string().trim().nonempty(),
			apiID: z.number(),
			apiHash: z.string().trim().nonempty()
		})
	)
});

export type ApplicationSettings = z.infer<typeof ApplicationSettingsSchema>;
export type BuyerCredentials = ApplicationSettings['buyers'][0];

export type StarGift = {
	limited: boolean;
	soldOut: boolean;
	id: BigInteger;
	stars: number;
	availabilityTotal: number;
	availabilityRemains: number;
};

export type GiftReceiver = {
	id: BigInteger;
	accessHash: BigInteger;
};

export type BoughtGift = {
	giftID: BigInteger;
};

export type Result<T> =
	| { success: true; data: T }
	| { success: false; error: string; errorStack?: any };
