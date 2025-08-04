"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authAPI } from "../../utils/api";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await authAPI.login(username, password);
      router.push("/taskmanagement_page");
    } catch (error) {
      setError("Invalid credentials. Please try again.");
      console.error("Login error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = () => {
    router.push("/registration_page");
  };

  return (
    <div className="flex items-center justify-center h-screen bg-white">
      <div className="flex flex-col items-center justify-center border-2 rounded-lg border-black p-8">
        <p className="text-2xl font-bold text-black">LOGIN</p>
        
        {error && (
          <div className="mt-4 p-2 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}
        
        <div className="flex flex-col mt-12 gap-4 text-black">
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Username:</p>
            <div className="border-2 border-black rounded-full text-black py-2 px-4 w-80">
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter here:"
                className="w-full border-none outline-none bg-transparent"
                disabled={loading}
              />
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Password:</p>
            <div className="border-2 border-black rounded-full text-black py-2 px-4 w-80">
              <input
                type="password"
                placeholder="Enter here:"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border-none outline-none bg-transparent"
                disabled={loading}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
          </div>
          
          <div className="flex flex-row gap-4">
            <div
              onClick={!loading ? handleSignup : undefined}
              className={`rounded-full self-center w-36 py-2 border-2 border-black text-center font-semibold bg-white ${
                loading 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:bg-black hover:text-white hover:cursor-pointer text-black'
              }`}
            >
              SignUp
            </div>
            <div
              onClick={!loading ? handleLogin : undefined}
              className={`rounded-full self-center w-40 py-2 border-2 border-black text-center font-semibold bg-white ${
                loading 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:bg-black hover:text-white hover:cursor-pointer text-black'
              }`}
            >
              {loading ? 'Logging in...' : 'LOGIN'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}