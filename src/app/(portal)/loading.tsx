export default function PortalLoading() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center p-6">
      <div className="bg-white border border-[#EBE6DF] rounded-2xl px-6 py-4 shadow-xs flex items-center gap-3 text-xs font-semibold text-[#6E5545]">
        <span className="w-4 h-4 rounded-full border-2 border-[#6E5545] border-t-transparent animate-spin" />
        <span>Memuat portal BreakFree POS...</span>
      </div>
    </div>
  );
}
