import { FaMonument, FaOm, FaUmbrellaBeach, FaWater } from "react-icons/fa";
import { GiDesert, GiForestCamp, GiIndiaGate, GiIsland, GiMountainRoad, GiPalmTree, GiTempleGate } from "react-icons/gi";

const destinations = [
    { name: "Delhi", detail: "Dilwalon ki Dilli", icon: GiIndiaGate },
    { name: "Agra", detail: "Taj wali mohabbat", icon: FaMonument },
    { name: "Jaipur", detail: "Rangilo Rajasthan", icon: FaMonument },
    { name: "Udaipur", detail: "Shehar-e-jheel", icon: FaWater },
    { name: "Jaisalmer", detail: "Golden desert dreams", icon: GiDesert },
    { name: "Manali", detail: "Pahadon ka pyaar", icon: GiMountainRoad },
    { name: "Leh", detail: "Roads less travelled", icon: GiMountainRoad },
    { name: "Rishikesh", detail: "Flow with the Ganga", icon: GiForestCamp },
    { name: "Varanasi", detail: "Ganga aur ghaat", icon: GiTempleGate },
    { name: "Goa", detail: "Susegad state of mind", icon: FaUmbrellaBeach },
    { name: "Kerala", detail: "God's own escape", icon: GiPalmTree },
    { name: "Andaman", detail: "Blue water calling", icon: GiIsland },
    { name: "Hampi", detail: "Ruins with a story", icon: GiTempleGate },
    { name: "Darjeeling", detail: "Chai, clouds, chill", icon: GiMountainRoad },
    { name: "Meghalaya", detail: "Where clouds come home", icon: GiForestCamp },
    { name: "Tamil Nadu", detail: "Temple trail diaries", icon: FaOm },
];

function Row({ hidden = false }) {
    return (
        <div aria-hidden={hidden} className="flex shrink-0 items-center">
            {destinations.map(({ name, detail, icon: Icon }) => (
                <span key={name} className="group flex items-center">
                    <span className="flex items-center gap-3 px-6 md:px-8">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream/20 bg-cream/10 text-accent transition-transform duration-300 group-hover:rotate-12 group-hover:bg-accent group-hover:text-white">
                            <Icon size={19} />
                        </span>
                        <span className="whitespace-nowrap">
                            <span className="block font-display text-xl font-bold tracking-wide text-cream md:text-2xl">{name}</span>
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-cream/60 md:text-xs">{detail}</span>
                        </span>
                    </span>
                    <span className="h-10 w-px bg-cream/15" />
                </span>
            ))}
        </div>
    );
}

export default function Marquee() {
    return (
        <section className="relative overflow-hidden py-10" aria-label="Indian destinations">
            <div className="pointer-events-none absolute inset-x-0 top-1/2 h-32 -translate-y-1/2 bg-accent/5 blur-3xl" />
            <div className="relative -mx-4 rotate-[-1.5deg] bg-ink py-5 shadow-lift md:py-6">
                <div className="mb-3 flex items-center justify-center gap-3 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-peach md:text-xs">
                    <span className="h-px w-10 bg-accent/60" />
                    <span>Ab India ghoomega GHUMZO ke saath</span>
                    <span className="h-px w-10 bg-accent/60" />
                </div>
                <div className="animate-marquee flex w-max">
                    <Row />
                    <Row hidden />
                </div>
            </div>

        </section>
    );
}
