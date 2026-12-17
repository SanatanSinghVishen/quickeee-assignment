import { ALL_BANKS, POPULAR_BANKS } from '../domain/validation';

export default function BankSelector({ selectedBankId, onSelectBank }) {
  return (
    <div className="space-y-4">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5C5852] block mb-2.5">
          Popular Banks
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {POPULAR_BANKS.map((bank) => {
            const active = selectedBankId === bank.id;
            return (
              <button
                key={bank.id}
                type="button"
                onClick={() => onSelectBank(bank.id)}
                aria-pressed={active}
                className={`py-2.5 px-3 rounded-xl border text-left text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[#171614] bg-[#F1EBE1] text-[#171614] ring-1 ring-[#171614]'
                    : 'border-[#E4DDD3] bg-[#FAF7F2] text-[#5C5852] hover:border-[#9A7B4F]'
                }`}
              >
                {bank.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="all-banks-select" className="block text-xs font-semibold text-[#171614] mb-1.5">
          All Supported Banks
        </label>
        <select
          id="all-banks-select"
          aria-label="Select bank for Net Banking"
          value={selectedBankId}
          onChange={(e) => onSelectBank(e.target.value)}
          className="w-full rounded-xl border border-[#E4DDD3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#171614] focus:outline-none focus:border-[#171614]"
        >
          <option value="">Choose a bank...</option>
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
