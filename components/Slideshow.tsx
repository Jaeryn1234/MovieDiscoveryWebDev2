/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This component is a full-size slideshow used by Hero and ComingSoon.
 * It accepts items and a renderSlide function, and moves to the next slide every few seconds.
 * It supports arrows, dots, swiping and pausing.
 */

"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

// Anything the slideshow shows needs an id, a title and a picture (Movie and UpcomingMovie both have these)
type SlideItem = {
    id: number;
    title: string;
    image_url: string | null;
};

type SlideshowProps<T extends SlideItem> = {
    items: T[];
    label: string; // read out by screen readers, e.g. "Top rated movies"
    heading: string;
    subheading: string;
    renderSlide: (item: T) => React.ReactNode; // the text and poster on each slide
    fallback?: React.ReactNode; // shown instead when there are no items (still loading, error, empty)
    paused?: boolean; // lets the page pause it too, e.g. while a pop-up is open
    children?: React.ReactNode; // extra content under the heading
};

const SLIDE_TIME = 5000; // how long each movie stays on screen (milliseconds)
const SLIDE_SPEED = 700; // how long the slide animation takes (same as duration-700 on the track)

// Full-size slideshow under the navbar. It slides to the next movie every few seconds.
// <T extends SlideItem> means it works for any kind of movie, and renderSlide still gets the right type.
const Slideshow = <T extends SlideItem>({
    items,
    label,
    heading,
    subheading,
    renderSlide,
    fallback,
    paused: pausedByPage = false,
    children,
}: SlideshowProps<T>) => {
    const [index, setIndex] = useState(0); // which slide is on screen
    const [animate, setAnimate] = useState(true); // false = jump to a slide without sliding
    const [hovering, setHovering] = useState(false);
    const [keyboardFocus, setKeyboardFocus] = useState(false);
    const [pausedByUser, setPausedByUser] = useState(false);
    const trackRef = useRef<HTMLDivElement>(null);
    const touchStartX = useRef<number | null>(null);

    const count = items.length;

    // A copy of the first movie goes after the last one, so going from the last movie
    // back to the first one still slides forward instead of rushing back past every movie
    const slides = count > 1 ? [...items, items[0]] : items;
    const currentDot = count > 0 ? index % count : 0;

    // Stop sliding while the mouse is over it, while it is used with the keyboard,
    // when the user pressed pause, or when the page asks (e.g. a pop-up is open)
    const paused = hovering || keyboardFocus || pausedByUser || pausedByPage;

    const next = () => {
        setAnimate(true);
        setIndex((i) => Math.min(i + 1, count));
    };

    const previous = () => {
        if (index === 0) {
            // Jump (without sliding) to the copy of the first movie at the end, then slide back one
            flushSync(() => {
                setAnimate(false);
                setIndex(count);
            });
            trackRef.current?.getBoundingClientRect(); // makes the browser finish the jump before the slide starts
        }
        setAnimate(true);
        setIndex((i) => i - 1);
    };

    const goTo = (slide: number) => {
        setAnimate(true);
        setIndex(slide);
    };

    // Move to the next movie every SLIDE_TIME. Because "index" is listed, clicking an arrow
    // or a dot starts the timer again, so the movie you picked gets its full time on screen.
    useEffect(() => {
        if (paused || count < 2) return;
        // People who turned on "reduce motion" in their computer settings don't get automatic sliding
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        const timer = setTimeout(() => {
            setAnimate(true);
            setIndex((i) => Math.min(i + 1, count));
        }, SLIDE_TIME);

        return () => clearTimeout(timer);
    }, [index, paused, count]);

    // After sliding onto the copy of the first movie, quietly jump back to the real first movie
    useEffect(() => {
        if (count < 2 || index !== count) return;

        const timer = setTimeout(() => {
            setAnimate(false);
            setIndex(0);
        }, SLIDE_SPEED);

        return () => clearTimeout(timer);
    }, [index, count]);

    // Swipe left or right on phones
    const handleTouchEnd = (event: React.TouchEvent) => {
        if (touchStartX.current === null) return;

        const distance = event.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;

        if (distance < -50) next();
        if (distance > 50) previous();
    };

    const sectionClass = "relative mb-6 flex h-[calc(100svh-5rem)] min-h-[34rem] w-full flex-col overflow-hidden border-b-4 border-[#673FC7] bg-[#0A101E]";

    // Both rows of slides (pictures and text) move by the same amount, at the same speed
    const slideMove = {
        className: animate ? "transition-transform duration-700 ease-in-out motion-reduce:transition-none" : "",
        style: { transform: `translateX(-${index * 100}%)` },
    };

    // The page heading stays in place at the top while the movies slide.
    // It takes up real space, so the slide text always starts below it and can't cover it.
    const headingBlock = (
        <div className="relative z-10 shrink-0">
            <div className="mx-auto max-w-7xl px-6 pt-8 sm:px-16 short:pt-5">
                <h1 className="text-xl font-bold text-white drop-shadow-lg sm:text-2xl md:text-3xl">
                    {heading}
                </h1>
                <p className="mt-1 text-sm text-slate-300 drop-shadow-lg sm:text-base md:text-lg">
                    {subheading}
                </p>
                {children}
            </div>
        </div>
    );

    if (count === 0) {
        return (
            <section className={sectionClass}>
                {fallback}
                {headingBlock}
            </section>
        );
    }

    return (
        <section
            className={sectionClass}
            aria-roledescription="carousel"
            aria-label={label}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onFocus={(event) => {
                if (event.target.matches(":focus-visible")) setKeyboardFocus(true);
            }}
            onBlur={(event) => {
                // Only stop pausing when focus leaves the slideshow completely
                if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false);
            }}
            onTouchStart={(event) => {
                touchStartX.current = event.touches[0].clientX;
            }}
            onTouchEnd={handleTouchEnd}
        >
            {/* Background pictures, one per slide, side by side in one long row. They fill the whole area
                (also behind the heading). Moving the row left shows the next movie. */}
            <div aria-hidden="true" className={"absolute inset-0 flex " + slideMove.className} style={slideMove.style}>
                {slides.map((item, slide) => (
                    <div
                        key={slide}
                        className="relative h-full w-full shrink-0 overflow-hidden" // overflow-hidden stops the zoomed picture from spilling onto the next slide
                    >
                        {/* Blurred, zoomed-in copy of the poster (a purple glow if there is no picture) */}
                        {item.image_url ? (
                            <Image
                                src={item.image_url}
                                alt=""
                                fill
                                unoptimized // posters can be any web address, so they are loaded as-is (see MoviePoster)
                                className="scale-110 object-cover blur-sm"
                            />
                        ) : (
                            <div className="absolute inset-0 bg-linear-to-bl from-[#673FC7]/40 to-[#0A101E]" />
                        )}
                        {/* Dark on the left so the text is easy to read, and fades into the page at the bottom */}
                        <div className="absolute inset-0 bg-linear-to-r from-[#0A101E] via-[#0A101E]/75 to-[#0A101E]/25" />
                        <div className="absolute inset-0 bg-linear-to-t from-[#0A101E] via-transparent to-[#0A101E]/60" />
                    </div>
                ))}
            </div>

            {headingBlock}

            {/* Text and poster of each slide, in the space left under the heading. This row moves together with the pictures. */}
            <div className="relative min-h-0 flex-1 overflow-hidden">
                <div
                    ref={trackRef}
                    className={"flex h-full " + slideMove.className}
                    style={slideMove.style}
                    aria-live={paused ? "polite" : "off"}
                >
                    {slides.map((item, slide) => (
                        <div
                            key={slide}
                            role="group"
                            aria-roledescription="slide"
                            aria-label={(slide % count) + 1 + " of " + count + ": " + item.title}
                            inert={slide !== index} // slides that are off screen can't be clicked or tabbed into
                            className="h-full w-full shrink-0"
                        >
                            {/* items-center-safe: centred, but if the text is too tall it starts at the top instead of going up off the slide */}
                            <div className="mx-auto flex h-full max-w-7xl items-center-safe gap-10 px-6 pb-20 pt-4 sm:px-16">
                                {renderSlide(item)}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {count > 1 && (
                <>
                    {/* Arrows on bigger screens. On phones you swipe instead. */}
                    <button
                        type="button"
                        onClick={previous}
                        aria-label="Previous movie"
                        className="absolute left-4 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer rounded-full bg-black/40 p-2 text-white transition hover:bg-[#673FC7] sm:block"
                    >
                        <ChevronLeft size={28} />
                    </button>

                    <button
                        type="button"
                        onClick={next}
                        aria-label="Next movie"
                        className="absolute right-4 top-1/2 z-10 hidden -translate-y-1/2 cursor-pointer rounded-full bg-black/40 p-2 text-white transition hover:bg-[#673FC7] sm:block"
                    >
                        <ChevronRight size={28} />
                    </button>

                    {/* Pause button and one dot per movie */}
                    <div className="absolute inset-x-0 bottom-6 z-10 flex items-center justify-center gap-3">
                        <button
                            type="button"
                            onClick={() => setPausedByUser((value) => !value)}
                            aria-label={pausedByUser ? "Play slideshow" : "Pause slideshow"}
                            className="cursor-pointer rounded-full bg-black/40 p-1.5 text-white transition hover:bg-[#673FC7]"
                        >
                            {pausedByUser ? <Play size={16} /> : <Pause size={16} />}
                        </button>

                        {items.map((item, dot) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => goTo(dot)}
                                aria-label={"Show " + item.title}
                                aria-current={dot === currentDot}
                                className={
                                    "h-2.5 cursor-pointer rounded-full transition-all " +
                                    (dot === currentDot ? "w-8 bg-[#673FC7]" : "w-2.5 bg-white/50 hover:bg-white")
                                }
                            />
                        ))}
                    </div>
                </>
            )}
        </section>
    );
};

export default Slideshow;
