import type { ProxyServiceKey } from '@webext-core/proxy-service';
import type { IRedaction } from '../../models/redaction';
import type { ExtensionDb } from '../data/database';

interface IRedactionService {
	addMany(redactions: IRedaction[]): Promise<IRedaction[]>;
	getAll(): Promise<IRedaction[]>;
	getManyByAlias(aliases: string[]): Promise<IRedaction[]>;
	getByAlias(alias: string): Promise<IRedaction | null>;
}

// db errors are logged and swallowed: callers get the fallback
async function safe<T>(fallback: T, run: () => Promise<T>): Promise<T> {
	try {
		return await run();
	} catch (err) {
		console.error(err);

		return fallback;
	}
}

function createRedactionService(_db: Promise<ExtensionDb>): IRedactionService {
	return {
		addMany: (redactions) =>
			safe([], async () => {
				const db = await _db;

				await Promise.all(
					redactions.map((redaction) => db.add('redactions', redaction)),
				);

				return redactions;
			}),
		getAll: () => safe([], async () => (await _db).getAll('redactions')),
		getManyByAlias: (aliases) =>
			safe([], async () => {
				const db = await _db;

				const results = await Promise.all(
					[...new Set(aliases)].map((alias) =>
						db.getFromIndex('redactions', 'by-alias', alias),
					),
				);

				return results.filter((redaction) => redaction !== undefined);
			}),
		getByAlias: (alias) =>
			safe(
				null,
				async () =>
					(await (await _db).getFromIndex('redactions', 'by-alias', alias)) ||
					null,
			),
	};
}

const REDACTION_SERVICE_KEY =
	'redaction-service' as ProxyServiceKey<IRedactionService>;

export {
	createRedactionService,
	type IRedactionService,
	REDACTION_SERVICE_KEY,
};
