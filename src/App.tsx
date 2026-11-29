import { useEffect, FormEvent, useState, useMemo } from "react";
import { AuthProvider, useAuth } from './auth/AuthContext';
import DashBoard  from './dashboard/DashBoard';


function LoginForm() {
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name || !password) return;
    login(name, password).then(() => {
      console.log("Success");
    })
    .catch((error) => {
      console.error("Caught via .catch():", error.message);
      setError(error.message);
    });
  };

  return (
    <div className="flex h-screen items-center justify-center">
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
      {error && (
        <div role="alert" style={{ color: '#721c24', backgroundColor: '#f8d7da', padding: '10px', marginBottom: '12px', borderRadius: '4px' }}>
          {error}
        </div>
      )}
      
      <h2 className="text-base font-semibold text-slate-900">Login</h2>
      
      
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            User Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="name"
            name="username"
            placeholder="Username"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Password <span className="text-rose-500">*</span>
          </label>
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            required
          />
        </div>

      <button type="submit" className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg transition disabled:opacity-50">Log In</button>
    </form>
      </div>
  );
}

function MainContent() {
  const { user } = useAuth();
  return user ? <DashBoard /> : <LoginForm />;
}

export default function App() {
  return (
    <AuthProvider>
      <MainContent />
    </AuthProvider>
  );
}
