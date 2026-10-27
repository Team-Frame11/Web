const IMGS = [null, null, null];

const NAMES = ["치즈냥이", "깜냥이", "묘림이", "꼬미", "하양이", "삼색냥이"];
const BREEDS = ["코리안 쇼트헤어", "코리안 쇼트헤어", "브리티시 숏헤어", "코리안 쇼트헤어", "믹스", "코리안 쇼트헤어"];

export const shelters = Array.from({ length: 8 }, (_, i) => ({
    id: i + 1,
    name: "한국동물보호협회",
    address: "대구광역시 남구 대명6동 1210-2",
    phone: "053-622-3589",
    hours: "매주 O요일 휴무, OO시 ~ XX시",
    homepage: "https://example.com",
    logo: null,
    images: IMGS,
}));

export const pets = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    name: NAMES[i % 6],
    species: i % 5 === 4 ? "dog" : "cat",
    breed: BREEDS[i % 6],
    gender: i % 2 ? "암컷" : "수컷",
    age: ["1살", "2개월", "6개월"][i % 3],
    registeredAt: "2026.08.19",
    noticeStart: "2026.08.22",
    noticeEnd: "2026.12.10",
    foundPlace: "달구벌대로 0000",
    jurisdiction: "대구광역시 수성구",
    note: "앞발에 염증 치료 중",
    vaccinated: "완료",
    neutered: "미완료",
    contact: "010-XXXX-XXXX",
    thumbnail: null,
    images: IMGS,
    shelterId: (i % 8) + 1,
}));