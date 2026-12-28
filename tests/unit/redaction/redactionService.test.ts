import { beforeEach, describe, expect, test } from 'bun:test';
import type { IRedaction, ULID } from '@/models/redaction';
import type { ExtensionDb } from '@/utils/data/database';
import {
	createRedactionService,
	type IRedactionService,
} from '@/utils/redaction/redactionService';

function makeRedaction(overrides: Partial<IRedaction> = {}): IRedaction {
	return {
		id: '01ARZ3NDEKTSV4RRFFQ69G5FAV' as ULID,
		target: 'original-value',
		alias: 'ALIAS_VALUE',
		timestamp: 0,
		...overrides,
	};
}

function createMockDb(store: Map<ULID, IRedaction>) {
	return {
		add: async (_store: string, value: IRedaction) => {
			store.set(value.id, value);
			return value.id;
		},
		getAll: async () => [...store.values()],
		// by-alias is the only index the service reads
		getFromIndex: async (_store: string, _index: string, key: string) =>
			[...store.values()].find((redaction) => redaction.alias === key),
	};
}

function throwingService(): IRedactionService {
	const fail = async () => {
		throw new Error('DB error');
	};

	return createRedactionService(
		Promise.resolve({
			add: fail,
			getAll: fail,
			getFromIndex: fail,
		} as unknown as ExtensionDb),
	);
}

const redactionA = makeRedaction({
	id: '01ARZ3NDEKTSV4RRFFQ69G5FAV' as ULID,
	target: 'target-a',
	alias: 'alias-a',
});
const redactionB = makeRedaction({
	id: '01ARZ3NDEKTSV4RRFFQ69G5FAX' as ULID,
	target: 'target-b',
	alias: 'alias-b',
});

let store: Map<ULID, IRedaction>;
let service: IRedactionService;

beforeEach(() => {
	store = new Map();
	service = createRedactionService(
		Promise.resolve(createMockDb(store) as unknown as ExtensionDb),
	);
});

describe('addMany', () => {
	test('returns the input array and persists every record', async () => {
		expect(await service.addMany([redactionA, redactionB])).toEqual([
			redactionA,
			redactionB,
		]);
		expect(store.size).toBe(2);
	});

	test('returns an empty array for empty input', async () => {
		expect(await service.addMany([])).toEqual([]);
	});

	test('returns an empty array when the db throws', async () => {
		expect(await throwingService().addMany([redactionA])).toEqual([]);
	});
});

describe('getAll', () => {
	test('returns an empty array for an empty store', async () => {
		expect(await service.getAll()).toEqual([]);
	});

	test('returns every stored redaction', async () => {
		store.set(redactionA.id, redactionA);
		store.set(redactionB.id, redactionB);

		const result = await service.getAll();

		expect(result).toHaveLength(2);
		expect(result).toContainEqual(redactionA);
		expect(result).toContainEqual(redactionB);
	});

	test('returns an empty array when the db throws', async () => {
		expect(await throwingService().getAll()).toEqual([]);
	});
});

describe('getManyByAlias', () => {
	beforeEach(() => {
		store.set(redactionA.id, redactionA);
		store.set(redactionB.id, redactionB);
	});

	test('returns the redaction matching one alias', async () => {
		expect(await service.getManyByAlias(['alias-a'])).toEqual([redactionA]);
	});

	test('returns every redaction matching multiple aliases', async () => {
		expect(await service.getManyByAlias(['alias-a', 'alias-b'])).toHaveLength(
			2,
		);
	});

	test('ignores aliases with no match', async () => {
		expect(await service.getManyByAlias(['alias-a', 'unknown'])).toEqual([
			redactionA,
		]);
	});

	test('returns an empty array for empty input', async () => {
		expect(await service.getManyByAlias([])).toEqual([]);
	});

	test('returns an empty array when the db throws', async () => {
		expect(await throwingService().getManyByAlias(['alias-a'])).toEqual([]);
	});
});

describe('getByAlias', () => {
	test('returns the redaction when the alias matches', async () => {
		store.set(redactionA.id, redactionA);

		expect(await service.getByAlias('alias-a')).toEqual(redactionA);
	});

	test('returns null when no redaction has that alias', async () => {
		expect(await service.getByAlias('unknown-alias')).toBeNull();
	});

	test('returns null when the db throws', async () => {
		expect(await throwingService().getByAlias('alias-a')).toBeNull();
	});
});
