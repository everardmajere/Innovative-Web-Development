

export function HistoryPage() {

    return (
        <section className="rounded-2xl space-y-6 border border-slate-800 bg-slate-900 p-6 shadow-sm">
            <header className='flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4'>
                <div>
                    <h1 className="text-2xl font-bold text-slate-100 text-center border-b mb-3.5">
                        The History of Wifi
                    </h1>
                </div>
            </header>

            <div className=" flex flex-col items-center gap-6" >
                <p className="text-slate-300 leading-relaxed">
                    Modern Wi-Fi began taking shape in 1985 when the U.S. FCC opened unlicensed radio frequency bands—including 2.4 GHz—for spread-spectrum communication. Building on decades of wireless research from pioneers like Hedy Lamarr, early WaveLAN systems, and multipath signal-processing breakthroughs at Australia's CSIRO, the IEEE released the first 802.11 standard in 1997 at speeds of up to 2 Mbps. In 1999, an industry consortium now known as the Wi-Fi Alliance introduced the "Wi-Fi" brand alongside 802.11b, sparking widespread adoption in laptops and home routers. From there, successive generations—from 802.11g and 802.11n through Wi-Fi 5, Wi-Fi 6/6E, and Wi-Fi 7—transformed wireless networking from a slow convenience into multi-gigabit infrastructure powering billions of devices worldwide.
                </p>

                <img
                    src="https://eyenetworks.no/wp-content/uploads/wifi-history.png"
                    className="self-center max-h-125"
               / >
                
            </div>

        </section >
    )
}