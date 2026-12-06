export function HomeHeader() {
  return (
    <header className="bg-[#ff5000] px-4 pb-4 pt-6 text-white">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Rok Pet</h1>

        {/* LANGUAGE */}
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#c83c00]">ខ្មែរ | EN</span>
      </div>

      {/* SEARCH */}
      <div className="mt-3 rounded-full bg-white px-4 py-2 text-sm text-neutral-500">Search lost and found pets</div>
    </header>
  );
}
