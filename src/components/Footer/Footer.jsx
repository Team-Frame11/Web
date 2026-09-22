import { Link } from "react-router-dom";
import logoImg from "../../assets/logo_width.png";

const FE_MEMBERS = ["b0kuyaba", "Hhc-coder", "lyr03150"];
const BE_MEMBERS = ["kmk541124-creator", "JOK10com", "gunrp0803-droid", "novennoh"];

const Footer = () => {
    return (
        <footer className="w-full bg-gradient-to-b from-white via-[#FFF6E9] to-[#ffd799] pt-1">
            <div className="w-full px-6 md:px-10 pt-10 md:pt-14 pb-8 box-border">
                <div className="flex flex-col md:flex-row items-center md:items-start justify-around gap-8 md:gap-10">
                    <div className="flex flex-col items-center md:items-start justify-center gap-4 md:gap-6 min-w-[200px] mt-4 md:mt-7 text-center md:text-left">
                        <img src={logoImg} alt="잇다" className="h-[46px] md:h-[52px] object-contain" />
                        <p className="m-0 text-[14px] md:text-[15px] font-normal text-[#1a1a1a] whitespace-nowrap">
                            사람과 동물, 관계를 잇다
                        </p>
                    </div>

                    <div className="flex flex-row justify-around w-full md:w-auto gap-12 md:gap-16">
                        <div className="flex flex-col gap-3 min-w-[120px]">
                            <span className="text-[16px] md:text-[17px] font-bold text-[#1a1a1a]">FE</span>
                            <ul className="list-none m-0 p-0 flex flex-col gap-2 md:gap-[10px]">
                                {FE_MEMBERS.map(id => (
                                    <li key={id}>
                                        <a
                                            href={`https://github.com/${id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ color: '#2E7EE0' }}
                                            className="text-[13px] md:text-[14px] no-underline hover:underline cursor-pointer"
                                        >
                                            @{id}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex flex-col gap-3 min-w-[120px]">
                            <span className="text-[16px] md:text-[17px] font-bold text-[#1a1a1a]">BE</span>
                            <ul className="list-none m-0 p-0 flex flex-col gap-2 md:gap-[10px]">
                                {BE_MEMBERS.map(id => (
                                    <li key={id}>
                                        <a
                                            href={`https://github.com/${id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{ color: '#2E7EE0' }}
                                            className="text-[13px] md:text-[14px] no-underline hover:underline cursor-pointer"
                                        >
                                            @{id}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center gap-8 md:gap-12 mt-10 md:mt-12 opacity-60">
                    <Link to="/terms" className="text-[13px] md:text-[14px] text-black no-underline hover:underline font-medium">
                        이용약관
                    </Link>
                    <Link to="/privacy" className="text-[13px] md:text-[14px] text-black no-underline hover:underline font-medium">
                        개인정보처리방침
                    </Link>
                </div>

                <p className="mt-3 md:mt-4 mb-0 text-center text-[13px] md:text-[14px] text-black opacity-60">
                    © 2026 잇다. All rights reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;