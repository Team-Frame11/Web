const NotFound = () => {
    return (
        <main className="flex min-h-dvh w-full flex-col items-center justify-center bg-white px-6">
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
        </main>
    );
};

export default NotFound;
