import Logo from "../assets/ui/Logo.svg";

const NotFound = () => {
    return (
        <div className="flex min-h-dvh w-full items-center justify-center bg-white">
            <img
                src={Logo}
                alt="잇다"
                className="h-24 w-auto object-contain sm:h-32"
            />
        </div>
    );
};

export default NotFound;
