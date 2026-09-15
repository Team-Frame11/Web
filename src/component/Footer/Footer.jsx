import logoImg from "../../assets/logo_width.png";
import "./Footer.css";

const FE_MEMBERS = ["b0kuyaba", "Hhc-coder", "lyr03150"];
const BE_MEMBERS = ["kmk541124-creator", "JOK10com", "gunrp0803-droid", "novennoh"];

const Footer = () => {
    return (
        <footer className="footer">
            <div className="footer-inner">
                <div className="footer-top">
                    <div className="footer-brand">
                        <img src={logoImg} alt="잇다" className="footer-logo" />
                        <p className="footer-slogan">사람과 동물, 관계를 잇다</p>
                    </div>

                    <div className="footer-team">
                        <span className="footer-team-title">FE</span>
                        <ul className="footer-member-list">
                            {FE_MEMBERS.map(id => (
                                <li key={id}>
                                    <a
                                        href={`https://github.com/${id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="footer-member-link"
                                    >
                                        @{id}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="footer-team">
                        <span className="footer-team-title">BE</span>
                        <ul className="footer-member-list">
                            {BE_MEMBERS.map(id => (
                                <li key={id}>
                                    <a
                                        href={`https://github.com/${id}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="footer-member-link"
                                    >
                                        @{id}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                <div className="footer-links">
                    <a href="/terms" className="footer-link">
                        이용약관
                    </a>
                    <a href="/privacy" className="footer-link">
                        개인정보처리방침
                    </a>
                </div>

                <p className="footer-copyright">© 2026 잇다. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default Footer;