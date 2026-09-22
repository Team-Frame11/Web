import { Link } from "react-router-dom";
import logoImg from "../../assets/logo_width.png";

const FE_MEMBERS = ["b0kuyaba", "Hhc-coder", "lyr03150"];
const BE_MEMBERS = ["kmk541124-creator", "JOK10com", "gunrp0803-droid", "novennoh"];

const Footer = () => {
    return (
        <footer className="w-full bg-gradient-to-b from-white via-[#FFF6E9] to-[#ffd799] pt-1">
            <div className="w-full px-10 pt-14 pb-8 box-border">
                <div className="flex items-start justify-around gap-10 flex-wrap">
                    <div className="flex flex-col items-center justify-center gap-6 min-w-[200px] mt-7">
                        <img src={logoImg} alt="잇다" className="h-[52px] object-contain" />
                        <p className="m-0 text-[15px] font-normal text-[#1a1a1a] text-center whitespace-nowrap">
                            사람과 동물, 관계를 잇다
                        </p>
                    </div>

                    <div className="flex flex-col gap-[14px] min-w-[140px]">
                        <span className="text-[17px] font-bold text-[#1a1a1a]">FE</span>
                        <ul className="list-none m-0 p-0 flex flex-col gap-[10px]">
                            {FE_MEMBERS.map(id => (
                                <li key={id}>
                                    <a
                                        href={`https://github.com/${id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ color: '#2E7EE0' }}
                                        className="text-[14px] no-underline hover:underline cursor-pointer"
                                    >
                                        @{id}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex flex-col gap-[14px] min-w-[140px]">
                        <span className="text-[17px] font-bold text-[#1a1a1a]">BE</span>
                        <ul className="list-none m-0 p-0 flex flex-col gap-[10px]">
                            {BE_MEMBERS.map(id => (
                                <li key={id}>
                                    <a
                                        href={`https://github.com/${id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        style={{ color: '#2E7EE0' }}
                                        className="text-[14px] no-underline hover:underline cursor-pointer"
                                    >
                                        @{id}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* 불투명도 적용 (opacity-60 적용) */}
                <div className="flex justify-center gap-12 mt-12 opacity-60">
                    <Link to="/terms" className="text-[14px] text-black no-underline hover:underline font-medium">
                        이용약관
                    </Link>
                    <Link to="/privacy" className="text-[14px] text-black no-underline hover:underline font-medium">
                        개인정보처리방침
                    </Link>
                </div>

                <p className="mt-4 mb-0 text-center text-[14px] text-black opacity-60">
                    © 2026 잇다. All rights reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;