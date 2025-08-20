import * as z from 'zod/v4';
import path from 'node:path';
import fs from 'node:fs/promises';
import {
	ApplicationSettings,
	ApplicationSettingsSchema,
	BuyerCredentials,
	Result
} from 'src/types.js';
import { fail, ok, rl } from 'src/utils.js';
import { TelegramClient, sessions } from 'telegram';

export class ApplicationBootstrapper {
	private readonly configPath: string = path.join(process.cwd(), 'settings.json');
	private configObject: ApplicationSettings | null = null;

	constructor() {}

	async loadConfig(): Promise<Result<ApplicationSettings>> {
		try {
			const fileContent = await fs.readFile(this.configPath, 'utf-8');
			const config: ApplicationSettings = JSON.parse(fileContent);

			const validatedConfig = await this.validateConfig(config);
			if (validatedConfig.error) {
				throw new Error(
					'Configuration loading error, please verify the configuration file is correct',
					{ cause: validatedConfig.error }
				);
			}

			this.configObject = config;

			return ok(config);
		} catch (error: unknown) {
			const errorCode = (error as any).code;

			switch (errorCode) {
				case 'ENOENT':
					return fail(
						`[${this.constructor.name} Error]: Configuration file not found: ${this.configPath}`,
						error
					);
				case 'EACCES':
				case 'EPERM':
					return fail(
						`[${this.constructor.name} Error]: Permission denied accessing configuration file: ${this.configPath}`,
						error
					);

				default:
					return fail(
						`[${this.constructor.name} Error]: Configuration loading error: ${(error as any).message || 'Unknown error'}`,
						error
					);
			}
		}
	}

	loadBuyerCredentials(accountName: string): Result<BuyerCredentials> {
		const foundBuyer = this.configObject?.buyers.find((buyer) => buyer.name === accountName);

		if (foundBuyer) return ok(foundBuyer);

		return fail(`[${this.constructor.name} Error]: Buyer with name ${accountName} not found`);
	}

	async connectToTelegramClient(buyer: BuyerCredentials): Promise<Result<TelegramClient>> {
		try {
			const client = new TelegramClient(new sessions.MemorySession(), buyer.apiID, buyer.apiHash, {
				connectionRetries: 5,
				proxy: {
					ip: '185.198.59.237',
					port: 42929,
					socksType: 5
				}
			});
			await client.start({
				phoneNumber: buyer.phoneNumber,
				phoneCode: async () => await rl.question('Enter verification code: '),
				onError: (error) => {
					throw new Error(error.message, { cause: error.stack });
				}
			});

			return ok(client);
		} catch (error: unknown) {
			return fail(
				`[${this.constructor.name} Error]: ${(error as any).message || 'Unknown error'}`,
				error
			);
		}
	}

	private async validateConfig(config: any) {
		return ApplicationSettingsSchema.safeParseAsync(config);
	}
}
