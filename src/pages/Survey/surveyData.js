export const surveyData = [
    // NEO-PI (Q1 ~ Q5) - 5지선다형
    {
        id: 1,
        category: "NEO-PI",
        question: "지치고 힘들더라도 최소한 해야 할 기본 일과나 정돈은 미루지 않고 해낸다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 보통이다" },
            { id: 4, value: 4, text: "4. 그렇다" },
            { id: 5, value: 5, text: "5. 매우 그렇다" },
        ],
    },
    {
        id: 2,
        category: "NEO-PI",
        question: "목돈이 나갈 일이나 장기적인 일정을 앞두고 지출 계획과 단계별 일정을 사전에 미리 세운다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 보통이다" },
            { id: 4, value: 4, text: "4. 그렇다" },
            { id: 5, value: 5, text: "5. 매우 그렇다" },
        ],
    },
    {
        id: 3,
        category: "NEO-PI",
        question: "예상치 못한 문제나 갑작스러운 변화가 발생해도 당황하지 않고 평정심을 유지한다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 보통이다" },
            { id: 4, value: 4, text: "4. 그렇다" },
            { id: 5, value: 5, text: "5. 매우 그렇다" },
        ],
    },
    {
        id: 4,
        category: "NEO-PI",
        question: "주변 사람들의 표정이나 행동 변화를 빠르게 눈치채고 마음 상태를 잘 살핀다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 보통이다" },
            { id: 4, value: 4, text: "4. 그렇다" },
            { id: 5, value: 5, text: "5. 매우 그렇다" },
        ],
    },
    {
        id: 5,
        category: "NEO-PI",
        question: "기존 방식을 고집하기보다 새로운 규칙이나 방식이 들어오면 즐겁게 받아들인다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 보통이다" },
            { id: 4, value: 4, text: "4. 그렇다" },
            { id: 5, value: 5, text: "5. 매우 그렇다" },
        ],
    },

    // PREF (1) (Q6 ~ Q8) - 5지선다형 (개별 선택지)
    {
        id: 6,
        category: "PREF",
        question: "반려동물의 털 빠짐과 날림을 어느 정도까지 감수할 수 있나요?",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 감수 못함" },
            { id: 2, value: 2, text: "2. 감수 어려움" },
            { id: 3, value: 3, text: "3. 보통" },
            { id: 4, value: 4, text: "4. 많이 감수 가능" },
            { id: 5, value: 5, text: "5. 전혀 신경 안 씀" },
        ],
    },
    {
        id: 7,
        category: "PREF",
        question: "반려동물의 활동량은 어느 정도가 좋나요?",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 매우 차분" },
            { id: 2, value: 2, text: "2. 차분" },
            { id: 3, value: 3, text: "3. 보통" },
            { id: 4, value: 4, text: "4. 활동적" },
            { id: 5, value: 5, text: "5. 매우 활동적" },
        ],
    },
    {
        id: 8,
        category: "PREF",
        question: "반려동물의 소리나 울음에 얼마나 민감한가요?",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 민감하지 않음" },
            { id: 2, value: 2, text: "2. 둔감" },
            { id: 3, value: 3, text: "3. 보통" },
            { id: 4, value: 4, text: "4. 민감" },
            { id: 5, value: 5, text: "5. 매우 민감" },
        ],
    },

    // PREF (2) (Q9 ~ Q11) - 3지선다형 및 4지선다형
    {
        id: 9,
        category: "PREF",
        question: "반려동물이 애정을 표현하는 방식 중 어떤 성향을 선호하나요?",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 애정표현 적극(스킨십형)" },
            { id: 2, value: 2, text: "2. 보통" },
            { id: 3, value: 3, text: "3. 독립적" },
        ],
    },
    {
        id: 10,
        category: "PREF",
        question: "반려동물이 생활할 공간은 어느 정도인가요?",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 좁은 실내 공간(원룸 등)" },
            { id: 2, value: 2, text: "2. 보통 아파트급" },
            { id: 3, value: 3, text: "3. 넓은 주택" },
        ],
    },
    {
        id: 11,
        category: "PREF",
        question: "어떤 크기의 반려동물과 함께 생활하고 싶나요?",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 소형" },
            { id: 2, value: 2, text: "2. 중형" },
            { id: 3, value: 3, text: "3. 대형" },
            { id: 4, value: 4, text: "4. 크기 무관" },
        ],
    },

    // ANGER (Q12 ~ Q16) - 4지선다형
    {
        id: 12,
        category: "ANGER",
        question: "답답해도 물건을 던지거나 소리 지르지 않는다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 그렇다" },
            { id: 4, value: 4, text: "4. 매우 그렇다" },
        ],
    },
    {
        id: 13,
        category: "ANGER",
        question: "상대가 실수해도 멈추어 생각한다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 그렇다" },
            { id: 4, value: 4, text: "4. 매우 그렇다" },
        ],
    },
    {
        id: 14,
        category: "ANGER",
        question: "순간 기분으로 거친 말·행동을 하지 않는다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 그렇다" },
            { id: 4, value: 4, text: "4. 매우 그렇다" },
        ],
    },
    {
        id: 15,
        category: "ANGER",
        question: "격한 감정을 건강하게 해소한다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 그렇다" },
            { id: 4, value: 4, text: "4. 매우 그렇다" },
        ],
    },
    {
        id: 16,
        category: "ANGER",
        question: "성가신 상황이 계속돼도 이성을 잃지 않는다.",
        multiple: false,
        options: [
            { id: 1, value: 1, text: "1. 전혀 그렇지 않다" },
            { id: 2, value: 2, text: "2. 그렇지 않다" },
            { id: 3, value: 3, text: "3. 그렇다" },
            { id: 4, value: 4, text: "4. 매우 그렇다" },
        ],
    },

    // PCLR (Q17 ~ Q21) - 3지선다형 (0, 1, 2)
    {
        id: 17,
        category: "PCLR",
        question: "타인의 고통에 진심으로 공감하고 미안함을 느낀다.",
        multiple: false,
        options: [
            { id: 0, value: 0, text: "0. 전혀 그렇지 않다" },
            { id: 1, value: 1, text: "1. 보통이다" },
            { id: 2, value: 2, text: "2. 매우 그렇다" },
        ],
    },
    {
        id: 18,
        category: "PCLR",
        question: "관리 소홀 시 강한 양심의 가책을 느낀다.",
        multiple: false,
        options: [
            { id: 0, value: 0, text: "0. 전혀 그렇지 않다" },
            { id: 1, value: 1, text: "1. 보통이다" },
            { id: 2, value: 2, text: "2. 매우 그렇다" },
        ],
    },
    {
        id: 19,
        category: "PCLR",
        question: "충동으로 무책임한 행동을 하지 않는다.",
        multiple: false,
        options: [
            { id: 0, value: 0, text: "0. 전혀 그렇지 않다" },
            { id: 1, value: 1, text: "1. 보통이다" },
            { id: 2, value: 2, text: "2. 매우 그렇다" },
        ],
    },
    {
        id: 20,
        category: "PCLR",
        question: "생애 전체 의무에 대한 약속을 잘 지킨다.",
        multiple: false,
        options: [
            { id: 0, value: 0, text: "0. 전혀 그렇지 않다" },
            { id: 1, value: 1, text: "1. 보통이다" },
            { id: 2, value: 2, text: "2. 매우 그렇다" },
        ],
    },
    {
        id: 21,
        category: "PCLR",
        question: "대상을 자신의 이익을 위한 도구로 이용하지 않는다.",
        multiple: false,
        options: [
            { id: 0, value: 0, text: "0. 전혀 그렇지 않다" },
            { id: 1, value: 1, text: "1. 보통이다" },
            { id: 2, value: 2, text: "2. 매우 그렇다" },
        ],
    },
];

export default surveyData;
