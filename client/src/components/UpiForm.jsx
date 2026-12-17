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
        <span className="text-xs font-medium text-[#5E554A] block mb-2.5">
          Select UPI app
        </span>
        <div className="grid grid-cols-3 gap-3">
          {UPI_APPS.map((app) => {
            const active = selectedApp === app.id;
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => handleAppPick(app)}
                aria-pressed={active}
                className={`py-2.5 px-3 rounded-lg border text-xs font-medium transition-colors duration-150 cursor-pointer ${
                  active
                    ? 'border-[#1F1B16] bg-[#EFE9DF] text-[#1F1B16] ring-1 ring-[#1F1B16]'
                    : 'border-[#1F1B16]/12 bg-[#F7F4EE] text-[#5E554A] hover:border-[#1F1B16]/35'
                }`}
              >
                {app.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="upi-id-input" className="block text-xs font-medium text-[#1F1B16] mb-1.5">
          Or Enter UPI ID
        </label>
        <input
          id="upi-id-input"
          type="text"
          value={upiId}
          onChange={(e) => onUpiIdChange(e.target.value)}
          placeholder="name@okicici"
          className={`w-full rounded-lg border px-3.5 py-2.5 text-sm bg-[#F7F4EE] text-[#1F1B16] placeholder:text-[#7B7266] focus:outline-none transition-colors duration-150 ${
            upiId && !check.valid
              ? 'border-[#B91C1C] focus:border-[#B91C1C]'
              : 'border-[#1F1B16]/12 focus:border-[#1F1B16]'
          }`}
        />
        {upiId && !check.valid && (
          <p role="alert" className="text-xs text-[#B91C1C] mt-1.5">
            {check.error}
          </p>
        )}
        <p className="text-xs text-[#7B7266] mt-1.5">
          Mocked UPI verification (enter fail@upi to test decline &amp; retry)
        </p>
      </div>
    </div>
  );
}
