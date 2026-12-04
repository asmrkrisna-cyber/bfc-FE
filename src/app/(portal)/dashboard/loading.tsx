export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#FDFBF7] p-6 pl-20 space-y-6 animate-pulse">
      <div className="h-14 bg-white border border-[#EBE6DF] rounded-2xl w-full" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-40 bg-white border border-[#EBE6DF] rounded-2xl" />
        <div className="h-40 bg-white border border-[#EBE6DF] rounded-2xl" />
        <div className="h-40 bg-white border border-[#EBE6DF] rounded-2xl" />
      </div>
    </div>
  );
}
