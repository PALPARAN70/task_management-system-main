"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authAPI } from "../../utils/api";

export default function RegistrationPage() {
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    password_confirm: "",
    email: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  setFormData({
    ...formData,
    [e.target.name]: e.target.value,
  });
};

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!formData.username || !formData.password || !formData.password_confirm) {
      setError("Please fill in all required fields");
      return;
    }

    if (formData.password !== formData.password_confirm) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await authAPI.register(formData);
      router.push("/taskmanagement_page");
    } catch (error) {
      setError("Registration failed. Username might already exist.");
      console.error("Registration error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-white">
      <div className="flex flex-col items-center justify-center border-2 rounded-lg border-black p-8">
        <p className="text-2xl font-bold text-black">Register</p>
        
        {error && (
          <div className="mt-4 p-2 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}
        
        <form onSubmit={handleRegister} className="flex flex-col mt-12 gap-4 text-black">
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Username:</p>
            <div className="border-2 border-black rounded-full text-black py-2 px-4 w-80">
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter here:"
                className="w-full border-none outline-none bg-transparent"
                required
                disabled={loading}
              />
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Email (Optional):</p>
            <div className="border-2 border-black rounded-full text-black py-2 px-4 w-80">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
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
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter here:"
                className="w-full border-none outline-none bg-transparent"
                required
                disabled={loading}
              />
            </div>
          </div>
          
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Confirm Password:</p>
            <div className="border-2 border-black rounded-full text-black py-2 px-4 w-80">
              <input
                type="password"
                name="password_confirm"
                value={formData.password_confirm}
                onChange={handleChange}
                placeholder="Enter here:"
                className="w-full border-none outline-none bg-transparent"
                required
                disabled={loading}
              />
            </div>
          </div>
          
          <div className="flex flex-row gap-4 justify-center">
            <button
              type="submit"
              disabled={loading}
              className={`rounded-full self-center w-40 py-2 border-2 border-black text-center font-semibold bg-white ${
                loading 
                  ? 'opacity-50 cursor-not-allowed' 
                  : 'hover:bg-black hover:text-white hover:cursor-pointer text-black'
              }`}
            >
              {loading ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}