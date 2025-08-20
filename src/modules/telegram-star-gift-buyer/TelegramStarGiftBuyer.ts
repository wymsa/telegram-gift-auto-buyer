import { Result } from 'src/types.js';
import { fail, ok } from 'src/utils.js';
import { TelegramClient, Api } from 'telegram';

export class TelegramStarGiftBuyer {
	constructor(private readonly telegramClient: TelegramClient) {}

	async createPaymentForm(
		invoice: Api.InputInvoiceStarGift
	): Promise<Result<Api.payments.TypePaymentForm>> {
		try {
			const paymentForm = await this.telegramClient.invoke(
				new Api.payments.GetPaymentForm({
					invoice: invoice
				})
			);

			return ok(paymentForm);
		} catch (error: unknown) {
			if (error instanceof Api.RpcError) {
				return fail(`[${this.constructor.name} Error]: ${error.errorMessage}`, error);
			} else {
				return fail(`[${this.constructor.name} Error]: ${(error as any).message}`, error);
			}
		}
	}

	async proccessPayment(
		paymentForm: Api.payments.TypePaymentForm,
		invoice: Api.InputInvoiceStarGift
	): Promise<Result<Api.payments.TypePaymentResult>> {
		try {
			const sendStarsForm = await this.telegramClient.invoke(
				new Api.payments.SendStarsForm({
					formId: paymentForm.originalArgs.formId,
					invoice: invoice
				})
			);

			return ok(sendStarsForm);
		} catch (error: unknown) {
			if (error instanceof Api.RpcError) {
				return fail(`[${this.constructor.name} Error]: ${error.errorMessage}`, error);
			} else {
				return fail(`[${this.constructor.name} Error]: ${(error as any).message}`, error);
			}
		}
	}
}
