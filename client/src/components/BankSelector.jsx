import { ALL_BANKS, POPULAR_BANKS } from '../domain/validation';

export default function BankSelector({ selectedBankId, onSelectBank }) {
  return (
    <div className="space-y-4">
      <div>
        <span className="text-xs font-medium text-[#5E554A] block mb-2.5">
          Popular banks
        </span>
        <div className="grid grid-cols-2 gap-3">
          {POPULAR_BANKS.map((bank) => {
            const active = selectedBankId === bank.id;
            return (
              <button
                key={bank.id}
                type="button"
                onClick={() => onSelectBank(bank.id)}
                aria-pressed={active}
                className={`py-2.5 px-3 rounded-lg border text-left text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'border-[#1F1B16] bg-[#EFE9DF] text-[#1F1B16] ring-1 ring-[#1F1B16]'
                    : 'border-[#1F1B16]/12 bg-[#F7F4EE] text-[#5E554A] hover:border-[#1F1B16]/35'
                }`}
              >
                {bank.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="all-banks-select" className="block text-xs font-medium text-[#1F1B16] mb-1.5">
          All supported banks
        </label>
        <select
          id="all-banks-select"
          aria-label="Select bank for Net Banking"
          value={selectedBankId}
          onChange={(e) => onSelectBank(e.target.value)}
          className="w-full rounded-lg border border-[#1F1B16]/12 bg-[#F7F4EE] px-3.5 py-2.5 text-sm text-[#1F1B16] focus:outline-none focus:border-[#1F1B16]"
        >
          <option value="">Choose a bank</option>
          {ALL_BANKS.map((bank) => (
            <option key={bank.id} value={bank.id}>
              {bank.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
