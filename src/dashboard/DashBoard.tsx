import { useEffect, useState, useMemo } from "react";
import { AuthProvider, useAuth } from '../auth/AuthContext';
import { warehouseApi } from "../api/warehouseApi";
import LoadPalletForm  from './LoadPalletForm';
import UnloadPalletForm  from './UnloadPalletForm';
import UserManagementModal from "./UserManagementModal";
const COLS = ["A", "B", "C", "D", "E"];
const ROWS = [1, 2, 3, 4, 5];

const INITIAL_FORM = {
  pallet_id: "",
  sku: "",
  description: "",
  units: 10,
  target_location: "",
};

export default function DashBoard() {
  const { user, logout } = useAuth();
  console.log("user role ->", user.role)
  const [slots, setSlots] = useState([]);
  const [occupancy, setOccupancy] = useState({ occupied: 0, total: 24 });
  const [selectedLoc, setSelectedLoc] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  
  const [banner, setBanner] = useState(null); // { type: 'success' | 'error', text: string }
  const emptySlots = useMemo(
      () => slots.filter((s) => !s.is_occupied),
      [slots]
  );
  const occupiedSlots = useMemo(
      () => slots.filter((s) => s.is_occupied),
      [slots]
  );
  const slotMap = useMemo(() => {
    const map = {};
    slots.forEach((s) => {
      map[s.location] = s;
    });
    return map;
  }, [slots]);
  const userDetails = JSON.parse(localStorage.getItem('user'));
  const userRole = userDetails.role;
  const canResetWarehouse = userRole ==='admin';
  const canOperateShuttle = userRole === "admin" || userRole === "technician";
  const selectedSlot = selectedLoc ? slotMap[selectedLoc] : null;

  const fetchFloor = async () => {
    try {
      
      const data = await warehouseApi.getFloorState(userDetails.username, userDetails.password);
      setSlots(data.slots);
      setOccupancy(data.occupancy);
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    }
  };

  useEffect(() => {
    console.log("REached Dashboard component")
    fetchFloor();
  }, []);

  const handleCellClick = (loc) => {
    if (loc === "A1") return;
    setSelectedLoc(loc);
    const slot = slotMap[loc];
    // Pre-fill target_location if clicking an empty slot
    if (slot && !slot.is_occupied) {
      setForm((prev) => ({ ...prev, target_location: loc }));
    }
  };


  const handleReset = async () => {
    setLoading(true);
    setBanner(null);
    try {
      const data = await warehouseApi.resetWarehouse(userDetails.username, userDetails.password);
      setSlots(data.slots);
      setOccupancy(data.occupancy);
      setSelectedLoc(null);
      setForm(INITIAL_FORM);
      setBanner({ type: "success", text: "Warehouse reset to synthetic seed state." });
    } catch (err) {
      setBanner({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <div className="min-h-screen bg-slate-100 text-slate-800 p-6">
     
        <div className="max-w-6xl mx-auto space-y-6">
            <div>      
                <h2>Welcome, {user?.username}!</h2>           
                <button onClick={logout} className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-full">Log Out</button>
            </div>
        </div>
      
    
  
        {/* Header */}
    <div className="max-w-6xl mx-auto space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-xl shadow-sm border border-slate-200">
      <div>
        <h1 className="text-xl font-bold text-slate-900">5×5 Warehouse Shuttle Control</h1>
        <p className="text-sm text-slate-500">
          A1 Transient Transfer Point • Immediate Shuttle Operations
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="px-3 py-1.5 bg-slate-100 rounded-lg text-sm font-medium">
          Stock: <span className="font-bold text-slate-900">{occupancy.occupied}</span> / {occupancy.total}
        </div>
    
      </div>
      {canResetWarehouse && (
          <>
            <button
              type="button"
              onClick={() => setIsUserModalOpen(true)}
              className="px-3 py-1.5 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100"
            >
              Manage Users
            </button>
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="px-3 py-1.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-50"
            >
              Reset Seed Data
            </button>
          </>
        )}
    </header>
      
               
        {/* Status Banner */}  
        {banner && (
          <div
            className={`p-4 rounded-xl border text-sm font-medium flex justify-between items-center ${
              banner.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-rose-50 border-rose-200 text-rose-800"
            }`}
          >
            <span>{banner.text}</span>
            <button onClick={() => setBanner(null)} className="text-xs underline ml-4">
              Dismiss
            </button>
          </div>
        )}
              
        {/* Main Workspace */}
        <div className="flex h-screen items-center justify-center">
          {/* Left: 5x5 Floor Grid */}
          <section className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-800">Warehouse Floor (A1–E5)</h2>
              <div className="flex gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400 inline-block" /> Transfer (A1)
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-green-100 border border-green-400 inline-block" /> Occupied
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-3 h-3 rounded bg-red-50 border border-red-300 inline-block" /> Empty
                </span>
              </div>
            </div>


            <div className="overflow-x-auto">
              <div className="min-w-[480px]">
                 Column Headers 
                <div className="grid grid-cols-6 gap-2 mb-2 text-center text-xs font-bold text-slate-400">
                  <div />
                  {COLS.map((col) => (
                    <div key={col}>{col}</div>
                  ))}
                </div>

                {/* Grid Rows */}
                <div className="space-y-2">
                  {ROWS.map((row) => (
                    <div key={row} className="grid grid-cols-6 gap-2 items-center">
                      <div className="text-center text-xs font-bold text-slate-400">{row}</div>
                      {COLS.map((col) => {
                        const loc = `${col}${row}`;
                        const isTransfer = loc === "A1";
                        const slot = slotMap[loc];
                        const isOccupied = slot?.is_occupied;
                        const isSelected = selectedLoc === loc;

                        if (isTransfer) {
                          return (
                            <div
                              key={loc}
                              className="h-20 rounded-lg bg-amber-50 border-2 border-dashed border-amber-400 flex flex-col items-center justify-center p-2 text-center select-none"
                            >
                              <span className="text-xs font-bold text-amber-800">A1</span>
                              <span className="text-[11px] font-medium text-amber-700">TRANSFER</span>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={loc}
                            type="button"
                            onClick={() => handleCellClick(loc)}
                            className={`h-20 rounded-lg border p-2 flex flex-col justify-between text-left transition ${
                              isSelected ? "ring-2 ring-indigo-500 border-indigo-500" : ""
                            } ${
                              isOccupied
                                ? "bg-green-50 border-green-300 hover:bg-green-100"
                                : "bg-red-50 border-red-200 hover:bg-red-100"
                            }`}
                          >
                            <div className="flex justify-between items-center w-full">
                              <span className="text-xs font-bold text-slate-500">{loc}</span>
                              {isOccupied && (
                                <span className="text-[10px] px-1.5 py-0.5 bg-green-600 text-white rounded font-semibold">
                                  {slot.pallet.units}u
                                </span>
                              )}
                            </div>

                            {isOccupied ? (
                              <div className="w-full overflow-hidden">
                                <div className="text-xs font-bold text-green-950 truncate">
                                  {slot.pallet.pallet_id}
                                </div>
                                <div className="text-[11px] text-green-700 truncate">
                                  {slot.pallet.sku}
                                </div>
                              </div>
                            ) : (
                              <span className="text-xs text-red-400">Empty</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div> 
              </div>
            </div>
          </section>
        </div>
        </div>
        <div className="flex items-center gap-4">
        {canOperateShuttle && (
          <>
        <LoadPalletForm
            emptySlots={emptySlots}
            userDetails = {userDetails}
            isFull={occupancy.occupied >= occupancy.total}
            onLoadSuccess={async (res) => {
              setSelectedLoc(res.slot.location);
              await fetchFloor();
            }}
          />

          <UnloadPalletForm
            occupiedSlots={occupiedSlots}
            userDetails = {userDetails}
            selectedLocation={selectedLoc}
            onUnloadSuccess={async () => {
              setSelectedLoc(null);
              await fetchFloor();
            }}
          />
          </>
          )}
          <UserManagementModal
            isOpen={isUserModalOpen}
            onClose={() => setIsUserModalOpen(false)}
            currentUser={user}
          />
        </div>
      </div>
    );
}
