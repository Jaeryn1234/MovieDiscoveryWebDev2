interface HeaderProps {
    heading: string;
    subheading: string,
    children?: React.ReactNode;
}

const Hero = ({heading, subheading, children}: HeaderProps) => {
    return (
        <section className="relative h-[70vh] w-full mb-6 border-b-4 border-[#673FC7]">

            <img
                src="/hero.jpg"
                className="absolute inset-0 h-full w-full object-cover object-center"
                alt="Movie background"
            />

            {/* Dark overlay */}
            <div className="absolute inset-0 bg-black/50"></div>

            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-4 text-center">
                <h1 className="text-xl font-bold text-white drop-shadow-lg sm:text-2xl md:text-3xl lg:text-4xl">
                    {heading}
                </h1>
                <p className="text-sm text-slate-300 drop-shadow-lg sm:text-base md:text-lg lg:text-xl">
                    {subheading}
                </p>
                {children}
            </div>
        </section>
    );
};

export default Hero;