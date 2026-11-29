import { useState, useEffect, useMemo } from "react";
import { warehouseApi } from "../api/warehouseApi";

const INITIAL_FORM = {
  source_location: "",
  pallet_id: "",
};

export default function UnloadPalletForm({
  occupiedSlots = [],
  userDetails,
  selectedLocation = "",
  onUnloadSuccess,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', message: string }

  // Sync when an occupied cell is clicked on the 5x5 grid
  useEffect(() => {
    if (!selectedLocation) return;
    const match = occupiedSlots.find((s) => s.location === selectedLocation);
    if (match) {
      setForm({
        source_location: match.location,
        pallet_id: match.pallet.pallet_id,
      });
    }
  }, [selectedLocation, occupiedSlots]);

  const activeSlot = useMemo(() => {
    if (form.source_location) {
      return occupiedSlots.find((s) => s.location === form.source_location) || null;
    }
    if (form.pallet_id.trim()) {
      const normalized = form.pallet_id.trim().toUpperCase();
      return occupiedSlots.find((s) => s.pallet.pallet_id === normalized) || null;
    }
    return null;
  }, [form, occupiedSlots]);

  const handleLocationChange = (e) => {
    const loc = e.target.value;
    const match = occupiedSlots.find((s) => s.location === loc);
    setForm({
      source_location: loc,
      pallet_id: match ? match.pallet.pallet_id : "",
    });
  };

  const handlePalletIdChange = (e) => {
    const value = e.target.value;
    const normalized = value.trim().toUpperCase();
    const match = occupiedSlots.find((s) => s.pallet.pallet_id === normalized);
    setForm({
      source_location: match ? match.location : "",
      pallet_id: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    const payload = form.source_location
      ? { source_location: form.source_location }
      : { pallet_id: form.pallet_id.trim().toUpperCase() };

    try {
      const result = await warehouseApi.unloadPallet(payload, userDetails.username, userDetails.password);
      setFeedback({
        type: "success",
        message: `Unloaded ${result.unloaded_pallet.pallet_id}: ${result.route}`,
      });
      setForm(INITIAL_FORM);
      if (onUnloadSuccess) {
        await onUnloadSuccess(result);
      }
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.message || "Failed to unload pallet.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const isEmptyWarehouse = occupiedSlots.length === 0;
  const hasValidInput = Boolean(form.source_location || form.pallet_id.trim());

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4"
    >
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Unload Pallet (Storage → A1)</h2>
          <p className="text-xs text-slate-500">
            Returns pallet to A1 and removes it from stock
          </p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 font-medium">
          Outbound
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
            Source Storage Slot
          </label>
          <select
            value={form.source_location}
            onChange={handleLocationChange}
            disabled={isEmptyWarehouse}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:bg-slate-50"
          >
            <option value="">
              {isEmptyWarehouse ? "No occupied slots" : "-- Select Occupied Slot --"}
            </option>
            {occupiedSlots.map((slot) => (
              <option key={slot.location} value={slot.location}>
                {slot.location} — {slot.pallet.pallet_id} ({slot.pallet.sku})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Or Enter Pallet ID
          </label>
          <input
            type="text"
            maxLength={32}
            placeholder="e.g. PLT03"
            value={form.pallet_id}
            onChange={handlePalletIdChange}
            disabled={isEmptyWarehouse}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg uppercase focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:bg-slate-50"
          />
        </div>
      </div>

      {/* Preview of pallet to be unloaded */}
      {activeSlot && (
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex flex-wrap justify-between gap-2">
          <span>
            <strong>Slot:</strong> {activeSlot.location}
          </span>
          <span>
            <strong>SKU:</strong> {activeSlot.pallet.sku}
          </span>
          <span>
            <strong>Units:</strong> {activeSlot.pallet.units}
          </span>
          {activeSlot.pallet.description && (
            <span className="w-full text-slate-500 truncate">
              {activeSlot.pallet.description}
            </span>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || isEmptyWarehouse || !hasValidInput}
        className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold rounded-lg transition disabled:opacity-50"
      >
        {isEmptyWarehouse
          ? "Warehouse Empty (0/24)"
          : submitting
          ? "Unloading to A1..."
          : "Submit Unload Data"}
      </button>
    </form>
  );
}
