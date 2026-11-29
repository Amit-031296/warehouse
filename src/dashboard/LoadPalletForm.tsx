import { useState } from "react";
import { warehouseApi } from "../api/warehouseApi";

const INITIAL_FORM = {
  pallet_id: "",
  sku: "",
  units: 10,
  description: "",
  target_location: "",
};

export default function LoadPalletForm({userDetails, emptySlots = [], isFull = false, onLoadSuccess }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: string }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const payload = {
      pallet_id: form.pallet_id.trim().toUpperCase(),
      sku: form.sku.trim(),
      units: Number(form.units),
      description: form.description.trim(),
      ...(form.target_location ? { target_location: form.target_location } : {}),
    };

    try {
      const result = await warehouseApi.loadPallet(payload, userDetails.username, userDetails.password);
      setFeedback({
        type: "success",
        message: `Pallet ${payload.pallet_id} loaded (${result.route})`,
      });
      setForm(INITIAL_FORM);
      if (onLoadSuccess) {
        await onLoadSuccess(result);
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to load pallet.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Load Pallet (A1 → Storage)</h2>
          <p className="text-xs text-slate-500">Enter pallet details at transfer point A1</p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-green-50 text-green-700 font-medium">
          Inbound
        </span>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-lg text-xs font-medium border ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-rose-50 border-rose-200 text-rose-800"
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Pallet ID <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="pallet_id"
            required
            maxLength={32}
            placeholder="e.g. PLT07"
            value={form.pallet_id}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg uppercase focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            SKU <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="sku"
            required
            maxLength={64}
            placeholder="e.g. SKU-6012"
            value={form.sku}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Units <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            name="units"
            required
            min={1}
            value={form.units}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Target Storage Location
          </label>
          <select
            name="target_location"
            value={form.target_location}
            onChange={handleChange}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Auto-Assign Nearest Open Slot</option>
            {emptySlots.map((slot) => (
              <option key={slot.location} value={slot.location}>
                {slot.location} (Empty)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
        <input
          type="text"
          name="description"
          maxLength={255}
          placeholder="e.g. Copper Wiring Spools"
          value={form.description}
          onChange={handleChange}
          className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      <button
        type="submit"
        disabled={submitting || isFull}
        className="w-full py-2.5 px-4 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold rounded-lg transition disabled:opacity-50"
      >
        {isFull
          ? "Warehouse Full (24/24)"
          : submitting
          ? "Submitting Load..."
          : "Submit Load Data"}
      </button>
    </form>
  );
}
