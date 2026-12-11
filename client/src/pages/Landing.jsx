import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";

function Landing() {
  return (
    <div className="min-h-screen bg-[#F7F3ED]">

      {/* Website header */}
      <Navbar />

      {/* Main hero section */}
      <main className="
        relative
        min-h-[calc(100vh-90px)]
        overflow-hidden
        flex flex-col items-center
        pt-[95px]
      ">

        {/* Upper-left coding decoration */}
        <div className="
          absolute top-[48px] left-[14.5%]
          w-[120px] h-[120px]
          rounded-[22px]
          bg-[#F7F3ED]
          shadow-[0_8px_22px_rgba(36,37,34,0.12)]
          rotate-[12deg]
          flex items-center justify-center
          text-[#244B3D]
          text-[37px] font-bold
        ">
          &lt;/&gt;
        </div>

        {/* Upper-right geometric decoration */}
        <div className="
          absolute top-[78px] right-[9%]
          w-[112px] h-[112px]
          rounded-[22px]
          bg-[#F7F3ED]
          shadow-[0_8px_22px_rgba(36,37,34,0.12)]
          rotate-[-10deg]
          flex items-center justify-center
        ">
          <div className="
            w-[54px] h-[54px]
            border-[10px] border-[#244B3D]
            rotate-[45deg]
          " />
        </div>

        {/* Bottom-left command decoration */}
        <div className="
          absolute bottom-[110px] left-[13%]
          w-[120px] h-[120px]
          rounded-[22px]
          bg-[#F7F3ED]
          shadow-[0_8px_22px_rgba(36,37,34,0.12)]
          rotate-[-8deg]
          flex items-center justify-center
          text-[#244B3D]
          text-[65px] font-semibold
        ">
          ⌘
        </div>

        {/* Bottom-right asterisk decoration */}
        <div className="
          absolute bottom-[75px] right-[14%]
          w-[112px] h-[112px]
          rounded-[22px]
          bg-[#F7F3ED]
          shadow-[0_8px_22px_rgba(36,37,34,0.12)]
          rotate-[8deg]
          flex items-center justify-center
          text-[#244B3D]
          text-[65px] font-bold
        ">
          *
        </div>

        {/* Central hero content */}
        <section className="
          relative z-[1]
          flex flex-col items-center
          text-center
        ">

          {/* Student label and horizontal lines */}
          <div className="
            flex items-center
            gap-[28px]
            mb-[26px]
          ">

            <span className="
              w-[68px] h-[2px]
              bg-[#A3B2A9]
            " />

            <span className="
              text-[16px] font-semibold
              tracking-[1px]
              text-[#242522]
            ">
              STUDENT
            </span>

            <span className="
              w-[68px] h-[2px]
              bg-[#A3B2A9]
            " />

          </div>

          {/* Main heading */}
          <h1 className="
            bg-[#F7F3ED]
            rounded-[25px]
            px-[22px] py-[5px]
            shadow-[0_5px_14px_rgba(36,37,34,0.16)]
            text-[50px] font-bold
            tracking-[-1.5px]
            leading-tight
            text-[#242522]
          ">
            Project{" "}
            <span className="text-[#244B3D]">
              Catalog
            </span>
          </h1>

          {/* Hero description */}
          <p className="
            mt-[14px]
            text-[14px] font-normal
            text-[#242522]
          ">
            Discover, request and explore student projects across courses and technologies
          </p>

          {/* Get Started button */}
          <Link
            to="/projects"
            className="
              mt-[52px]
              rounded-[11px]
              bg-[#244B3D]
              px-[26px] py-[12px]
              text-[13px] font-semibold
              text-white
              no-underline
              shadow-md
              transition-all duration-200
              hover:bg-[#193B30]
              hover:-translate-y-[2px]
            "
          >
            Get Started
          </Link>

        </section>

      </main>

    </div>
  );
}

export default Landing;