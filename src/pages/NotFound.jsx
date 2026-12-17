import { Link } from "react-router-dom";
import arrowIcon from "../assets/ui/arrow.svg";

const NotFound = ({ header }) => {
    return (
        <div className="flex min-h-dvh w-full flex-col bg-white">
            {header}

            <main className="flex flex-1 flex-col items-center justify-center px-6 py-10">
                <img
                    src="/UI/ui/404Dog.svg"
                    alt="페이지를 찾을 수 없습니다"
                    className="h-44 w-auto object-contain sm:h-56"
                />

                <h1 className="mt-6 flex items-center gap-3 text-3xl font-light tracking-wide text-black sm:text-5xl">
                    <span>NOT FOUND</span>
                    <span className="bg-[#FF8D1B] px-3 py-0.5 text-white">
                        404
                    </span>
                </h1>

                <Link
                    to="/home"
                    className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-[24pxㅂ] bg-[#FF8D1B] px-8 text-base font-medium text-white no-underline shadow-xs transition-colors hover:bg-[#FF9F13] active:bg-[#EA7D12]"
                >
                    <span>홈으로 가기</span>
                    <img src={arrowIcon} alt="" className="h-4 w-4 rotate-180" />
                </Link>
            </main>
        </div>
    );
};

export default NotFound;
