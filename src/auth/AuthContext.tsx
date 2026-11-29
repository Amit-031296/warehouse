import { createContext, useContext, useState, ReactNode } from 'react';
import {BASE_URL} from '../resources/APIEndpoints'
interface User {
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password:string ) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  // Initialize state from localStorage so login persists on refresh
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });


  const login = async (username:string, password:string) => {
    // Replace this with your actual backend API call
    const api_url = `${BASE_URL}/api/login`
    // console.log(api_url)
    const response = await fetch(api_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });
    if (!response.ok) throw new Error('Invalid credentials');
    
    const userData = await response.json();
    console.log("userdata ->",userData)
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    
    };


  const logout = () => {
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook for easy access
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
