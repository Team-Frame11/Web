export const petSummary = (p) => [p.breed, p.gender, p.age].join(" | ");
export const noticePeriod = (p) => `${p.noticeStart} ~ ${p.noticeEnd}`;