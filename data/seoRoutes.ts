import { Language, View } from '../types';

export type ServiceSectionId =
  | 'hair'
  | 'nails'
  | 'cosmetology'
  | 'permanent'
  | 'waxing'
  | 'solarium';

export interface ThematicServiceSeo {
  id: ServiceSectionId;
  slugs: Record<Language, string>;
  cardLabels: Record<Language, string>;
  titles: Record<Language, string>;
  descriptions: Record<Language, string>;
  keywords: Record<Language, string>;
  h1: Record<Language, string>;
  subtitles: Record<Language, string>;
  intro: Record<Language, string>;
  highlights: Record<Language, Array<{ title: string; text: string }>>;
  faqs: Record<Language, Array<{ question: string; answer: string }>>;
  relatedArticleIds: string[];
}

export const SERVICE_SECTION_IDS: ServiceSectionId[] = [
  'hair',
  'nails',
  'cosmetology',
  'permanent',
  'waxing',
  'solarium'
];

export const THEMATIC_SERVICES_SEO: Record<ServiceSectionId, ThematicServiceSeo> = {
  hair: {
    id: 'hair',
    slugs: {
      lv: 'frizetava-riga',
      ru: 'parikmaherskaya-riga',
      en: 'hair-salon-riga'
    },
    cardLabels: {
      lv: 'Frizētava Rīgā',
      ru: 'Парикмахерская в Риге',
      en: 'Hair Salon in Riga'
    },
    titles: {
      lv: 'Frizētava Ķengaragā un Rīgā (no 14 €) – Bio-ilgviļņi | Aneri',
      ru: 'Парикмахерская Кенгарагс, Рига (от 14 €) – Латгалес 264 | Aneri',
      en: 'Hair Salon Kengarags & Riga (from 14 €) – Cuts, Airtouch | Aneri'
    },
    descriptions: {
      lv: 'Frizētava Ķengaragā, Rīgā (Latgales iela 264, bij. Maskavas): griezumi no 14 €, bio-ilgviļņi cenas 45–75 €, matu botokss un keratīns, Airtouch. 7. un 14. tramvajs, bezmaksas stāvvieta.',
      ru: 'Парикмахерская в Кенгарагсе и Риге (ул. Латгалес 264, бывш. Маскавас): стрижки от 14 €, био-завивка 45–75 €, уход и ботокс для волос, Airtouch. Опыт 15+ лет, парковка у входа. +371 27580047.',
      en: 'Hair salon in Kengarags, Riga (Latgales iela 264, ex-Maskavas): haircuts from 14 €, bio-perm 45–75 €, hair botox & keratin, Airtouch. Trams 7 & 14, free parking. +371 27580047.'
    },
    keywords: {
      lv: 'frizētava ķengarags, frizētava, frizētava Rīgā, bio ilgviļņi cenas, matu botokss, Airtouch Rīga, frizētava Latgales iela, bijusī Maskavas iela, Rušonu, Prūšu, Malnavas, Aglonas, 7. un 14. tramvajs',
      ru: 'парикмахерская кенгарагс, парикмахерская Латгалес Маскавас, бывшая улица Маскавас, парикмахерская в Риге, био-завивка цены, ботокс для волос, стрижка Рига, Airtouch, Rušonu, Prūšu, 7 и 14 трамвай',
      en: 'hair salon Kengarags, hair salon Riga, bio-perm price Riga, hair botox Riga, Airtouch Riga, Latgales iela 264, former Maskavas iela, beauty salon free parking'
    },
    h1: {
      lv: 'Frizētava Ķengaragā un Rīgā – Griezumi, Bio-ilgviļņi un Matu Kopšana',
      ru: 'Парикмахерская в Кенгарагсе и Риге – Стрижки, Био-завивка и Уход',
      en: 'Hair Salon in Kengarags & Riga – Haircuts, Bio-Perm & Keratin'
    },
    subtitles: {
      lv: 'Frizieri ar 15+ gadu pieredzi Latgales ielā 264 (bijusī Maskavas iela) — griezumi no 14 €, bio-ilgviļņi 45–75 €, keratīns un matu botokss.',
      ru: 'Парикмахерская на ул. Латгалес 264 (бывш. ул. Маскавас) для Кенгарагса и всей Риги — стрижки от 14 €, био-завивка, уход и парковка у входа.',
      en: 'Experienced hairstylists at Latgales iela 264 (ex-Maskavas) serving Kengarags and all of Riga — cuts from 14 €, bio-perm, keratin & free parking.'
    },
    intro: {
      lv: 'Salons Aneri frizētava Ķengaragā atrodas Latgales ielā 264 (bijusī Maskavas iela 264) pretim TC Dole un veikalam Mego — dažu minūšu attālumā no Rušonu, Prūšu, Malnavas, Aglonas, Višķu un Lokomotīves ielas, kā arī 12–15 minūšu braucienā ar 7. un 14. tramvaju no centra. Piedāvājam sieviešu, vīriešu un bērnu griezumus no 14 €, bio-ilgviļņus (45–75 €), Airtouch, Balayage, "GLOBAL" keratīnu un konsultācijas par matu botoksu bez centra uzcenojuma.',
      ru: 'Парикмахерская Salons Aneri (ул. Латгалес 264, бывшая ул. Маскавас 264) удобно расположена в Кенгарагсе рядом с ТЦ Dole и Mego — близко к улицам Rušonu, Prūšu, Malnavas, Aglonas, Višķu и Lokomotīves, и в 12–15 минутах от центра Риги на трамваях 7 и 14. Выполняем женские, мужские и детские стрижки от 14 €, био-завивку (45–75 €), Airtouch, шатуш и кератиновое восстановление / ботокс для волос на косметике Matrix и L\'Oreal.',
      en: 'Located at Latgales iela 264 (formerly Maskavas iela 264) in Kengarags near TC Dole, Aneri Salon welcomes neighbors from Rušonu, Prūšu, Malnavas, Aglonas, Višķu, and Lokomotīves streets as well as clients across Riga via Trams 7 & 14. Services include haircuts from 14 €, bio-perm (45–75 €), Airtouch, and keratin / hair botox consultations.'
    },
    highlights: {
      lv: [
        { title: 'Bio-ilgviļņi (45–75 €) un Matu botokss', text: 'Saudzīgi bio-ilgviļņi apjomam un lokām, kā arī "GLOBAL" keratīns un matu botokss matu atjaunošanai.' },
        { title: 'Griezumi un Airtouch no 14 €', text: 'Bērnu un senioru griezumi no 14 €, vīriešu 16–18 €, dāmu no 22 € — skaidras cenas bez piemaksas par stāvvietu.' },
        { title: 'Latgales 264 (bij. Maskavas) · Bezmaksas stāvvieta', text: '7. un 14. tramvajs pie TC Dole / Rušonu ielas un privāta autostāvvieta tieši pie durvīm.' }
      ],
      ru: [
        { title: 'Стрижки от 14 € и Био-завивка 45–75 €', text: 'Мужские стрижки 16–18 €, женские от 22 €, детские 14 €, щадящая био-завивка и кератин GLOBAL / ботокс волос.' },
        { title: 'Парикмахерская на Латгалес (бывш. Маскавас)', text: 'Удобно пешком с улиц Rušonu, Prūšu, Malnavas, Aglonas и на прямых трамваях 7 и 14 из центра Риги.' },
        { title: 'Косметика Matrix и L\'Oreal · Парковка', text: 'Мастера со стажем 15+ лет и собственная бесплатная парковка прямо перед входом.' }
      ],
      en: [
        { title: 'Haircuts from 14 € & Bio-Perm 45–75 €', text: 'Transparent prices for cuts, Airtouch, gentle bio-perm, and GLOBAL keratin / hair botox treatments.' },
        { title: 'Easy Access City-Wide', text: 'Direct Trams 7 & 14 ("Rušonu iela") and buses 15, 18, 31, 45, 49, 60 next to TC Dole.' },
        { title: 'Free Private Parking', text: 'Park right outside at Latgales iela 264 (former Maskavas iela) without city parking fees.' }
      ]
    },
    faqs: {
      lv: [
        { question: 'Cik maksā bio-ilgviļņi un vai piedāvājat matu botoksu?', answer: 'Bio-ilgviļņi maksā 45.00 - 75.00 € atkarībā no matu garuma (ķīmiskie ilgviļņi 35.00 - 65.00 €). Matu nogludināšanai un spīdumam piedāvājam «GLOBAL» keratīna taisnošanu (55.00 - 110.00 €) un konsultācijas par matu botoksu.' },
        { question: 'Kur tieši Ķengaragā atrodas frizētava — vai tā ir bijusī Maskavas iela?', answer: 'Jā, Salons Aneri atrodas Latgales ielā 264 (bijusī Maskavas iela 264), blakus TC Dole un Mego, netālu no Rušonu, Prūšu, Malnavas, Aglonas, Višķu un Lokomotīves ielas. Pie ieejas ir bezmaksas stāvvieta.' },
        { question: 'Cik maksā vīriešu un sieviešu griezums?', answer: 'Vīriešu griezums maksā 16.00 - 18.00 €, dāmu griezumi no 22.00 €, bērniem 14.00 €, bet pensionāriem (65+) 14.00 - 15.00 €.' }
      ],
      ru: [
        { question: 'Где находится парикмахерская — ул. Латгалес 264 это бывшая Маскавас?', answer: 'Да, мы находимся на ул. Латгалес 264 (бывшая ул. Маскавас 264) напротив ТЦ Dole и Mego, рядом с улицами Rušonu, Prūšu, Malnavas, Aglonas, Višķu и Lokomotīves. Перед входом есть бесплатная парковка.' },
        { question: 'Сколько стоит био-завивка, ботокс или кератин для волос?', answer: 'Био-завивка стоит 45.00 - 75.00 € в зависимости от длины волос, кератиновое выпрямление GLOBAL — 55.00 - 110.00 €. Мастер также поможет выбрать оптимальный уход между кератином и ботоксом для волос.' },
        { question: 'Как добраться до парикмахерской из центра Риги?', answer: 'На прямых трамваях 7 и 14 до остановки «Rušonu iela», автобусами 15, 18, 31, 45, 49, 60 или на машине за 12–15 минут (парковка бесплатно).' }
      ],
      en: [
        { question: 'Is Latgales iela 264 the former Maskavas iela?', answer: 'Yes, Latgales iela 264 is the former Maskavas iela 264, right by TC Dole / Mego and close to Rušonu, Prūšu, Malnavas, Aglonas, Višķu, and Lokomotīves streets, with free private entrance parking.' },
        { question: 'What are bio-perm and hair botox / keratin prices?', answer: 'Bio-perm is 45.00 - 75.00 € depending on hair length, and GLOBAL keratin straightening starts from 55.00 € alongside hair botox care consultations.' }
      ]
    },
    relatedArticleIds: ['beauty-salon-kengarags', 'haircare', 'hair-loss', 'keratin-vs-botox']
  },

  nails: {
    id: 'nails',
    slugs: {
      lv: 'manikirs-pedikirs-riga',
      ru: 'manikyur-pedikyur-riga',
      en: 'manicure-pedicure-riga'
    },
    cardLabels: {
      lv: 'Manikīrs un Pedikīrs Rīgā',
      ru: 'Маникюр и Педикюр в Риге',
      en: 'Manicure & Pedicure Riga'
    },
    titles: {
      lv: 'Manikīrs un Pedikīrs Ķengaragā, Rīgā – Gelish no 20 € | Aneri',
      ru: 'Маникюр в Риге и Кенгарагсе – Гель-лак от 20 €, Педикюр | Aneri',
      en: 'Manicure & Pedicure Riga (Kengarags) – Gelish from 20 € | Aneri'
    },
    descriptions: {
      lv: 'Manikīrs un pedikīrs Ķengaragā, Rīgā (Latgales iela 264, bij. Maskavas): Gelish no 20 €, ar gēllaku 28 €, aparātu pedikīrs 30–32 €. 7. un 14. tramvajs, bezmaksas stāvvieta.',
      ru: 'Маникюр в Риге и Кенгарагсе (ул. Латгалес 264, бывш. Маскавас): классический от 16 €, экспресс гель-лак от 20 €, с покрытием 28 €, мужской маникюр 20 €, педикюр 30–32 €. Парковка у входа.',
      en: 'Manicure and hardware pedicure in Kengarags, Riga (Latgales iela 264, ex-Maskavas): Gelish from 20 €, classic + Gelish 28 €, pedicure 30–32 €. Trams 7 & 14, free parking.'
    },
    keywords: {
      lv: 'manikīrs Ķengaragā, manikīrs Rīgā, gēllaka Ķengarags, aparātu pedikīrs Rīga, Latgales iela 264, bijusī Maskavas iela, Rušonu, Prūšu',
      ru: 'маникюр, маникюр Кенгарагс, маникюр Рига, маникюр Латгалес Маскавас, гель-лак Кенгарагс, аппаратный педикюр Рига, мужской маникюр Рига',
      en: 'manicure Kengarags, manicure Riga, gel polish Riga, hardware pedicure Riga, Latgales iela 264, former Maskavas iela'
    },
    h1: {
      lv: 'Manikīrs un Pedikīrs Rīgā – Gelish un Aparātu Kopšana',
      ru: 'Маникюр и Педикюр в Риге (Кенгарагс) – Гель-лак и Уход',
      en: 'Manicure & Pedicure in Riga – Gelish & Hardware Care'
    },
    subtitles: {
      lv: 'Sterili instrumenti, noturīga gēllaka 3–4 nedēļas un bezmaksas stāvvieta Latgales ielā 264 (bij. Maskavas).',
      ru: 'Стерильные инструменты, аккуратный маникюр, стойкий гель-лак 3–4 недели и парковка на ул. Латгалес 264 (бывш. Маскавас).',
      en: 'Medical-grade sterilization, 3–4 week Gelish wear, and free parking at Latgales iela 264 (formerly Maskavas iela).'
    },
    intro: {
      lv: 'Mūsu nagu kopšanas kabinets Ķengaragā (Latgales iela 264, bijusī Maskavas iela 264 — blakus Rušonu, Prūšu, Malnavas un Aglonas ielai) piedāvā klasisko, vīriešu un ekspress manikīru, Gelish pārklājumu un aparātu pedikīru. Rūpīga instrumentu dezinfekcija un godīgas cenas bez centra uzcenojuma.',
      ru: 'Кабинет ногтевого сервиса Salons Aneri (ул. Латгалес 264, бывшая ул. Маскавас 264, рядом с улицами Rušonu, Prūšu, Malnavas и Aglonas) приглашает на классический и мужской маникюр, стойкий гель-лак Gelish (от 20 €), френч и аппаратный педикюр. Инструменты проходят полную медицинскую стерилизацию.',
      en: 'Our nail studio at Latgales iela 264 (ex-Maskavas, minutes from Rušonu, Prūšu, Malnavas & Aglonas streets) welcomes guests for classic manicure, long-wear Gelish, French nails, and hygienic hardware pedicure.'
    },
    highlights: {
      lv: [
        { title: 'Noturība 3–4 nedēļas', text: 'Profesionāla nagu sagatavošana un kvalitatīvas Gelish bāzes bez atslāņošanās.' },
        { title: 'Klasiskais un aparātu pedikīrs', text: 'Droša pēdu un papēžu apstrāde gan dāmām, gan kungiem.' },
        { title: 'Bezmaksas stāvvieta pie salona', text: 'Ērti piebraukt no jebkuras Rīgas apkaimes bez centra sastrēgumiem.' }
      ],
      ru: [
        { title: 'Носкость гель-лака 3–4 недели', text: 'Аккуратная обработка кутикулы и прочные базы Gelish без сколов.' },
        { title: 'Классический и аппаратный педикюр', text: 'Тщательный уход за стопами, включая мужской педикюр и экспресс-процедуры.' },
        { title: 'Удобный заезд из всей Риги', text: 'Бесплатная парковка прямо у входа и прямая линия 7-го трамвая.' }
      ],
      en: [
        { title: '3–4 Weeks Chip-Free Wear', text: 'Careful nail prep and premium Gelish coatings for lasting shine.' },
        { title: 'Hardware & Classic Pedicure', text: 'Hygienic foot treatment for women and men.' },
        { title: 'Free Parking at Entrance', text: 'Easy drive from Riga center without paid parking fees.' }
      ]
    },
    faqs: {
      lv: [
        { question: 'Vai gēllakas noņemšana pirms jauna pārklājuma ir bez maksas?', answer: 'Jā, noņemot iepriekšējo gēllaku pie jauna pārklājuma uzklāšanas, noņemšana mūsu salonā ir bez maksas.' },
        { question: 'Vai piedāvājat aparātu pedikīru un vīriešu manikīru?', answer: 'Jā, piedāvājam gan klasisko, gan aparātu pedikīru, kā arī vīriešu manikīru (20.00 €) un vīriešu pedikīru (35.00 €).' }
      ],
      ru: [
        { question: 'Сколько стоит снятие гель-лака перед новым покрытием?', answer: 'При выполнении нового покрытия снятие старого гель-лака делается бесплатно.' },
        { question: 'Делаете ли вы аппаратный и мужской педикюр?', answer: 'Да, выполняем классический и аппаратный педикюр (30.00 - 32.00 €), а также мужской маникюр и педикюр.' }
      ],
      en: [
        { question: 'Is old Gelish removal included with a new manicure?', answer: 'Yes, removal before applying a new Gelish coat is free of charge.' },
        { question: 'Do you offer hardware and men\'s pedicure?', answer: 'Yes, both classic and hardware pedicure as well as dedicated men\'s manicure and pedicure are available.' }
      ]
    },
    relatedArticleIds: ['manicure-tips', 'hardware-pedicure', 'nail-trends']
  },

  cosmetology: {
    id: 'cosmetology',
    slugs: {
      lv: 'kosmetologija-riga',
      ru: 'kosmetologiya-riga',
      en: 'cosmetology-riga'
    },
    cardLabels: {
      lv: 'Kosmetoloģija Rīgā',
      ru: 'Косметология в Риге',
      en: 'Cosmetology Riga'
    },
    titles: {
      lv: 'Kosmetologs Ķengaragā, Rīgā – Sejas Tīrīšana no 40 €, PRX-T33 | Aneri',
      ru: 'Чистка лица у косметолога в Риге (от 40 €) – Пилинги, PRX-T33 | Aneri',
      en: 'Cosmetologist in Riga – Facial from 40 €, PRX-T33 | Aneri'
    },
    descriptions: {
      lv: 'Kosmetoloģija Rīgā (Latgales iela 264, bij. Maskavas): bezmaksas konsultācija, US sejas tīrīšana no 40 €, pīlingi, PRX-T33 (60 €), mezoterapija. 7. un 14. tramvajs, bezmaksas stāvvieta.',
      ru: 'Чистка лица у косметолога в Риге и Кенгарагсе (ул. Латгалес 264, бывш. Маскавас): УЗ и комбинированная чистка от 40 €, бесплатная консультация 15 мин, PRX-T33. Парковка у входа.',
      en: 'Cosmetology in Riga (Latgales iela 264, ex-Maskavas) with free 15-min consultation: US facial cleansing from 40 €, PRX-T33 (60 €) & peels. Free parking.'
    },
    keywords: {
      lv: 'kosmetologs Ķengaragā, kosmetologs Rīgā, sejas tīrīšana Rīgā, PRX-T33 Rīga, Latgales iela 264, bijusī Maskavas iela, Rušonu, Prūšu',
      ru: 'чистка лица у косметолога, чистка лица у косметолога Рига, косметолог Кенгарагс, косметолог Латгалес Маскавас, УЗ чистка лица Рига, пилинг PRX-T33 Рига',
      en: 'cosmetologist Kengarags, cosmetologist Riga, facial cleansing Riga, PRX-T33 peel Riga, Latgales iela 264'
    },
    h1: {
      lv: 'Kosmetoloģija Rīgā – Sejas Tīrīšana un Pīlingi',
      ru: 'Чистка лица у косметолога, Пилинги и Уход в Риге',
      en: 'Cosmetology in Riga – Facial Cleansing & Peels'
    },
    subtitles: {
      lv: 'Sertificēts kosmetologs Latgales ielā 264 (bij. Maskavas) ar bezmaksas 15 min konsultāciju un brīvu stāvvietu.',
      ru: 'Сертифицированный косметолог в Кенгарагсе (ул. Латгалес 264, бывш. Маскавас): бесплатная 15-минутная консультация и парковка у входа.',
      en: 'Certified aesthetic cosmetology at Latgales iela 264 (ex-Maskavas) with complimentary consultation and free parking.'
    },
    intro: {
      lv: 'Salons Aneri kosmetoloģijas kabinetā Ķengaragā (Latgales iela 264, bijusī Maskavas iela — ērti no Rušonu, Prūšu, Malnavas un Aglonas ielas) pieejama ultraskaņas un mehāniskā sejas tīrīšana no 40 €, limfodrenāžas masāža, PRX-T33, skābju pīlingi un mezoterapija.',
      ru: 'Профессиональная чистка лица у косметолога в Salons Aneri (ул. Латгалес 264, бывшая ул. Маскавас 264, рядом с улицами Rušonu, Prūšu, Malnavas и Aglonas): ультразвуковая и комбинированная чистка лица от 40 €, пилинги PRX-T33 / Cosmo Peel / Mela Peel, мезотерапия, криомассаж и прокол ушей.',
      en: 'At Latgales iela 264 (ex-Maskavas, near Rušonu, Prūšu, Malnavas & Aglonas streets), our cosmetologist offers ultrasound and combined facial cleansing, PRX-T33 medical peels, mesotherapy, and ear piercing.'
    },
    highlights: {
      lv: [
        { title: 'Bezmaksas konsultācija (15 min)', text: 'Kosmetologs palīdzēs piemeklēt tieši Jūsu ādas tipam piemērotāko procedūru.' },
        { title: 'Medicīniskās klases pīlingi', text: 'Mandeļu, pienskābes, Mela Peel, Cosmo Peel un PRX-T33 efektīvai ādas atjaunošanai.' },
        { title: 'Mierīga vide un stāvvieta', text: 'Nav jāmaksā par auto novietošanu — piebrauciet pie pašām durvīm.' }
      ],
      ru: [
        { title: 'Бесплатная консультация 15 минут', text: 'Подбор чистки, пилинга или курса мезотерапии строго под ваш тип кожи.' },
        { title: 'Эффективные пилинги PRX-T33', text: 'Миндальный, молочный, фитиновый, Cosmo Peel и Mela Peel без длительной реабилитации.' },
        { title: 'Приём гостей со всей Риги', text: 'Бесплатная частная парковка и 7-й трамвай прямо возле салона.' }
      ],
      en: [
        { title: 'Free 15-Min Consultation', text: 'Tailored facial and peel recommendations for your exact skin needs.' },
        { title: 'PRX-T33 & Acid Peels', text: 'Effective revitalization and pigmentation treatments without downtime.' },
        { title: 'Convenient Riga Location', text: 'Private free parking right outside on Latgales iela 264.' }
      ]
    },
    faqs: {
      lv: [
        { question: 'Kura sejas tīrīšana man ir piemērotāka — US vai mehāniskā?', answer: 'Pirms procedūras kosmetologs veic bezmaksas 15 minūšu apskati un iesaka maigu ultraskaņas vai kombinēto tīrīšanu.' },
        { question: 'Vai veicat arī ausu caurdūršanu bērniem un pieaugušajiem?', answer: 'Jā, veicam sterilu ausu caurdūršanu: viens auskars 10.00 €, divi auskari 15.00 €.' }
      ],
      ru: [
        { question: 'Как проходит чистка лица у косметолога и какая лучше?', answer: 'Чистка лица у косметолога начинается с бесплатной 15-минутной консультации, после чего подбирается мягкая ультразвуковая (40.00 €) или комбинированная чистка (45.00 €).' },
        { question: 'Делаете ли вы прокол ушей?', answer: 'Да, стерильный прокол ушей: одна серьга 10.00 €, две серьги 15.00 €.' }
      ],
      en: [
        { question: 'Which facial cleansing should I book?', answer: 'During a free 15-minute consultation, our cosmetologist recommends ultrasound or combined cleansing tailored to your skin.' }
      ]
    },
    relatedArticleIds: ['facial-cleansing', 'beauty-salon-kengarags']
  },

  permanent: {
    id: 'permanent',
    slugs: {
      lv: 'permanentais-grims-riga',
      ru: 'permanentnyj-makiyazh-riga',
      en: 'permanent-makeup-riga'
    },
    cardLabels: {
      lv: 'Permanentais grims Rīgā',
      ru: 'Перманентный макияж в Риге',
      en: 'Permanent Makeup Riga'
    },
    titles: {
      lv: 'Permanentais Grims Rīgā (130 €) – Uzacis, Lūpas | Aneri',
      ru: 'Перманентный Макияж в Риге (130 €) – Брови, Губы | Aneri',
      en: 'Permanent Makeup in Riga (130 €) – Brows & Lips | Aneri'
    },
    descriptions: {
      lv: 'Permanentais grims Rīgā par vienotu cenu 130 €: dabīgas uzacis, lūpas un skropstu līnija. Korekcija 90 €. 12–15 min no centra, 7. tramvajs un bezmaksas stāvvieta.',
      ru: 'Перманентный макияж в Риге по честной цене 130 €: естественные брови, губы и межресничка. Коррекция 90 €. 12–15 мин от центра, трамвай 7 и бесплатная парковка.',
      en: 'Natural permanent makeup in Riga for a clear 130 € flat price: eyebrows, lips & lash line. Easy 12–15 min access from city center plus free private parking.'
    },
    keywords: {
      lv: 'permanentais grims Ķengaragā, permanentais grims Rīgā, uzacu permanentais Rīgā, Latgales iela 264, bijusī Maskavas iela, Rušonu, Prūšu',
      ru: 'перманентный макияж Кенгарагс, перманентный макияж Рига, татуаж бровей Латгалес Маскавас, перманент губ Рига, межресничка Рига',
      en: 'permanent makeup Kengarags, permanent makeup Riga, eyebrow microblading Riga, lip blush Riga, Latgales iela 264, ex-Maskavas'
    },
    h1: {
      lv: 'Permanentais Grims Rīgā – Uzacis, Lūpas un Skropstu Līnija',
      ru: 'Перманентный Макияж в Риге – Брови, Губы и Межресничка',
      en: 'Permanent Makeup in Riga – Eyebrows, Lips & Eyeliner'
    },
    subtitles: {
      lv: 'Harmoniska forma, mūsdienīgi ēnojumi un ērts salons Latgales ielā 264 (bij. Maskavas) ar bezmaksas stāvvietu.',
      ru: 'Естественный оттенок, мягкая растушевка и уютный салон на ул. Латгалес 264 (бывш. Маскавас) с парковкой у дверей.',
      en: 'Soft, natural pigment work at Latgales iela 264 (ex-Maskavas) with strict hygiene and complimentary client parking.'
    },
    intro: {
      lv: 'Piedāvājam ilgnoturīgu permanento grimu uzacīm, lūpām un starpskropstu līnijai Latgales ielā 264 (bijusī Maskavas iela 264, netālu no Rušonu, Prūšu, Malnavas un Aglonas ielas). Meistare rūpīgi saskaņo formu un toni dabiskam rezultātam 1–2 gadu garumā.',
      ru: 'В Salons Aneri (ул. Латгалес 264, бывшая ул. Маскавас 264, рядом с Rušonu, Prūšu, Malnavas и Aglonas) на перманентный макияж приезжают со всей Риги: естественные брови, сочные губы и межресничка по единой цене 130.00 €.',
      en: 'At Latgales iela 264 (formerly Maskavas iela 264, near Rušonu, Prūšu, Malnavas & Aglonas streets), Aneri Salon provides bespoke permanent makeup across eyebrows, lips, and lash line for a flat 130.00 € price.'
    },
    highlights: {
      lv: [
        { title: 'Fiksēta caurspīdīga cena — 130.00 €', text: 'Uzacis, lūpas vai skropstu līnija par vienotu cenu bez slēptām piemaksām.' },
        { title: 'Korekcija un atjaunošana', text: 'Visu zonu korekcija 90.00 € un atjaunošana gada laikā 100.00 €.' },
        { title: 'Bezmaksas stāvvieta pie salona', text: 'Pēc procedūras ērti iekāpt savā auto tieši pie salona ieejas.' }
      ],
      ru: [
        { title: 'Прозрачная цена — 130.00 €', text: 'Брови, губы, межресничка или стрелка с растушевкой по единой честной стоимости.' },
        { title: 'Поддержка результата', text: 'Коррекция 90.00 €, а также бережное обновление цвета в течение года — 100.00 €.' },
        { title: 'Парковка у входа', text: 'Комфортный визит из любой точки Риги на машине или 7-м трамвае.' }
      ],
      en: [
        { title: 'Transparent 130.00 € Pricing', text: 'Fixed price for lips, eyebrows, lash line, or shaded eyeliner.' },
        { title: 'Annual Refresh & Touch-Ups', text: 'Correction 90.00 € and 1-year color refresh 100.00 €.' },
        { title: 'Free Parking Outside', text: 'Door-to-door convenience for clients arriving from all Riga districts.' }
      ]
    },
    faqs: {
      lv: [
        { question: 'Cik ilgi turas permanentais grims?', answer: 'Vidēji 1–2 gadus atkarībā no ādas tipa; gada laikā iespējama atjaunošana par īpašu cenu (100.00 €).' },
        { question: 'Vai cena ir vienāda visām zonām?', answer: 'Jā, lūpas, uzacis, skropstu līnija un dekoratīvā skropstu līnija ar ēnojumu maksā 130.00 €.' }
      ],
      ru: [
        { question: 'Сколько держится перманентный макияж?', answer: 'В среднем 1–2 года в зависимости от типа кожи; обновление в течение года стоит 100.00 €.' },
        { question: 'Какова цена процедуры?', answer: 'Перманент губ, бровей, межреснички или стрелки с растушевкой стоит 130.00 €.' }
      ],
      en: [
        { question: 'How long does permanent makeup last?', answer: 'Typically 1 to 2 years depending on skin type, with 1-year refresh options available.' }
      ]
    },
    relatedArticleIds: ['permanent-makeup-care', 'beauty-salon-kengarags']
  },

  waxing: {
    id: 'waxing',
    slugs: {
      lv: 'vaksacija-riga',
      ru: 'vaksaciya-riga',
      en: 'waxing-riga'
    },
    cardLabels: {
      lv: 'Vaksācija Rīgā',
      ru: 'Ваксация в Риге',
      en: 'Waxing Riga'
    },
    titles: {
      lv: 'Vaksācija Rīgā, Ķengaragā (no 7 €) – Dziļais Bikini, Kājas | Aneri',
      ru: 'Ваксация в Риге и Кенгарагсе (от 7 €) – Глубокое Бикини | Aneri',
      en: 'Waxing Riga (from 7 €) – Bikini, Legs & Face Depilation | Aneri'
    },
    descriptions: {
      lv: 'Vaksācija Ķengaragā, Rīgā (Latgales iela 264, bij. Maskavas): seja no 7 €, paduses 10–12 €, kājas 15–25 €, dziļais bikini 25–30 €. 7. un 14. tramvajs, bezmaksas stāvvieta.',
      ru: 'Депиляция воском в Риге (ул. Латгалес 264, бывш. Маскавас): лицо от 7 €, подмышки 10–12 €, ноги 15–25 €, глубокое бикини 25–30 €. Трамваи 7 и 14, парковка у входа.',
      en: 'Fast, gentle waxing in Riga (Latgales iela 264, ex-Maskavas, Kengarags): face from 7 €, underarms 10–12 €, full legs 18–25 €, deep bikini 25–30 €. Trams 7 & 14, free parking.'
    },
    keywords: {
      lv: 'vaksācija Ķengaragā, vaksācija Rīgā, dziļais bikini Rīgā, Latgales iela 264, bijusī Maskavas iela, Rušonu, Prūšu',
      ru: 'ваксация Кенгарагс, ваксация в Риге, депиляция Латгалес Маскавас, глубокое бикини Рига, депиляция воском Рига цены',
      en: 'waxing riga, waxing kengarags, brazilian bikini wax riga, leg waxing riga, latgales iela 264, former maskavas iela'
    },
    h1: {
      lv: 'Vaksācija Rīgā – Saudzīga Gluda Āda Visām Zonām',
      ru: 'Ваксация в Риге – Гладкая Кожа и Бережная Депиляция',
      en: 'Waxing Riga – Fast, Gentle Hair Removal for All Zones'
    },
    subtitles: {
      lv: 'Ātras un delikātas procedūras Latgales ielā 264 (bij. Maskavas) ar bezmaksas stāvvietu klientiem no visas Rīgas.',
      ru: 'Аккуратные процедуры качественным воском на ул. Латгалес 264 (бывш. Маскавас) с бесплатной парковкой у входа.',
      en: 'Hygienic waxing in Riga (Latgales iela 264, ex-Maskavas) — 12–15 min from city center via Trams 7 & 14 with free client parking.'
    },
    intro: {
      lv: 'Salons Aneri piedāvā pilnu vaksācijas pakalpojumu klāstu Ķengaragā un Rīgā (Latgales iela 264, bijusī Maskavas iela — blakus Rušonu, Prūšu, Malnavas un Aglonas ielai): sejas zonai, padusēm, rokām, kājām un bikini zonai.',
      ru: 'В салоне Aneri (ул. Латгалес 264, бывшая ул. Маскавас 264, рядом с улицами Rušonu, Prūšu, Malnavas и Aglonas) выполняется бережная восковая депиляция любых зон: лицо от 7 €, подмышки, ноги, классическое и глубокое бикини.',
      en: 'Aneri Salon provides smooth waxing in Riga at Latgales iela 264 (formerly Maskavas iela 264, near Rušonu, Prūšu, Malnavas & Aglonas streets) covering face, underarms, arms, half/full legs, and classic or deep bikini with single-use supplies.'
    },
    highlights: {
      lv: [
        { title: 'Kvalitatīvi vaski jutīgai ādai', text: 'Samazina ādas kairinājumu un nodrošina gludumu līdz 3–4 nedēļām.' },
        { title: 'Pieejamas cenas Rīgā', text: 'Sejas zona no 7 €, paduses 10–12 €, dziļais bikini 25–30 €.' },
        { title: 'Diskrēta vizīte un brīva stāvvieta', text: 'Nav jātērē laiks centrā — bezmaksas auto novietošana tieši pie ieejas.' }
      ],
      ru: [
        { title: 'Бережный воск для чувствительной кожи', text: 'Минимальный дискомфорт и гладкая кожа до 3–4 недель.' },
        { title: 'Демократичные цены в Риге', text: 'Лицо от 7 €, подмышки 10–12 €, глубокое бикини 25–30 €.' },
        { title: 'Быстрый визит с парковкой', text: 'Бесплатная стоянка у дверей на Латгалес 264 и прямая ветка 7-го трамвая.' }
      ],
      en: [
        { title: 'Gentle Formulas for Sensitive Skin', text: 'Smooth skin for 3–4 weeks with calming post-wax care.' },
        { title: 'Fair City Pricing', text: 'Face 7–12 €, legs 15–25 €, deep bikini 25–30 €.' },
        { title: 'Free Client Parking', text: 'Arrive smoothly from any Riga district without paid street parking.' }
      ]
    },
    faqs: {
      lv: [
        { question: 'Kādam jābūt matiņu garumam pirms vaksācijas?', answer: 'Optimālais garums pirmajai vai kārtējai procedūrai ir aptuveni 4–5 mm.' },
        { question: 'Cik ilgi saglabājas gludums?', answer: 'Vidēji 3 līdz 4 nedēļas, un regulāri veicot vaksāciju, matiņi kļūst plānāki un mīkstāki.' }
      ],
      ru: [
        { question: 'Какой длины должны быть волосы перед ваксацией?', answer: 'Оптимальная длина для комфортного и чистого удаления — около 4–5 мм.' },
        { question: 'Сколько держится эффект после воска?', answer: 'В среднем 3–4 недели; при регулярных визитах волосы растут тоньше и реже.' }
      ],
      en: [
        { question: 'What hair length is best before waxing?', answer: 'Around 4–5 mm ensures clean removal with minimal discomfort.' }
      ]
    },
    relatedArticleIds: ['waxing-vs-laser', 'beauty-salon-kengarags']
  },

  solarium: {
    id: 'solarium',
    slugs: {
      lv: 'solarijs-riga',
      ru: 'solyarij-riga',
      en: 'solarium-riga'
    },
    cardLabels: {
      lv: 'Solārijs Rīgā',
      ru: 'Солярий в Риге',
      en: 'Solarium Riga'
    },
    titles: {
      lv: 'Solārijs Rīgā (no 4 €) – Ergoline Open Air, 10x -30% | Aneri',
      ru: 'Солярий в Риге (от 4 €) – Ergoline Open Air, 10x -30% | Aneri',
      en: 'Solarium Riga (from 4 €) – Ergoline Open Air, 10x -30% | Aneri'
    },
    descriptions: {
      lv: 'Ergoline Open Air solārijs Rīgā no 4.00 € (6–24 min) vai 10x abonementi no 28 € (-30%). Atvērts kupols, jaunas lampas, strādājam bez brīvdienām, bezmaksas stāvvieta.',
      ru: 'Солярий Ergoline Open Air в Риге от 4.00 € (6–24 мин) или абонемент на 10 раз от 28 € (-30%). Открытый купол, новые лампы, без выходных, бесплатная парковка.',
      en: 'Ergoline Open Air tanning in Riga from 4.00 € or 10x passes from 28 € (-30%). Open-canopy comfort, EU-standard lamps, open 7 days with free parking.'
    },
    keywords: {
      lv: 'solārijs Ķengaragā, solārijs Rīgā, Ergoline Open Air Rīga, solārija abonements Rīgā, Latgales iela 264, bijusī Maskavas iela, Rušonu, Prūšu',
      ru: 'солярий Кенгарагс, солярий в Риге, солярий Латгалес Маскавас, Ergoline Open Air Рига, абонемент в солярий Рига',
      en: 'solarium Kengarags, solarium Riga, Ergoline Open Air Riga, tanning studio Riga, Latgales iela 264, ex-Maskavas'
    },
    h1: {
      lv: 'Solārijs Rīgā – Ergoline Open Air un Izdevīgi Abonementi',
      ru: 'Солярий в Риге – Ergoline Open Air и Выгодные Абонементы',
      en: 'Solarium in Riga – Ergoline Open Air & Value Passes'
    },
    subtitles: {
      lv: 'Vienmērīgs iedegums atvērtā dizaina Ergoline Open Air solārijā Latgales ielā 264 (bij. Maskavas) ar bezmaksas stāvvietu.',
      ru: 'Ровный золотистый загар в просторном солярии Ergoline Open Air на ул. Латгалес 264 (бывш. Маскавас) с парковкой у входа.',
      en: 'Even, radiant tan in our open-canopy Ergoline Open Air unit at Latgales iela 264 (ex-Maskavas) with free parking.'
    },
    intro: {
      lv: 'Salons Aneri piedāvā Ergoline Open Air solāriju Latgales ielā 264 (bijusī Maskavas iela 264, blakus Rušonu, Prūšu, Malnavas un Aglonas ielai) ar atvērtu augšējo kupolu un regulāri mainītām lampām atbilstoši ES drošības prasībām. Pieejami seansi no 6 līdz 24 minūtēm un 10x abonementi.',
      ru: 'В Salons Aneri (ул. Латгалес 264, бывшая ул. Маскавас 264, рядом с Rušonu, Prūšu, Malnavas и Aglonas) установлен просторный солярий Ergoline Open Air с открытым куполом и лампами по нормам ЕС. Доступны сеансы 6–24 мин и абонементы на 10 посещений.',
      en: 'Located at Latgales iela 264 (formerly Maskavas iela 264, near Rušonu, Prūšu, Malnavas & Aglonas streets), our Ergoline Open Air (Open Sun) unit delivers open-canopy tanning under strict EU lamp standards.'
    },
    highlights: {
      lv: [
        { title: '10x abonementi ar atlaidi', text: 'Pērkot 10 reižu abonementu (no 28.00 €), katrs apmeklējums ir par 30% izdevīgāks.' },
        { title: 'ES standartu lampas un higiēna', text: 'Tīra kabīne, regulāra lampu maiņa un ventilācija vienmērīgam rezultātam.' },
        { title: 'Strādājam katru dienu', text: 'P.-S. 09:00–20:00 un Sv. 10:00–16:00 ar bezmaksas stāvvietu pie durvīm.' }
      ],
      ru: [
        { title: 'Абонементы 10x со скидкой', text: 'Абонемент на 10 сеансов (от 28.00 €) даёт экономию 30% от разовых посещений.' },
        { title: 'Контроль ламп по нормам ЕС', text: 'Регулярная замена ламп и дезинфекция после каждого клиента.' },
        { title: 'Удобный график без выходных', text: 'Пн–Сб 09:00–20:00, Вс 10:00–16:00, бесплатная парковка прямо у входа.' }
      ],
      en: [
        { title: '30% Savings with 10x Passes', text: 'Multi-visit passes from 28.00 € make every session 30% more affordable.' },
        { title: 'EU-Certified Lamps & Cleanliness', text: 'Sanitized after every guest with strictly tracked lamp hours.' },
        { title: 'Open 7 Days + Free Parking', text: 'Mon–Sat 09:00–20:00, Sun 10:00–16:00 at Latgales iela 264.' }
      ]
    },
    faqs: {
      lv: [
        { question: 'Vai solārijā tiek regulāri mainītas lampas?', answer: 'Jā, mēs regulāri sekojam līdzi lampu darba stundām un mainām tās atbilstoši ES normām.' },
        { question: 'Cik minūtes izvēlēties pirmajam apmeklējumam?', answer: 'Gaišai ādai sākumā iesakām 6 minūtes (4.00 €), bet pirms vizītes vienmēr varat konsultēties ar administratoru.' }
      ],
      ru: [
        { question: 'Сколько минут выбрать для первого загара?', answer: 'Для светлой кожи оптимально начать с 6 минут (4.00 €), чтобы кожа адаптировалась без покраснений.' },
        { question: 'Какова выгода абонемента на 10 раз?', answer: 'Абонементы начинаются от 28.00 € за 10 сеансов — это на 30% дешевле разовых посещений.' }
      ],
      en: [
        { question: 'How many minutes should I start with?', answer: 'For fair skin we recommend starting with 6 minutes (4.00 €) and increasing gradually.' }
      ]
    },
    relatedArticleIds: ['solarium-rules', 'beauty-salon-kengarags']
  }
};

export interface ArticleSeoMeta {
  id: string;
  lv: { title: string; description: string };
  ru: { title: string; description: string };
  en: { title: string; description: string };
}

export const ARTICLES_SEO_META: Record<string, ArticleSeoMeta> = {
  'beauty-salon-kengarags': {
    id: 'beauty-salon-kengarags',
    lv: {
      title: 'Skaistumkopšanas salons Ķengaragā un Rīgā – Salons Aneri',
      description: 'Pilns skaistumkopšanas pakalpojumu klāsts Rīgā: frizētava, manikīrs, kosmetoloģija, solārijs un bezmaksas stāvvieta Latgales ielā 264.'
    },
    ru: {
      title: 'Салон красоты в Кенгарагсе и Риге – Полный спектр | Salons Aneri',
      description: 'Парикмахерская, маникюр, педикюр, косметология и солярий в Риге с бесплатной парковкой на ул. Латгалес 264.'
    },
    en: {
      title: 'Beauty Salon in Kengarags & Riga – Full Range of Services | Aneri',
      description: 'Full beauty services in Riga: hair salon, manicure, pedicure, cosmetology, and solarium with free parking at Latgales iela 264.'
    }
  },
  'haircare': {
    id: 'haircare',
    lv: {
      title: 'Kā kopt matus pēc krāsošanas? | Salons Aneri Rīga',
      description: 'Friziera padomi krāsotu matu kopšanai: bezsulfātu šampūni, termoaizsardzība un krāsas noturības saglabāšana.'
    },
    ru: {
      title: 'Как ухаживать за волосами после окрашивания? | Салон Aneri Рига',
      description: 'Профессиональные советы мастеров салона Aneri в Риге по сохранению цвета и блеска окрашенных волос.'
    },
    en: {
      title: 'Hair Care After Coloring – Expert Guide | Aneri Salon Riga',
      description: 'Professional tips from Aneri Salon Riga on keeping dyed hair vibrant, hydrated, and glossy for longer.'
    }
  },
  'hair-loss': {
    id: 'hair-loss',
    lv: {
      title: 'Matu izkrišanas cēloņi un risinājumi | Salons Aneri Rīga',
      description: 'Kāpēc izkrīt mati un kā stiprināt saknes ar profesionālu kopšanu un procedūrām salonā Rīgā.'
    },
    ru: {
      title: 'Причины выпадения волос и восстановление | Салон Aneri Рига',
      description: 'Основные причины выпадения волос и рекомендации по укреплению и уходу от мастеров салона красоты в Риге.'
    },
    en: {
      title: 'Causes of Hair Loss & Strengthening Care | Aneri Salon Riga',
      description: 'Learn common causes of hair thinning and how salon care restores scalp balance and strength.'
    }
  },
  'keratin-vs-botox': {
    id: 'keratin-vs-botox',
    lv: {
      title: 'Keratīna taisnošana vai matu botokss? Salīdzinājums | Salons Aneri',
      description: 'Kuru procedūru izvēlēties Rīgā — "GLOBAL" keratīna taisnošanu vai atjaunojošu matu botoksu? Meistara skaidrojums.'
    },
    ru: {
      title: 'Кератин или ботокс для волос — что выбрать? | Салон Aneri Рига',
      description: 'Разница между кератиновым выпрямлением GLOBAL и ботоксом для волос: эффект, стойкость и кому что подходит.'
    },
    en: {
      title: 'Keratin vs Hair Botox – Which Should You Choose? | Aneri Salon',
      description: 'Compare GLOBAL keratin straightening and hair botox treatments in Riga to choose the best care for your hair.'
    }
  },
  'manicure-tips': {
    id: 'manicure-tips',
    lv: {
      title: 'Kā pagarināt gēllakas noturību? | Manikīrs Rīgā – Aneri',
      description: 'Meistaru ieteikumi, kā saglabāt gēllakas manikīru perfektu 3 līdz 4 nedēļas bez atslāņošanās.'
    },
    ru: {
      title: 'Как продлить стойкость гель-лака? | Маникюр в Риге – Aneri',
      description: 'Секреты ухода за руками и ногтями от мастеров Salons Aneri в Риге для носки гель-лака 3–4 недели.'
    },
    en: {
      title: 'How to Make Gel Polish Last 3–4 Weeks | Manicure Riga – Aneri',
      description: 'Practical aftercare tips from our Riga nail technicians to keep your Gelish manicure flawless.'
    }
  },
  'hardware-pedicure': {
    id: 'hardware-pedicure',
    lv: {
      title: 'Kāpēc izvēlēties aparātu pedikīru? | Salons Aneri Rīga',
      description: 'Aparātu pedikīra priekšrocības: droša, bezūdens un sterila pēdu kopšana Rīgā par 30.00 - 32.00 €.'
    },
    ru: {
      title: 'Преимущества аппаратного педикюра | Салон Aneri Рига',
      description: 'Почему аппаратный педикюр безопаснее и долговечнее классического — рассказывают мастера салона в Риге.'
    },
    en: {
      title: 'Why Choose a Hardware Pedicure? | Aneri Salon Riga',
      description: 'Discover the hygiene, precision, and lasting smoothness benefits of hardware pedicure in Riga.'
    }
  },
  'nail-trends': {
    id: 'nail-trends',
    lv: {
      title: 'Aktuālākās manikīra tendences Rīgā | Salons Aneri',
      description: 'Dabīgi toņi, mikro franču manikīrs un gēllakas dizaini — populārākās manikīra izvēles mūsu salonā Rīgā.'
    },
    ru: {
      title: 'Тренды маникюра и дизайна ногтей | Салон Aneri Рига',
      description: 'Популярные оттенки, нежный френч и минималистичный дизайн гель-лаком в салоне красоты в Риге.'
    },
    en: {
      title: 'Latest Manicure & Gel Nail Trends in Riga | Aneri Salon',
      description: 'Explore natural tones, clean French styling, and minimalist nail trends available at Aneri Salon Riga.'
    }
  },
  'facial-cleansing': {
    id: 'facial-cleansing',
    lv: {
      title: 'Kāpēc nepieciešama profesionāla sejas tīrīšana? | Aneri Rīga',
      description: 'Ultraskaņas un mehāniskā sejas tīrīšana Rīgā: cik bieži veikt, ko tā dod un kā sagatavoties vizītei.'
    },
    ru: {
      title: 'Зачем нужна профессиональная чистка лица? | Косметолог в Риге',
      description: 'Польза ультразвуковой и комбинированной чистки лица у косметолога в Риге и рекомендации по регулярности.'
    },
    en: {
      title: 'Why Professional Facial Cleansing Matters | Cosmetology Riga',
      description: 'How ultrasound and combined facial cleansing keep skin clear and healthy with regular visits.'
    }
  },
  'permanent-makeup-care': {
    id: 'permanent-makeup-care',
    lv: {
      title: 'Kā kopt permanento grimu pēc procedūras? | Salons Aneri Rīga',
      description: 'Detalizēti norādījumi uzacu, lūpu un skropstu līnijas permanentā grima sadzīšanai un noturībai.'
    },
    ru: {
      title: 'Уход за перманентным макияжем после процедуры | Aneri Рига',
      description: 'Памятка по заживлению бровей, губ и век после перманентного макияжа для идеального цвета.'
    },
    en: {
      title: 'Permanent Makeup Aftercare Guide | Aneri Salon Riga',
      description: 'Step-by-step healing instructions for permanent eyebrows, lip blush, and eyeliner.'
    }
  },
  'waxing-vs-laser': {
    id: 'waxing-vs-laser',
    lv: {
      title: 'Vaksācija vai lāzerepilācija — ko izvēlēties? | Aneri Rīga',
      description: 'Godīgs vaksācijas un lāzerepilācijas salīdzinājums pēc rezultāta, cenas un ādas jutīguma Rīgā.'
    },
    ru: {
      title: 'Ваксация или лазерная эпиляция — честное сравнение | Aneri',
      description: 'Плюсы и особенности восковой депиляции и лазера: стоимость, скорость и кому подходит ваксация в Риге.'
    },
    en: {
      title: 'Waxing vs. Laser Hair Removal – Honest Comparison | Aneri',
      description: 'Compare cost, convenience, and hair-type suitability between wax depilation and laser removal.'
    }
  },
  'solarium-rules': {
    id: 'solarium-rules',
    lv: {
      title: 'Kā pareizi un droši sauļoties solārijā? | Salons Aneri Rīga',
      description: 'Noteikumi drošam iedegumam Ergoline Open Air solārijā Rīgā: minūšu izvēle, aizsargbrilles un ādas kopšana.'
    },
    ru: {
      title: 'Как правильно загорать в солярии? | Салон Aneri Рига',
      description: 'Советы для красивого и безопасного загара в солярии Ergoline Open Air в Риге: время, косметика и уход.'
    },
    en: {
      title: 'How to Tan Safely in a Solarium | Aneri Riga',
      description: 'Guidelines for safe session duration, eye protection, and moisturizing in our Ergoline Open Air solarium in Riga.'
    }
  }
};

export interface StaticPageSeo {
  lv: { title: string; description: string; h1: string };
  ru: { title: string; description: string; h1: string };
  en: { title: string; description: string; h1: string };
}

export const STATIC_PAGES_SEO: Record<'home' | 'prices' | 'gallery' | 'faq' | 'terms' | 'privacy', StaticPageSeo> = {
  home: {
    lv: {
      title: 'Salons Aneri Ķengaragā, Rīgā – Frizētava no 14 €, Manikīrs, Solārijs',
      description: 'Frizētava un skaistumkopšanas salons Ķengaragā, Rīgā (Latgales iela 264, 7. un 14. tramvajs, bezmaksas stāvvieta). Griezumi no 14 €, bio-ilgviļņi, matu botokss, Gelish no 20 €, PRX-T33 un Ergoline Open Air.',
      h1: 'Skaistuma māksla Ķengaragā un Rīgā — Salons Aneri'
    },
    ru: {
      title: 'Парикмахерская Кенгарагс, Рига (от 14 €) – Salons Aneri | Маникюр',
      description: 'Парикмахерская и салон красоты в Кенгарагсе, Рига (ул. Латгалес 264, трамваи 7 и 14, бесплатная парковка). Стрижки от 14 €, био-завивка 45–75 €, маникюр от 20 €, чистка лица и солярий.',
      h1: 'Salons Aneri — Парикмахерская и Салон красоты в Кенгарагсе, Рига'
    },
    en: {
      title: 'Aneri Salon Kengarags, Riga – Haircuts from 14 €, Manicure & Solarium',
      description: 'Beauty & hair salon in Kengarags, Riga (Latgales iela 264, Trams 7 & 14, free private parking). Haircuts from 14 €, bio-perm 45–75 €, Gelish from 20 €, waxing Riga, PRX-T33 & Ergoline Open Air.',
      h1: 'Aneri Salon – Beauty & Hair Care in Kengarags, Riga'
    }
  },
  prices: {
    lv: {
      title: 'Cenrādis Ķengaragā un Rīgā – Griezumi no 14 €, Gelish no 20 € | Aneri',
      description: 'Pilns Salons Aneri cenrādis Ķengaragā, Rīgā bez centra uzcenojuma: frizētava no 14 €, Gelish no 20 €, sejas tīrīšana no 40 €, solārijs no 4 €. Bezmaksas stāvvieta pie ieejas.',
      h1: 'Pakalpojumu Cenrādis – Salons Aneri Ķengaragā, Rīgā'
    },
    ru: {
      title: 'Цены в Кенгарагсе, Рига – Стрижки от 14 €, Гель-лак от 20 € | Aneri',
      description: 'Честный прайс-лист Salons Aneri в Кенгарагсе, Рига без наценок центра: стрижки от 14 €, маникюр гель-лак от 20 €, чистка лица от 40 €, солярий от 4 €. Парковка у входа.',
      h1: 'Цены на услуги салона Aneri в Кенгарагсе, Рига'
    },
    en: {
      title: 'Price List Kengarags, Riga – Cuts from 14 €, Gelish from 20 € | Aneri',
      description: 'Transparent Aneri Salon pricing in Kengarags, Riga without center markups: haircuts from 14 €, Gelish from 20 €, facials from 40 €, solarium from 4 €. Free parking.',
      h1: 'Our Pricing – Aneri Salon Kengarags, Riga'
    }
  },
  gallery: {
    lv: {
      title: 'Darbu Galerija – Frizūras, Krāsošana un Manikīrs | Aneri Rīga',
      description: 'Salona Aneri meistaru darbu galerija Ķengaragā, Rīgā: Airtouch krāsošanas rezultāti, matu griezumi, gēllakas manikīrs un permanentais grims.',
      h1: 'Mūsu Darbu Galerija'
    },
    ru: {
      title: 'Галерея Работ – Окрашивание, Стрижки, Маникюр | Салон Aneri Рига',
      description: 'Фотографии работ мастеров салона красоты Aneri в Кенгарагсе, Рига: сложные окрашивания, стрижки, маникюр гель-лаком и оформление бровей.',
      h1: 'Галерея наших работ'
    },
    en: {
      title: 'Work Gallery – Hair Coloring, Haircuts & Nails | Aneri Riga',
      description: 'Real portfolio photos from Aneri Salon in Kengarags, Riga showcasing haircuts, Airtouch color transitions, manicures, and beauty treatments.',
      h1: 'Our Work Gallery'
    }
  },
  faq: {
    lv: {
      title: 'Biežie Jautājumi – Latgales 264 (bij. Maskavas), Ķengarags | Aneri',
      description: 'Kur atrodas salons Latgales ielā 264 (bijusī Maskavas iela) un tuvējās Ķengaraga ielas (Rušonu, Prūšu, Malnavas, Aglonas), 7. un 14. tramvajs, bio-ilgviļņu cenas un bezmaksas stāvvieta.',
      h1: 'Biežie Jautājumi – Salons Aneri Ķengarags, Rīga'
    },
    ru: {
      title: 'Частые Вопросы – Латгалес 264 (бывш. Маскавас), Кенгарагс | Aneri',
      description: 'Ответы на вопросы: где находится парикмахерская на ул. Латгалес 264 (бывшая Маскавас), соседние улицы Кенгарагса (Rušonu, Prūšu, Malnavas, Aglonas), трамваи 7 и 14, парковка и цены.',
      h1: 'Частые Вопросы – Салон Aneri Кенгарагс, Рига'
    },
    en: {
      title: 'FAQ – Latgales 264 (ex-Maskavas), Kengarags & Parking | Aneri Riga',
      description: 'FAQ about Aneri Salon at Latgales iela 264 (formerly Maskavas iela) in Kengarags near Rušonu, Prūšu, Malnavas & Aglonas streets, Trams 7 & 14, free parking, and prices.',
      h1: 'Frequently Asked Questions'
    }
  },
  terms: {
    lv: {
      title: 'Lietošanas Noteikumi | Salons Aneri Rīga',
      description: 'Salons Aneri apmeklējuma un pieraksta noteikumi Rīgā, Latgales ielā 264.',
      h1: 'Lietošanas Noteikumi'
    },
    ru: {
      title: 'Правила посещения | Салон Aneri Рига',
      description: 'Правила записи и посещения салона красоты Salons Aneri в Риге на ул. Латгалес 264.',
      h1: 'Правила посещения'
    },
    en: {
      title: 'Terms of Service | Aneri Salon Riga',
      description: 'Booking and visit policies for Salons Aneri beauty studio in Riga.',
      h1: 'Terms & Conditions'
    }
  },
  privacy: {
    lv: {
      title: 'Privātuma Politika | Salons Aneri Rīga',
      description: 'Salons Aneri privātuma un personas datu apstrādes politika klientiem Rīgā.',
      h1: 'Privātuma Politika'
    },
    ru: {
      title: 'Политика конфиденциальности | Салон Aneri Рига',
      description: 'Политика конфиденциальности и обработки данных для записи в Salons Aneri Рига.',
      h1: 'Политика конфиденциальности'
    },
    en: {
      title: 'Privacy Policy | Aneri Salon Riga',
      description: 'Privacy policy explaining how Salons Aneri handles booking contact details.',
      h1: 'Privacy Policy'
    }
  }
};

export interface ParsedRoute {
  lang: Language;
  view: View;
  serviceId?: ServiceSectionId;
  articleId?: string;
}

// Match any thematic service slug across LV, RU, or EN back to its section ID
export function findServiceBySlug(slug: string): ServiceSectionId | undefined {
  const normalized = slug.trim().toLowerCase();
  for (const id of SERVICE_SECTION_IDS) {
    const entry = THEMATIC_SERVICES_SEO[id];
    if (
      entry.slugs.lv === normalized ||
      entry.slugs.ru === normalized ||
      entry.slugs.en === normalized
    ) {
      return id;
    }
  }
  return undefined;
}

// Parses both ALL legacy URLs (preserved verbatim) and all new thematic *-riga URLs
export function parseSeoRoute(pathname: string): ParsedRoute {
  const cleanPath = (pathname || '/').split('?')[0].split('#')[0];
  const parts = cleanPath.split('/').filter(Boolean);

  let lang: Language = 'lv';
  let offset = 0;

  if (parts[0] === 'ru' || parts[0] === 'en' || parts[0] === 'lv') {
    lang = parts[0] as Language;
    offset = 1;
  }

  const seg1 = (parts[offset] || '').toLowerCase();
  const seg2 = parts[offset + 1] || '';

  if (!seg1) {
    return { lang, view: 'home' };
  }

  const matchedService = findServiceBySlug(seg1);
  if (matchedService) {
    return { lang, view: 'service', serviceId: matchedService };
  }

  if (seg1 === 'article') {
    return { lang, view: 'article', articleId: seg2 };
  }

  const legacyViews: View[] = ['home', 'prices', 'faq', 'gallery', 'terms', 'privacy', 'admin'];
  if (legacyViews.includes(seg1 as View)) {
    return { lang, view: seg1 as View };
  }

  return { lang, view: 'home' };
}

export function buildSeoUrl(
  lang: Language,
  view: View,
  options?: { serviceId?: ServiceSectionId; articleId?: string }
): string {
  const langPrefix = lang === 'lv' ? '' : `/${lang}`;

  if (view === 'service' && options?.serviceId) {
    const slug = THEMATIC_SERVICES_SEO[options.serviceId]?.slugs[lang];
    if (slug) {
      return `${langPrefix}/${slug}`;
    }
  }

  if (view === 'article' && options?.articleId) {
    return `${langPrefix}/article/${options.articleId}`;
  }

  if (view === 'home') {
    return langPrefix || '/';
  }

  return `${langPrefix}/${view}`;
}

export function getEdgeSeoPayload(pathname: string) {
  const baseUrl = 'https://aneri.lv';
  const parsed = parseSeoRoute(pathname);
  const { lang, view, serviceId, articleId } = parsed;

  let title = STATIC_PAGES_SEO.home[lang].title;
  let description = STATIC_PAGES_SEO.home[lang].description;
  let keywords =
    lang === 'lv'
      ? 'Salons Aneri, frizētava ķengarags, frizētava, frizētava Rīgā, bio ilgviļņi cenas, matu botokss, manikīrs Rīgā, Latgales iela 264, bijusī Maskavas iela, Ķengarags'
      : lang === 'ru'
      ? 'Salons Aneri, парикмахерская кенгарагс, парикмахерская Латгалес Маскавас, маникюр, маникюр Рига, чистка лица у косметолога, био-завивка, бесплатная парковка, Кенгарагс'
      : 'Salons Aneri, hair salon Kengarags, hair salon Riga, waxing riga, manicure Riga, bio-perm Riga, hair botox Riga, Latgales iela 264, free parking';
  let h1 = STATIC_PAGES_SEO.home[lang].h1;
  let lead = description;
  let robots = view === 'admin' ? 'noindex, nofollow' : 'index, follow';

  if (view === 'service' && serviceId) {
    const svc = THEMATIC_SERVICES_SEO[serviceId];
    title = svc.titles[lang];
    description = svc.descriptions[lang];
    keywords = svc.keywords[lang];
    h1 = svc.h1[lang];
    lead = svc.intro[lang];
  } else if (view === 'article' && articleId && ARTICLES_SEO_META[articleId]) {
    const art = ARTICLES_SEO_META[articleId][lang];
    title = art.title;
    description = art.description;
    h1 = art.title.split('|')[0].trim();
    lead = art.description;
  } else if (
    view === 'prices' ||
    view === 'gallery' ||
    view === 'faq' ||
    view === 'terms' ||
    view === 'privacy'
  ) {
    const staticSeo = STATIC_PAGES_SEO[view][lang];
    title = staticSeo.title;
    description = staticSeo.description;
    h1 = staticSeo.h1;
    lead = staticSeo.description;
  }

  const canonicalPath = buildSeoUrl(lang, view, { serviceId, articleId });
  const canonicalUrl = `${baseUrl}${canonicalPath}`;

  const alternates: Array<{ hreflang: string; href: string }> = (['lv', 'ru', 'en'] as Language[]).map(
    l => ({
      hreflang: l,
      href: `${baseUrl}${buildSeoUrl(l, view, { serviceId, articleId })}`
    })
  );
  alternates.push({
    hreflang: 'x-default',
    href: `${baseUrl}${buildSeoUrl('lv', view, { serviceId, articleId })}`
  });

  const ogLocale = lang === 'lv' ? 'lv_LV' : lang === 'ru' ? 'ru_RU' : 'en_US';
  const ogType = view === 'article' ? 'article' : 'website';
  const ogImage =
    view === 'service' && serviceId
      ? `${baseUrl}/assets/services/${serviceId}.jpg`
      : `${baseUrl}/assets/services/hair.jpg`;

  // Route-specific JSON-LD Schema.org
  const breadcrumbItems: Array<{ '@type': string; position: number; name: string; item: string }> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: lang === 'lv' ? 'Sākums' : lang === 'ru' ? 'Главная' : 'Home',
      item: `${baseUrl}${buildSeoUrl(lang, 'home')}`
    }
  ];

  if (view === 'service' && serviceId) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: STATIC_PAGES_SEO.prices[lang].h1.split('–')[0].trim(),
      item: `${baseUrl}${buildSeoUrl(lang, 'prices')}`
    });
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: THEMATIC_SERVICES_SEO[serviceId].cardLabels[lang],
      item: canonicalUrl
    });
  } else if (view !== 'home' && view !== 'admin') {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 2,
      name: h1,
      item: canonicalUrl
    });
  }

  const hasOfferCatalog = view === 'home' || view === 'prices';

  const schemas: any[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BeautySalon',
      '@id': `${baseUrl}/#salon`,
      name: 'Salons Aneri',
      url: baseUrl,
      image: [
        `${baseUrl}/assets/services/hair.jpg`,
        'https://aneri-icon.pages.dev/photo/facade.jpg'
      ],
      telephone: '+371 27580047',
      priceRange: '$$',
      paymentAccepted: 'Cash',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Latgales iela 264',
        addressLocality: 'Rīga',
        addressRegion: 'Ķengarags',
        postalCode: 'LV-1063',
        addressCountry: 'LV'
      },
      areaServed: [
        { '@type': 'City', name: 'Rīga' },
        { '@type': 'AdministrativeArea', name: 'Ķengarags' }
      ],
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 56.9085003,
        longitude: 24.1822941
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
          opens: '09:00',
          closes: '20:00'
        },
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: 'Sunday',
          opens: '10:00',
          closes: '16:00'
        }
      ],
      amenityFeature: [
        {
          '@type': 'LocationFeatureSpecification',
          name: 'Free Private Client Parking',
          value: true
        }
      ],
      sameAs: [
        'https://www.instagram.com/salons_aneri/',
        'https://www.facebook.com/61568612101531/about/'
      ],
      ...(hasOfferCatalog
        ? {
            hasOfferCatalog: {
              '@type': 'OfferCatalog',
              name: lang === 'lv' ? 'Salons Aneri Pakalpojumi' : lang === 'ru' ? 'Услуги салона Aneri' : 'Aneri Salon Services',
              itemListElement: SERVICE_SECTION_IDS.map(id => {
                const svc = THEMATIC_SERVICES_SEO[id];
                return {
                  '@type': 'Offer',
                  itemOffered: {
                    '@type': 'Service',
                    name: svc.cardLabels[lang],
                    description: svc.descriptions[lang],
                    url: `${baseUrl}${buildSeoUrl(lang, 'service', { serviceId: id })}`
                  }
                };
              })
            }
          }
        : {})
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems
    }
  ];

  if (view === 'service' && serviceId) {
    const svc = THEMATIC_SERVICES_SEO[serviceId];
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: svc.cardLabels[lang],
      description: svc.descriptions[lang],
      image: `${baseUrl}/assets/services/${serviceId}.jpg`,
      url: canonicalUrl,
      areaServed: { '@type': 'City', name: 'Rīga' },
      provider: { '@id': `${baseUrl}/#salon` }
    });
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: svc.faqs[lang].map(item => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer }
      }))
    });
  } else if (view === 'article' && articleId) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: h1,
      description,
      image: ogImage,
      inLanguage: lang,
      mainEntityOfPage: canonicalUrl,
      author: {
        '@type': 'Organization',
        name: 'Salons Aneri',
        url: baseUrl
      },
      publisher: {
        '@id': `${baseUrl}/#salon`
      }
    });
  }

  return {
    lang,
    view,
    serviceId,
    articleId,
    title,
    description,
    keywords,
    h1,
    lead,
    robots,
    canonicalUrl,
    alternates,
    ogLocale,
    ogType,
    ogImage,
    schemas,
    thematicLinks: SERVICE_SECTION_IDS.map(id => ({
      href: buildSeoUrl(lang, 'service', { serviceId: id }),
      label: THEMATIC_SERVICES_SEO[id].cardLabels[lang]
    })),
    pricesHref: buildSeoUrl(lang, 'prices')
  };
}
