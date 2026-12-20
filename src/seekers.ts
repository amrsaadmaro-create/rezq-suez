// القسم التاني: ناس بتدوّر على شغل. مفيش هنا غير اللي الشخص نفسه بعته
// في الاستمارة وقبل إن رقمه يبان. أي إعلان بيتشال بكوده، أو لما صاحبه يطلب.
export type Seeker = {
    id: string;
    name: string;
    specialty: string;
    years: string;
    // الراتب اللي محتاجه بالجنيه، فاضي لو ما كتبهوش.
    salary?: string;
    area: string;
    phone: string;
    // الكود اللي بيتولّد لصاحب الإعلان، وبيه بيقدر يشيله.
    code: string;
    at: string;
};

export const seekers: Seeker[] = [];
