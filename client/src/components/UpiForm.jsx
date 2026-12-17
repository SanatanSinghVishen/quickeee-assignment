import { UPI_APPS, validateUpiId } from '../domain/validation';

export default function UpiForm({
  selectedApp,
  onSelectApp,
  upiId,
  onUpiIdChange,
}) {
  const check = validateUpiId(upiId);

  const handleAppPick = (app) => {
    onSelectApp(app.id);
    if (!upiId.trim()) {
      onUpiIdChange(`sanatan${app.suffix}`);
    } else if (upiId.includes('@')) {
      const prefix = upiId.split('@')[0] || 'sanatan';
      onUpiIdChange(`${prefix}${app.suffix}`);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#5C5852] block mb-2.5">
          Select UPI App
        </span>
        <div className="grid grid-cols-3 gap-2.5">
          {UPI_APPS.map((app) => {
            const active = selectedApp === app.id;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => handleAppPick(app)}
                aria-pressed={active}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[#171614] bg-[#F1EBE1] text-[#171614] ring-1 ring-[#171614]'
                    : 'border-[#E4DDD3] bg-[#FAF7F2] text-[#5C5852] hover:border-[#9A7B4F]'
                }`}
              >
                {app.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="upi-id-input" className="block text-xs font-semibold text-[#171614] mb-1.5">
          Or Enter UPI ID
        </label>
        <input
          id="upi-id-input"
          type="text"
          value={upiId}
          onChange={(e) => onUpiIdChange(e.target.value)}
          placeholder="e.g. name@okicici (try fail@upi to test retry)"
          className={`w-full rounded-xl border px-3.5 py-2.5 text-sm bg-[#FAF7F2] text-[#171614] focus:outline-none ${
            upiId && !check.valid
              ? 'border-[#9A3412] focus:border-[#9A3412]'
              : 'border-[#E4DDD3] focus:border-[#171614]'
          }`}
        />
        {upiId && !check.valid && (
          <p role="alert" className="text-xs text-[#9A3412] mt-1.5">
            {check.error}
          </p>
        )}
        <p className="text-[11px] text-[#5C5852] mt-1.5">
          Mocked UPI verification — no real payment request is sent.
        </p>
      </div>
    </div>
  );
}
