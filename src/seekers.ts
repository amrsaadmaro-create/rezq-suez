// القسم التاني: ناس بتدوّر على شغل. مفيش هنا غير اللي الشخص نفسه بعته
// في الاستمارة وقبل إن رقمه يبان. أي إعلان بيتشال بكوده، أو لما صاحبه يطلب.
export type Seeker = {
    id: string;
    name: string;
    specialty: string;
    years: string;
    area: string;
    phone: string;
    // الكود اللي بيتولّد لصاحب الإعلان، وبيه بيقدر يشيله.
    code: string;
    at: string;
};

export const seekers: Seeker[] = [
    // إعلان مؤقت للتصوير بس، بيتشال قبل ما القسم يعلن عنه.
    {
        id: 'demo-1',
        name: 'محمد أحمد علي',
        specialty: 'محاسب',
        years: '3',
        area: 'السويس',
        phone: '01012345678',
        code: 'K7M9XQ2T',
        at: '2026-12-20T01:20:00.000Z',
    },
];
