import Link from "next/link";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import MatrixRain from "@/components/MatrixRain";

export default function Banner() {
  return (
    <div className="relative isolate bg-black text-center text-white">
      <MatrixRain />
      <div className="shell bg-gradient-to-r from-black via-black/60 to-transparent py-16 text-left md:py-20">
        <h1 className="mb-6 mt-0 text-[clamp(3.25rem,12vw,8rem)] font-semibold leading-[0.92] text-white">
          science,
          <br />
          code,
          <br />
          and open source<span className="text-red-500">.</span>
        </h1>
        <p className="mb-7 text-neutral-200 md:text-xl">
          A community for researchers and engineers.
        </p>
        <Link href="/events" className="action">
          explore events <FontAwesomeIcon icon={faArrowRight} />
        </Link>
      </div>
    </div>
  );
}
