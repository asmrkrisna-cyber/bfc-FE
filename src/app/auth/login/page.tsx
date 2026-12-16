// src/app/auth/login/page.tsx
import LoginForm from './LoginForm';
import Image from 'next/image';

// Server Component (RSC): dirender di server, hanya LoginForm interaktif yang dikirim ke browser sebagai Client Component
export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F0E0E] px-4">
      <div className="max-w-md w-full bg-[#1A1818] border border-[#2A2626] rounded-2xl shadow-2xl p-8">
        
        {/* === LOGO === */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center bg-[#1A1818] p-3 border border-[#2A2626] rounded-xl mb-3">
            <Image 
              src="/logo.png"
              alt="Logo BreakFree POS" 
              width={48}
              height={48}
              priority
              className="h-12 w-auto"
            />
          </div>
          
          <h1 className="text-2xl font-bold text-white tracking-wide">BreakFree POS</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Portal Kasir, Manajemen Shift &amp; Live Tracking Dapur BreakFree Coffee Hub
          </p>
        </div>

        <LoginForm />
      </div>
    </div>
  );
}