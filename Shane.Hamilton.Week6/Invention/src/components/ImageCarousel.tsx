import { useState } from "react";

export interface CarouselImage {
    src: string
    alt: string
    caption?: string
}

interface ImageCarouselProps {
    images: CarouselImage[]
}

export function ImageCarousel({ images }: ImageCarouselProps) {
    const [currentIndex, setCurrentIndex] = useState<number>(0)

    function handlePrev(): void {
        setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
    }

    function handleNext(): void {
        setCurrentIndex((prev) => (prev === images.length-1 ? 0 : prev + 1))
    }

    if (images.length === 0) {
        return null
    }

    const currentImage = images[currentIndex]

    return (

        <div className=" flex w-full max-w-xl flex-col items-center gap-3">
            <div className=" relative w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <img
                    src={currentImage.src}
                    alt={currentImage.alt}
                    className="mx-auto h-80 w-full object-contain"
                />

                <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-lg bg-slate-900/80 px-3 py-1.5 text-sm font-medium text-slate-100 ring-1 ring-slate-700 hover:bg-slate-800"
                >
                    Prev
                </button>
                <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-slate-900/80 px-3 py-1.5 text-sm font-medium text-slate-100 ring-1 ring-slate-700 hover:bg-slate-800"
                >
                    Next
                </button>

                {currentImage.caption && (
                    <p className="text-center text-sm text-slate-400">
                        {currentImage.caption}
                    </p>
                )}
            </div>
        </div>
    )
}