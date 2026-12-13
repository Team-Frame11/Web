// Local photo sets for API shelters and additional facilities.
// 동행동물병원 사진 출처: https://dalseoppg.com/
const collections = new Map([
    ["119동물병원", "animal119"],
    ["제니스동물병원", "zenith"],
    ["현풍동물병원", "hyeonpung"],
    ["경주시동물사랑보호센터", "gyeongju"],
    ["러피월드경산반려동물입양센터", "luppyworld"],
    ["아이조아요양보호소대구경북점", "like"],
    ["대구강아지분양고양이분양도그마루", "dogmaru"],
    ["상주반려동물입양센터", "sangju"],
    ["포항시동물보호센터", "pohang"],
]);

const singlePhotos = new Map([
    ["동행동물병원", "donghaeng"],
    ["군위종합동물병원", "gunwi"],
    ["대구수의사회(아이펫)", "ipet"],
    ["대구시수의사회(더펫)", "thepet"],
    ["대구시수의사회(동산)", "dongsan"],
    ["대구시수의사회(동인)", "dongin"], // https://place.map.kakao.com/8951222
    ["대구시수의사회(보경)", "bogyeong"], // https://place.map.kakao.com/16602359
    ["대구시수의사회(삼덕)", "samdeok"],
    ["대구시수의사회(삼성)", "samsung"], // https://place.map.kakao.com/11049817
    ["대구시수의사회(평리)", "pyeongri"],
    ["대구유기동물보호센터", "daegu-rescue"],
    ["대구유기동물보호협회", "daegu-rescue"],
    ["세인트동물병원", "saint"], // https://place.map.kakao.com/22513630
    ["신세계동물병원", "shinsegye"],
    ["이서동물병원", "iseo"],
    ["펫동물병원", "pet"], // https://place.map.kakao.com/1708319849
    ["허동물병원", "dr-heo"], // https://place.map.kakao.com/10911281
    ["화원연합동물병원", "hwawon"],
]);

const normalize = (name) => name?.normalize("NFC").replace(/\s+/g, "");

const roadviewPlaces = new Map([
    ["gunwi", { id: "555724093", query: "대구 군위종합동물병원" }],
    ["ipet", { id: "15378064", query: "대구 아이펫동물병원" }],
    ["thepet", { id: "27271143", query: "대구 더펫동물병원" }],
    ["dongsan", { id: "21682481", query: "대구 동산동물병원" }],
    ["samdeok", { id: "9115324", query: "대구 삼덕동물병원" }],
    ["pyeongri", { id: "583709562", query: "대구 평리동물병원" }],
    ["daegu-rescue", { id: "354489839", query: "대구 대구유기동물보호센터" }],
    ["shinsegye", { id: "1856497038", query: "대구 신세계동물병원" }],
    ["iseo", { id: "1340024913", query: "대구 이서동물병원" }],
    ["hwawon", { id: "24839497", query: "대구 화원연합동물병원" }],
]);

export function getRoadviewUrl(name) {
    const place = roadviewPlaces.get(singlePhotos.get(normalize(name)));
    return place ? `https://map.kakao.com/?q=${encodeURIComponent(place.query)}&srcid=${place.id}&confirmid=${place.id}&rv=on&from=total` : null;
}

export function getShelterPhotos(name) {
    const normalized = normalize(name);
    const single = singlePhotos.get(normalized);
    if (single) return [`/shelters/${single}-1.jpg`];
    const collection = collections.get(normalized);
    return collection ? [1, 2, 3].map((number) => `/shelters/${collection}-${number}.jpg`) : [];
}

// Existing facility information for the supplied photo sets outside the API list.
const photoFacilities = [
    ["경주시 동물사랑보호센터", "경상북도 경주시 천북면 천북로 8-4"],
    ["러피월드 경산반려동물입양센터", "경상북도 경산시 계양동 269-13"],
    ["아이조아 요양보호소 대구경북점", "대구광역시 달성군 다사읍 서재로 57-6"],
    ["현풍동물병원", "대구광역시 달성군 유가읍 테크노공원로 51"],
    ["대구강아지분양 고양이분양 도그마루", "대구광역시 수성구 달구벌대로492길 35 1층"],
];

export const localPhotoFacilities = photoFacilities.map(([name, address]) => ({
    id: name,
    name,
    address,
    images: getShelterPhotos(name),
    photoOnly: true,
}));
