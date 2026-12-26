import { type DBSchema, type IDBPDatabase, openDB } from 'idb';
import type { IRedaction, ULID } from '../../models/redaction';
import { Idb } from '../../models/redaction';

interface IExtensionDbSchema extends DBSchema {
	redactions: {
		key: ULID;
		value: IRedaction;
		indexes: { 'by-target': string; 'by-alias': string };
	};
}

type ExtensionDb = IDBPDatabase<IExtensionDbSchema>;

function openExtensionDb(): Promise<ExtensionDb> {
	return openDB<IExtensionDbSchema>(Idb.DbName, 1, {
		upgrade(db: IDBPDatabase<IExtensionDbSchema>) {
			const store = db.createObjectStore(Idb.DbObjectStoreName, {
				keyPath: 'id',
				autoIncrement: false,
			});

			store.createIndex('by-target', 'target');
			store.createIndex('by-alias', 'alias');
		},
	});
}

export { type ExtensionDb, openExtensionDb };
