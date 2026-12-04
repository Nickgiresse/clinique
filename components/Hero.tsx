

interface HeroProps {
    title: string;
    description: string;
    image: string;
    ctaText: string;
    ctaLink: string;
    aboutText: string;
    aboutLink: string;
}
const heroData: HeroProps = {
    title: "Bienvenue dans notre hôpital",
    description: "Votre santé est notre priorité. Découvrez nos spécialités et les soins adaptés à vos besoins.",
    image: "/hero.jpg",
    ctaText: "Get Start",
    ctaLink: "/signup",
    aboutText: "À propos",
    aboutLink: "#apropos",
};

export default function Hero() {
    return (    
        <section id="accueil" className="relative flex h-screen w-full items-center justify-center overflow-hidden bg-gray-900">
            <img
                src={heroData.image}
                alt="Hero Image"
                className="absolute inset-0 h-full w-full object-cover opacity-70"
            />

            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-center text-white ">
                <h1 className="mb-4 text-4xl font-bold sm:text-5xl md:text-6xl">
                    {heroData.title}
                </h1>
                <p className="mb-8 text-lg text-gray-300">
                    {heroData.description}
                </p>
                <div className="flex gap-4">
                    <a
                    href={heroData.ctaLink}
                    className="rounded-md bg-black px-6 py-3 text-lg font-medium text-white hover:bg-gray-800"
                    >
                        {heroData.ctaText}
                    </a>
                    <a
                        href={heroData.aboutLink}
                        className="rounded-md bg-gray-200 px-6 py-3 text-lg font-medium text-black hover:bg-gray-300"
                    >
                        {heroData.aboutText}
                    </a>
                </div>
            </div>

        </section>
    
    )}