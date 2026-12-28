import type { IFilter, ISerializedFilter } from '../models/filter';
import {
	deserializeFilterList,
	filterStore,
	serializeFilterList,
	whitelistStore,
} from './filterStore';

class FilterState {
	#store: typeof filterStore;

	state = $state<IFilter[]>([]);

	constructor(store: typeof filterStore) {
		this.#store = store;
		this.state = deserializeFilterList(store.fallback);
		store.getValue().then(this.updateState);
		store.watch(this.updateState); // for external change to store
	}

	updateState = (serialized: ISerializedFilter[] | null): void => {
		const incoming = serialized ?? this.#store.fallback;

		// ignore the watch() echo of our own setValue(): state already matches,
		// and replacing it would remount every row keyed on these objects
		if (
			JSON.stringify(incoming) ===
			JSON.stringify(serializeFilterList(this.state))
		) {
			return;
		}

		this.state = deserializeFilterList(incoming);
	};

	async #commit(state: IFilter[]): Promise<boolean> {
		try {
			this.state = state;

			await this.#store.setValue(serializeFilterList(this.state));

			return true;
		} catch (err) {
			console.error(err);

			return false;
		}
	}

	addFilter(filter: IFilter): Promise<boolean> {
		return this.#commit([...this.state, filter]);
	}

	removeFilter(index: number): Promise<boolean> {
		return this.#commit(this.state.filter((_, i) => i !== index));
	}

	async updateFilter(index: number, filter: IFilter): Promise<boolean> {
		if (!this.state[index]) return false;

		return this.#commit(this.state.with(index, filter));
	}

	async toggleFilter(index: number): Promise<boolean> {
		const target = this.state[index];

		if (!target) return false;

		target.isEnabled = !target.isEnabled;

		return this.#commit([...this.state]);
	}
}

const filterState = new FilterState(filterStore);
const whitelistState = new FilterState(whitelistStore);

export { FilterState, filterState, whitelistState };
