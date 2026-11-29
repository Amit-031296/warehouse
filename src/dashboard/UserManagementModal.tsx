import { useEffect, useState, useCallback } from "react";
import { usersApi } from "../api/warehouseApi";

const EMPTY_FORM = {
  username: "",
  password: "",
  role: "auditor",
};

export default function UserManagementModal({ isOpen, onClose, currentUser }) {
  const [users, setUsers] = useState([]);
  const [editingUser, setEditingUser] = useState(null); // null = Create mode, object = Edit mode
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }
  const userDetails = JSON.parse(localStorage.getItem('user'));
  
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await usersApi.list(userDetails.username, userDetails.password);
      setUsers(data);
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setEditingUser(null);
      setForm(EMPTY_FORM);
      setFeedback(null);
      fetchUsers();
    }
  }, [isOpen, fetchUsers]);

  if (!isOpen) return null;

  const startEdit = (user) => {
    setEditingUser(user);
    setForm({
      username: user.username,
      password: "", // Blank means keep existing password
      role: user.role,
    });
    setFeedback(null);
  };

  const cancelEdit = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setFeedback(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      if (editingUser) {
        const payload = {
          username: form.username.trim(),
          role: form.role,
          ...(form.password ? { password: form.password } : {}),
        };
        await usersApi.update(editingUser.id, payload, userDetails.username, userDetails.password);
        setFeedback({ type: "success", text: `Updated user '${payload.username}'.` });
      } else {
        const payload = {
          username: form.username.trim(),
          password: form.password,
          role: form.role,
        };
        await usersApi.create(payload, userDetails.username, userDetails.password);
        setFeedback({ type: "success", text: `Created user '${payload.username}'.` });
      }

      setEditingUser(null);
      setForm(EMPTY_FORM);
      await fetchUsers();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete user '${user.username}'?`)) return;
    setLoading(true);
    setFeedback(null);

    try {
      await usersApi.remove(user.id, userDetails.username, userDetails.password);
      if (editingUser?.id === user.id) {
        cancelEdit();
      }
      setFeedback({ type: "success", text: `Deleted user '${user.username}'.` });
      await fetchUsers();
    } catch (err) {
      setFeedback({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const roleBadgeClass = (role) => {
    if (role === "admin") return "bg-purple-100 text-purple-800";
    if (role === "technician") return "bg-blue-100 text-blue-800";
    return "bg-slate-200 text-slate-700";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="bg-white w-full max-w-3xl rounded-xl shadow-xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Manage Users & Roles</h2>
            <p className="text-xs text-slate-500">
              Admin Panel • Add, update, or remove Admin, Technician, and Viewer accounts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200/60"
          >
            ✕ Close
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {feedback && (
            <div
              className={`p-3 rounded-lg text-xs font-medium border ${
                feedback.type === "success"
                  ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                  : "bg-red-50 border-red-200 text-red-800"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Add / Update User Form */}
          <form
            onSubmit={handleSubmit}
            className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800">
                {editingUser ? `Edit User: ${editingUser.username}` : "Add New User"}
              </h3>
              {editingUser && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-xs text-slate-600 hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. tech_02"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  {editingUser ? "New Password (Optional)" : "Password *"}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  minLength={4}
                  placeholder={editingUser ? "Leave blank to keep" : "Min 4 characters"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Role *</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="auditor">Auditor (Read-Only)</option>
                  <option value="technician">Technician (Load / Unload)</option>
                  <option value="admin">Admin (Full Access)</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg disabled:opacity-50"
              >
                {loading
                  ? "Saving..."
                  : editingUser
                  ? "Update User"
                  : "Create User"}
              </button>
            </div>
          </form>

          {/* Users Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Username</th>
                  <th className="px-4 py-2.5">Role</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-xs text-slate-500">
                      {loading ? "Loading users..." : "No users found."}
                    </td>
                  </tr>
                ) : (
                  users.map((u) => {
                    const isSelf = currentUser?.id === u.id;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="px-4 py-2.5 font-medium text-slate-900">
                          {u.username}{" "}
                          {isSelf && (
                            <span className="text-[11px] text-slate-400 font-normal">(You)</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`px-2 py-0.5 text-xs font-semibold rounded-full uppercase ${roleBadgeClass(
                              u.role
                            )}`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => startEdit(u)}
                            className="px-2.5 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded">
                            Edit</button>
                          <button
                            type="button"
                            disabled={isSelf || loading}
                            onClick={() => handleDelete(u)}
                            className="px-2.5 py-1 text-xs font-medium text-red-700 bg-red-50 hover:bg-red-100 rounded disabled:opacity-40"
                            >
                            Delete</button>
                        </td>
                    </tr>
                    )}))}
                </tbody>
            </table>
        </div>
        </div>
        </div>
        </div>
    )}
                
