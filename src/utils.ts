import { Result } from 'src/types.js';
import { createInterface } from 'readline/promises';
import { stdin, stdout } from 'process';

export function ok<T>(data: T): Result<T> {
	return { success: true, data };
}

export function fail<T = never>(error: string, errorStack?: any): Result<T> {
	return { success: false, error, errorStack };
}

export const rl = createInterface({ input: stdin, output: stdout });
