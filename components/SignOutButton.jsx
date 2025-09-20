import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { LogOut } from "lucide-react";

export default function SignOutButton({ onSignedOut }) {
  const handleSignOut = async () => {
    try {
      await signOut(auth);
      if (onSignedOut) onSignedOut();
    } catch (err) {
      console.error("Sign out failed", err);
    }
  };

  return (
    <button
      onClick={handleSignOut}
      className="bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-900 text-white px-2 py-1 md:px-3 md:py-1.5 rounded-full flex items-center gap-1 md:gap-2 text-sm font-semibold shadow-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 border border-white/30"
    >
      <LogOut className="w-3 h-3 md:w-4 md:h-4" />
      <span className="hidden md:inline text-xs">Sign Out</span>
    </button>
  );
}
