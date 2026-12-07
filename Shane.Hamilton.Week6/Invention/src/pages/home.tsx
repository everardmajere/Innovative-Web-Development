

export function HomePage() {

    return (
        <section className="rounded-2xl space-y-6 border border-slate-800 bg-slate-900 p-6 shadow-sm">
            <header className='flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4'>
                <div>
                    <h1 className="text-2xl font-bold text-slate-100 text-center border-b mb-3.5">
                        Home Page
                    </h1>
                </div>
            </header>

            <div className=" flex flex-col items-center gap-6" >
                <p className="text-slate-300 leading-relaxed col-span-6 ">
                    Long before wireless internet existed, Hollywood actress and inventor Hedy Lamarr—alongside composer George Antheil—developed a frequency-hopping spread spectrum system during World War II to prevent radio-guided torpedoes from being jammed. Patented in 1942, their breakthrough idea of rapidly switching signal frequencies laid a crucial foundation for modern wireless technologies we rely on every day, including Wi-Fi, Bluetooth, and GPS.
                </p>
                
                <img
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTM-zoaVdRWCpD-o7e3ZtrB6xLrHMXeaNCFHOv_-ZM4zZkTVMzN5iHDAETf&s=10"
                    className="self-center"
                />
               
            </div>

        </section >
    )
}