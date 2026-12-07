

export function InventorPage() {

    return (
        <section className="rounded-2xl space-y-6 border border-slate-800 bg-slate-900 p-6 shadow-sm">
            <header className='flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4'>
                <div>
                    <h1 className="text-2xl font-bold text-slate-100 text-center border-b mb-3.5">
                        The Inventor
                    </h1>
                </div>
            </header>

            <div className=" flex flex-col items-center gap-6" >
                <p className="text-slate-300 leading-relaxed">
                    Born Hedwig Eva Maria Kiesler in Vienna, Austria in 1914, Hedy Lamarr rose to fame in Golden Age Hollywood as a celebrated film star after escaping Europe prior to World War II. Behind the scenes, however, she was a relentless self-taught inventor who kept an engineering workbench in her home and movie-set trailer, sketching ideas ranging from aerodynamic aircraft wing improvements to fizzing beverage tablets. Driven by a desire to help the Allied war effort, she channeled that curiosity into her 1942 frequency-hopping radio patent with George Antheil—an achievement that went largely unrecognized for decades before earning her a posthumous induction into the National Inventors Hall of Fame in 2014.
                </p>

                <img
                    src="https://leadertechinc.com/wp-content/uploads/2024/08/Hedy-Lamarr-Wireless-Communication.jpeg"
                    className="self-center max-h-125"
                />
              
            </div>

        </section >
    )
}