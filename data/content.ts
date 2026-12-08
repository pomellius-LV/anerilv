
import { Content, Language } from '../types';
import { getArticlesForLanguage } from './articles';

export const contentData: Record<Language, Content> = {
  lv: {
    meta: {
      title: "Cenrādis Rīgā – Griezumi no 14 €, Gelish no 20 € | Salons Aneri",
      description: "Pilns Salons Aneri cenrādis Ķengaragā, Rīgā (Latgales iela 264, bij. Maskavas): matu griezumi no 14 €, bio-ilgviļņi 45–75 €, matu botokss, Gelish no 20 €, kosmetoloģija un solārijs.",
      keywords: "Salons Aneri, frizētava ķengarags, frizētava, frizētava Rīgā, bio ilgviļņi cenas, matu botokss, manikīrs Ķengaragā, manikīrs Rīgā, Latgales iela 264, bijusī Maskavas iela, 7. un 14. tramvajs, bezmaksas stāvvieta, Matrix, L'Oreal",
    },
    nav: {
      home: "Sākums",
      services: "Pakalpojumi",
      prices: "Cenrādis",
      gallery: "Galerija",
      contacts: "Kontakti",
      faq: "Biežie jautājumi",
      bookBtn: "Zvanīt",
      installApp: "Uzstādīt aplikāciju",
    },
    hero: {
      title: "Skaistuma māksla Ķengaragā",
      subText: "Pieredzējuši meistari ar vairāk nekā 15 gadu stāžu, individuāla pieeja un skaistuma procedūras par godīgām cenām.",
      cta: "Pierakstīties",
    },
    services: {
      title: "Mūsu Meistarība",
      items: [
        {
          id: "hair",
          title: "Frizētavas pakalpojumi",
          description: "Griezumi, krāsošana un matu kopšana dāmām, kungiem un bērniem.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "nails",
          title: "Manikīrs un Pedikīrs",
          description: "Klasiskais un aparātu manikīrs, pedikīrs, Gelish pārklājums.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "cosmetology",
          title: "Kosmetoloģija un Pīlingi",
          description: "Sejas tīrīšana, mezoterapija, krio procedūras un pīlingi.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "permanent",
          title: "Permanentais grims",
          description: "Ilgnoturīgs grims uzacīm, lūpām un acu līnijai.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "waxing",
          title: "Vaksācija",
          description: "Gluda āda visām zonām: seja, rokas, kājas, bikini.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "solarium",
          title: "Solārijs",
          description: "Ergoline Open Air solārijs — plašs, atvērts dizains skaistam iedegumam.",
          longDescription: "",
          keywords: [],
          image: ""
        }
      ],
    },
    prices: {
      title: "Pakalpojumu Cenrādis",
      description: "Godīgas un pārredzamas cenas visiem Rīgas klientiem bez centra autostāvvietu un uzcenojumu sloga.",
      disclaimer: "* Norādītās cenas ir informatīvas. Precīzu summu meistars noteiks pēc konsultācijas. Norēķini tikai skaidrā naudā.",
      sections: [
        {
          id: "hair",
          sectionTitle: "1. Frizētavas pakalpojumi",
          seoLinks: [
            { text: "Skaistumkopšanas salons Ķengaragā: pilns pakalpojumu klāsts", url: "/article/beauty-salon-kengarags", articleId: "beauty-salon-kengarags" },
            { text: "Kā kopt matus pēc krāsošanas?", url: "/article/haircare", articleId: "haircare" },
            { text: "Matu izkrišanas cēloņi", url: "/article/hair-loss", articleId: "hair-loss" },
            { text: "Keratīns vai botokss?", url: "/article/keratin-vs-botox", articleId: "keratin-vs-botox" }
          ],
          categories: [
            {
              title: "Dāmām",
              services: [
                { name: "Matu griezums (īsiem matiem)", price: "no 22.00 €" },
                { name: "Matu griezums (vidēji gariem)", price: "no 25.00 €" },
                { name: "Matu griezums (gariem matiem)", price: "no 28.00 €" },
                { name: "Matu veidošana", price: "20.00 - 30.00 €" },
                { name: "Griezums + Veidošana", price: "25.00 - 50.00 €" },
                { name: "Veidošana ar ruļļiem", price: "18.00 - 40.00 €" },
                { name: "Vakara frizūra", price: "30.00 - 50.00 €" },
                { name: "Krāsošana 1 tonī (darbs)", price: "22.00 - 40.00 €" },
                { name: "Balināšana ar foliju (darbs)", price: "28.00 - 70.00 €" },
                { name: "Balināšana ar cepurīti (darbs)", price: "25.00 - 40.00 €" },
                { name: "Kolorēšana", price: "30.00 - 90.00 €" },
                { name: "Ķīmiskie ilgviļņi", price: "35.00 - 65.00 €" },
                { name: "Bio-ilgviļņi", price: "45.00 - 75.00 €" },
                { name: "Matu mazgāšana un žāvēšana", price: "12.00 - 18.00 €" },
                { name: "Ponija griezums", price: "3.00 - 7.00 €" },
                { name: "Keratīna taisnošana 'GLOBAL' (īsi)", price: "55.00 - 65.00 €" },
                { name: "Keratīna taisnošana 'GLOBAL' (vidēji)", price: "70.00 - 90.00 €" },
                { name: "Keratīna taisnošana 'GLOBAL' (gari)", price: "95.00 - 110.00 €" },
              ]
            },
            {
              title: "Kungiem",
              services: [
                { name: "Vīriešu griezums", price: "16.00 - 18.00 €" },
                { name: "Matu veidošana", price: "6.00 - 8.00 €" },
                { name: "Griezums uz nullīti", price: "12.00 - 14.00 €" },
                { name: "Griezums ar mašīnīti", price: "14.00 - 16.00 €" },
                { name: "Bārdas korekcija", price: "5.00 - 10.00 €" },
              ]
            },
            {
              title: "Pensionāriem (no 65 gadiem)",
              services: [
                { name: "Matu griezums", price: "14.00 - 15.00 €" },
                { name: "Matu veidošana", price: "14.00 - 15.00 €" },
                { name: "Ķīmiskie ilgviļņi", price: "35.00 - 50.00 €" },
                { name: "Matu krāsošana", price: "15.00 - 20.00 €" },
              ]
            },
            {
              title: "Bērniem",
              services: [
                { name: "Pirmsskolas vecuma bērniem", price: "14.00 €" },
                { name: "Skolniekiem (līdz 16 gadiem)", price: "15.00 €" },
              ]
            }
          ]
        },
        {
          id: "nails",
          sectionTitle: "2. Manikīrs un Pedikīrs",
          seoLinks: [
            { text: "Kā pagarināt gēllakas noturību?", url: "/article/manicure-tips", articleId: "manicure-tips" },
            { text: "Kāpēc izvēlēties aparātpedikīru?", url: "/article/hardware-pedicure", articleId: "hardware-pedicure" },
            { text: "Aktuālākās manikīra tendences", url: "/article/nail-trends", articleId: "nail-trends" }
          ],
          categories: [
            {
              title: "Manikīrs",
              services: [
                { name: "Klasiskais (bez lakas)", price: "16.00 €" },
                { name: "Klasiskais (ar laku)", price: "18.00 €" },
                { name: "Vīriešu manikīrs", price: "20.00 €" },
                { name: "Nagu lakošana", price: "5.00 €" },
                { name: "Klasiskais manikīrs + Gēllaka", price: "28.00 €" },
                { name: "Gēllaka (Frenčs)", price: "30.00 €" },
                { name: "Gēllakas noņemšana (jauna pārklājuma laikā)", price: "Bezmaksas" },
                { name: "Gēllakas noņemšana (atsevišķi)", price: "no 5.00 €" },
                { name: "Nagu restaurācija", price: "3.00 - 5.00 €" },
                { name: "Ekspress manikīrs + Gēllaka", price: "20.00 €" },
                { name: "Skropstu krāsošana", price: "5.00 €" },
                { name: "Uzacu krāsošana", price: "5.00 €" },
                { name: "Uzacu korekcija", price: "5.00 - 7.00 €" },
              ]
            },
            {
              title: "Pedikīrs",
              services: [
                { name: "Klasiskais pedikīrs", price: "30.00 - 32.00 €" },
                { name: "Aparātu pedikīrs", price: "30.00 - 32.00 €" },
                { name: "Vīriešu pedikīrs", price: "35.00 €" },
                { name: "Pedikīrs + Gēllaka", price: "36.00 €" },
                { name: "Pedikīrs + Gēllaka (Frenčs)", price: "38.00 €" },
                { name: "Ekspress pedikīrs", price: "24.00 €" },
                { name: "Ekspress pedikīrs + Gēllaka", price: "28.00 €" },
                { name: "Ekspress pedikīrs + Gēllaka (Frenčs)", price: "30.00 €" },
              ]
            }
          ]
        },
        {
          id: "cosmetology",
          sectionTitle: "3. Kosmetoloģija un Pīlingi",
          seoLinks: [
            { text: "Kāpēc nepieciešama sejas tīrīšana?", url: "/article/facial-cleansing", articleId: "facial-cleansing" }
          ],
          categories: [
            {
              title: "Kosmētiskās procedūras",
              services: [
                { name: "Konsultācija (15 min)", price: "Bezmaksas" },
                { name: "Sejas kriomasāža (10-15 min)", price: "no 15.00 €" },
                { name: "Kriodestrukcija (papilomas/kārpas)", price: "no 15.00 €" },
                { name: "Limfodrenāžas sejas masāža (60 min)", price: "50.00 €" },
                { name: "Sejas tīrīšana ar US (60 min)", price: "no 40.00 €" },
                { name: "Mehāniskā tīrīšana + US (90 min)", price: "no 45.00 €" },
                { name: "Mezoterapija (40 min)", price: "no 50.00 €" },
                { name: "Ausu caurdūršana (viens auskars)", price: "10.00 €" },
                { name: "Ausu caurdūršana (divi auskari)", price: "15.00 €" },
              ]
            },
            {
              title: "Pīlingi",
              services: [
                { name: "Mandeļu, fitīna vai pienskābes pīlings (60 min)", price: "no 40.00 €" },
                { name: "Mela Peel (pret pigmentāciju)", price: "40.00 €" },
                { name: "Cosmo Peel (pret novecošanos)", price: "50.00 €" },
                { name: "PRX-T33 (2ml)", price: "60.00 €" },
              ]
            }
          ]
        },
        {
          id: "permanent",
          sectionTitle: "4. Permanentais grims",
          seoLinks: [
            { text: "Kā kopt permanento grimu?", url: "/article/permanent-makeup-care", articleId: "permanent-makeup-care" }
          ],
          categories: [
            {
              title: "Procedūras",
              services: [
                { name: "Lūpas", price: "130.00 €" },
                { name: "Uzacis", price: "130.00 €" },
                { name: "Skropstu līnija", price: "130.00 €" },
                { name: "Dekoratīvā skropstu līnija ar ēnojumu", price: "130.00 €" },
                { name: "Visu zonu korekcija", price: "90.00 €" },
                { name: "Atjaunošana 1 gada laikā", price: "100.00 €" },
              ]
            }
          ]
        },
        {
          id: "waxing",
          sectionTitle: "5. Vaksācija",
          seoLinks: [
            { text: "Vaksācija vai lāzerepilācija?", url: "/article/waxing-vs-laser", articleId: "waxing-vs-laser" }
          ],
          categories: [
            {
              title: "Zonas",
              services: [
                { name: "Sejas zona", price: "7.00 - 12.00 €" },
                { name: "Paduses", price: "10.00 - 12.00 €" },
                { name: "Rokas", price: "12.00 - 18.00 €" },
                { name: "Kājas līdz ceļiem", price: "15.00 - 20.00 €" },
                { name: "Kājas visā garumā", price: "18.00 - 25.00 €" },
                { name: "Bikini (klasiskais)", price: "14.00 - 18.00 €" },
                { name: "Bikini (dziļais)", price: "25.00 - 30.00 €" },
              ]
            }
          ]
        },
        {
          id: "solarium",
          sectionTitle: "6. Solārijs",
          seoLinks: [
            { text: "Kā pareizi sauļoties solārijā?", url: "/article/solarium-rules", articleId: "solarium-rules" }
          ],
          categories: [
            {
              title: "Apmeklējums / Abonements",
              services: [
                { name: "6 min", price: "4.00 € / 28.00 € (10x)" },
                { name: "9 min", price: "4.50 € / 31.50 € (10x)" },
                { name: "12 min", price: "5.00 € / 35.00 € (10x)" },
                { name: "15 min", price: "5.50 € / 38.50 € (10x)" },
                { name: "18 min", price: "6.00 € / 42.00 € (10x)" },
                { name: "21 min", price: "6.50 € / 45.50 € (10x)" },
                { name: "24 min", price: "7.00 € / 49.00 € (10x)" },
              ]
            }
          ]
        }
      ]
    },
    gallery: {
      title: "Mūsu Darbu Galerija",
      description: "Ieskats mūsu meistaru ikdienas darbā un rezultātos.",
      categories: [],
      showMore: "Parādīt vairāk",
      instagramBtn: "Mūsu Instagram"
    },
    advantages: {
      title: "Mūsu priekšrocības",
      items: [
        "Vairāk nekā 15 gadu pieredze",
        "Mājīga un silta atmosfēra",
        "Bezmaksas privātā stāvvieta klientiem",
        "Pašā Ķengaraga sirdī · pie TC Dole / Mego",
      ],
    },
    faq: {
      title: "Biežie Jautājumi",
      description: "Viss, kas Jums jāzina pirms vizītes — adrese Latgales ielā 264 (bij. Maskavas), tuvējās ielas, transports un cenas.",
      categories: [
        {
          categoryTitle: "Atrašanās vieta un transports",
          items: [
            { question: "Kur tieši Latgales ielā atrodas salons — vai tā ir bijusī Maskavas iela?", answer: "Jā, mūsu salons atrodas Latgales ielā 264 (bijusī Maskavas iela 264), tieši pretī TC Dole un veikalam Mego. Pie mums 2–5 minūšu attālumā ir Rušonu, Prūšu, Malnavas, Aglonas, Višķu un Lokomotīves iela, un klientiem pie ieejas ir bezmaksas privātā stāvvieta." },
            { question: "Kur atrodas frizētava Ķengaragā?", answer: "Frizētava un skaistumkopšanas salons Aneri atrodas pašā Ķengaraga sirdī, Latgales ielā 264 (bij. Maskavas iela) — ērti sasniedzams no Rušonu, Prūšu, Malnavas, Aglonas, Višķu un Lokomotīves ielas, blakus TC Dole un Mego." },
            { question: "Kur atradās restorāns Ščecina?", answer: "Daudzi vietējie iedzīvotāji šo vietu atceras kā bijušo restorānu «Ščecina». Mūsu salons atrodas šajā pašā vēsturiskajā Ķengaraga rajonā (Latgales ielā 264, bij. Maskavas), piedāvājot mūsdienīgus skaistumkopšanas pakalpojumus." },
            { question: "Vai pie salona ir autostāvvieta?", answer: "Jā, tieši pie salona ieejas mūsu klientiem ir pieejama bezmaksas privātā autostāvvieta." },
            { question: "Kā pie Jums nokļūt ar sabiedrisko transportu?", answer: "Tieši pa Latgales ielu (pietura «Rušonu iela») kursē 7. un 14. tramvajs, blakus kursē 15. trolejbuss, kā arī autobusi 15, 18, 31, 45, 49, 60 (pieturas pie Rušonu ielas un TC Dole)." }
          ]
        },
        {
          categoryTitle: "Procedūras un Materiāli",
          items: [
            { question: "Cik maksā bio-ilgviļņi un vai veicat matu botoksu?", answer: "Bio-ilgviļņi mūsu frizētavā maksā 45.00 - 75.00 € atkarībā no matu garuma (ķīmiskie ilgviļņi 35.00 - 65.00 €). Matu atjaunošanai piedāvājam arī keratīna taisnošanu «GLOBAL» (55–110 €) un konsultējam par matu botoksu." },
            { question: "Vai jūs veicat sarežģītas matu krāsošanas?", answer: "Jā, mūsu frizieri Rīgā specializējas Airtouch, Balayage, Šatuš un citās mūsdienīgās tehnikās." },
            { question: "Kādu kosmētiku jūs izmantojat?", answer: "Darbā izmantojam tikai profesionālu un sertificētu kosmētiku (t.sk. Matrix, L'Oreal Professional), lai garantētu noturīgu rezultātu." },
            { question: "Vai solārija lampas ir drošas?", answer: "Mēs regulāri veicam lampu maiņu un apkopi, lai nodrošinātu drošu un efektīvu iedegumu, ievērojot ES normas." }
          ]
        },
        {
          categoryTitle: "Pakalpojumi un Apmaksa",
          items: [
            { question: "Kādas ir frizētavas cenas?", answer: "Mēs saglabājam godīgas cenas ar profesionālu kosmētiku: matu griezumi no 14 € (bērniem 14 €, pensionāriem 14–15 €, vīriešu griezums 16–18 €, sieviešu no 22 €), bio-ilgviļņi 45–75 €." },
            { question: "Vai pie jums var norēķināties ar karti?", answer: "Nē, mēs pieņemam tikai skaidru naudu (Euro)." },
            { question: "Vai piedāvājat dāvanu kartes?", answer: "Jā, pie mums var iegādāties dāvanu kartes par jebkuru summu." },
            { question: "Vai apkalpojat bērnus?", answer: "Protams! Mums ir liela pieredze darbā ar bērniem, sākot no pirmsskolas vecuma. Meistari prot atrast pieeju mazajiem klientiem." },
            { question: "Cik iepriekš jāpiesakās?", answer: "Mēs iesakām pierakstīties 2-3 dienas iepriekš. Zvaniet +371 27580047!" },
            { question: "Cik ilgi turas gēllaka?", answer: "Pareizi uzklāta gēllaka mūsu salonā turas no 3 līdz 4 nedēļām, atkarībā no jūsu nagu augšanas ātruma un ikdienas slodzes." },
            { question: "Kā kopt matus pēc keratīna taisnošanas?", answer: "Pēc procedūras ieteicams lietot bezsulfātu šampūnus un mitrinošas maskas. Mūsu meistari ieteiks labākos profesionālos līdzekļus." },
            { question: "Vai veicat vīriešu pedikīru?", answer: "Jā, mēs piedāvājam profesionālu vīriešu pedikīru, kas ietver pēdu apstrādi, nagu veidošanu un relaksējošu masāžu." },
            { question: "Cik bieži jāveic sejas tīrīšana?", answer: "Atkarībā no ādas tipa, sejas tīrīšanu ieteicams veikt reizi 1-2 mēnešos. Taukainai ādai biežāk, sausai - retāk." },
            { question: "Kas ir Airtouch matu krāsošana?", answer: "Airtouch ir moderna un saudzīga matu krāsošanas tehnika, kas rada dabisku, saulē izbalējušu matu efektu ar plūdenu pāreju." }
          ]
        }
      ]
    },
    terms: {
      title: "Lietošanas Noteikumi",
      content: "Laipni lūdzam salonā Aneri. Veicot pierakstu, Jūs piekrītat mūsu noteikumiem: \n1. Lūdzam ierasties laicīgi. Kavēšanās vairāk par 15 minūtēm var izraisīt vizītes atcelšanu.\n2. Pieraksta atcelšana vēlama vismaz 24 stundas iepriekš.\n3. Salons patur tiesības atteikt pakalpojumu personām, kuras neievēro higiēnas normas vai uzvedas neadekvāti."
    },
    privacy: {
      title: "Privātuma Politika",
      content: "Salons Aneri apstrādā Jūsu datus tikai pieraksta nodrošināšanai: \n1. Mēs apkopojam tikai vārdu un tālruņa numuru.\n2. Jūsu dati netiek nodoti trešajām personām."
    },
    footer: {
      addressLabel: "Adrese",
      phoneLabel: "Zvanīt",
      hoursLabel: "Darba laiks",
      hours: "P.-S.: 09:00 - 20:00 | Sv.: 10:00 - 16:00",
      copyright: "Salons Aneri v2.0. Visas tiesības aizsargātas.",
      quickLinks: "Saites",
      termsLabel: "Noteikumi",
      privacyLabel: "Privātums",
    },
    cookie: {
      text: "Mēs izmantojam sīkdatnes labākai pieredzei.",
      btn: "Labi",
      declineBtn: "Noraidīt",
    },
    articles: getArticlesForLanguage('lv')
  },
  ru: {
    meta: {
      title: "Цены в Кенгарагсе, Рига – Стрижки от 14 €, Маникюр от 20 € | Aneri",
      description: "Полный прайс-лист Salons Aneri (ул. Латгалес 264, бывш. Маскавас): стрижки от 14 €, био-завивка, маникюр гель-лак от 20 €, педикюр, чистка лица у косметолога от 40 € и солярий.",
      keywords: "парикмахерская кенгарагс, парикмахерская Латгалес Маскавас, бывшая улица Маскавас, маникюр, маникюр Рига, чистка лица у косметолога, био-завивка, ботокс волос, солярий Кенгарагс, 7 и 14 трамвай, бесплатная парковка",
    },
    nav: {
      home: "Главная",
      services: "Услуги",
      prices: "Прайс-лист",
      gallery: "Галерея",
      contacts: "Контакты",
      faq: "Вопросы",
      bookBtn: "Запись",
      installApp: "Установить приложение",
    },
    hero: {
      title: "Salons Aneri",
      subText: "Сильная команда мастеров со стажем более 15 лет, профессиональная косметика и уютная атмосфера по честным ценам.",
      cta: "Записаться",
    },
    services: {
      title: "Наши Услуги",
      items: [
        {
          id: "hair",
          title: "Парикмахерские услуги",
          description: "Стрижки, окрашивание и уход для дам, мужчин и детей.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "nails",
          title: "Маникюр и Педикюр",
          description: "Классический и аппаратный маникюр, педикюр, покрытие Gelish.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "cosmetology",
          title: "Косметология и Пилинги",
          description: "Чистка лица, мезотерапия, крио-процедуры и пилинги.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "permanent",
          title: "Перманентный макияж",
          description: "Стойкий макияж для бровей, губ и линии глаз.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "waxing",
          title: "Ваксация",
          description: "Гладкая кожа для всех зон: лицо, руки, ноги, бикини.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "solarium",
          title: "Солярий",
          description: "Просторный солярий Ergoline Open Air для комфортного и ровного загара.",
          longDescription: "",
          keywords: [],
          image: ""
        }
      ],
    },
    prices: {
      title: "Цены на услуги",
      description: "Честные цены на весь спектр услуг красоты в Риге — без платной стоянки и наценок центра.",
      disclaimer: "* Указанные цены являются ориентировочными. Точная стоимость согласовывается с мастером перед началом работы. Расчет только наличными.",
      sections: [
        {
          id: "hair",
          sectionTitle: "1. Парикмахерские услуги",
          seoLinks: [
            { text: "Салон красоты в Кенгарагсе: полный спектр услуг", url: "/ru/article/beauty-salon-kengarags", articleId: "beauty-salon-kengarags" },
            { text: "Как сохранить цвет волос после окрашивания?", url: "/ru/article/haircare", articleId: "haircare" },
            { text: "Причины выпадения волос", url: "/ru/article/hair-loss", articleId: "hair-loss" },
            { text: "Кератин или ботокс для волос?", url: "/ru/article/keratin-vs-botox", articleId: "keratin-vs-botox" }
          ],
          categories: [
            {
              title: "Дамам",
              services: [
                { name: "Стрижка (короткие волосы)", price: "от 22.00 €" },
                { name: "Стрижка (средние волосы)", price: "от 25.00 €" },
                { name: "Стрижка (длинные волосы)", price: "от 28.00 €" },
                { name: "Укладка волос", price: "20.00 - 30.00 €" },
                { name: "Стрижка + Укладка", price: "25.00 - 50.00 €" },
                { name: "Укладка на бигуди", price: "18.00 - 40.00 €" },
                { name: "Вечерняя прическа", price: "30.00 - 50.00 €" },
                { name: "Окрашивание в 1 тон (работа)", price: "22.00 - 40.00 €" },
                { name: "Мелирование на фольгу (работа)", price: "28.00 - 70.00 €" },
                { name: "Мелирование на шапочку (работа)", price: "25.00 - 40.00 €" },
                { name: "Колорирование", price: "30.00 - 90.00 €" },
                { name: "Химическая завивка", price: "35.00 - 65.00 €" },
                { name: "Био-завивка", price: "45.00 - 75.00 €" },
                { name: "Мытье и сушка", price: "12.00 - 18.00 €" },
                { name: "Стрижка челки", price: "3.00 - 7.00 €" },
                { name: "Кератиновое выпрямление 'GLOBAL' (короткие)", price: "55.00 - 65.00 €" },
                { name: "Кератиновое выпрямление 'GLOBAL' (средние)", price: "70.00 - 90.00 €" },
                { name: "Кератиновое выпрямление 'GLOBAL' (длинные)", price: "95.00 - 110.00 €" },
              ]
            },
            {
              title: "Мужчинам",
              services: [
                { name: "Мужская стрижка", price: "16.00 - 18.00 €" },
                { name: "Укладка волос", price: "6.00 - 8.00 €" },
                { name: "Стрижка под ноль", price: "12.00 - 14.00 €" },
                { name: "Стрижка машинкой", price: "14.00 - 16.00 €" },
                { name: "Коррекция бороды", price: "5.00 - 10.00 €" },
              ]
            },
            {
              title: "Пенсионерам (от 65 лет)",
              services: [
                { name: "Стрижка", price: "14.00 - 15.00 €" },
                { name: "Укладка", price: "14.00 - 15.00 €" },
                { name: "Химическая завивка", price: "35.00 - 50.00 €" },
                { name: "Покраска", price: "15.00 - 20.00 €" },
              ]
            },
            {
              title: "Детям",
              services: [
                { name: "Дошкольники", price: "14.00 €" },
                { name: "Школьники (до 16 лет)", price: "15.00 €" },
              ]
            }
          ]
        },
        {
          id: "nails",
          sectionTitle: "2. Маникюр и Педикюр",
          seoLinks: [
            { text: "Секреты идеального маникюра", url: "/ru/article/manicure-tips", articleId: "manicure-tips" },
            { text: "Преимущества аппаратного педикюра", url: "/ru/article/hardware-pedicure", articleId: "hardware-pedicure" },
            { text: "Тренды маникюра в этом сезоне", url: "/ru/article/nail-trends", articleId: "nail-trends" }
          ],
          categories: [
            {
              title: "Маникюр",
              services: [
                { name: "Классический (bez лака)", price: "16.00 €" },
                { name: "Классический (с лаком)", price: "18.00 €" },
                { name: "Мужской маникюр", price: "20.00 €" },
                { name: "Покрытие ногтей лаком", price: "5.00 €" },
                { name: "Классический маникюр + Гель-лак", price: "28.00 €" },
                { name: "Гель-лак (Френч)", price: "30.00 €" },
                { name: "Снятие гель-лака (при новом покрытии)", price: "Бесплатно" },
                { name: "Снятие гель-лака (отдельно)", price: "от 5.00 €" },
                { name: "Реставрация ногтя", price: "3.00 - 5.00 €" },
                { name: "Экспресс-маникюр + Гель-лак", price: "20.00 €" },
                { name: "Покраска ресниц", price: "5.00 €" },
                { name: "Покраска бровей", price: "5.00 €" },
                { name: "Коррекция бровей", price: "5.00 - 7.00 €" },
              ]
            },
            {
              title: "Педикюр",
              services: [
                { name: "Классический педикюр", price: "30.00 - 32.00 €" },
                { name: "Аппаратный педикюр", price: "30.00 - 32.00 €" },
                { name: "Мужской педикюр", price: "35.00 €" },
                { name: "Педикюр + Гель-лак", price: "36.00 €" },
                { name: "Педикюр + Гель-лак (Френч)", price: "38.00 €" },
                { name: "Экспресс-педикюр", price: "24.00 €" },
                { name: "Экспресс-педикюр + Гель-лак", price: "28.00 €" },
                { name: "Экспресс-педикюр + Гель-лак (Френч)", price: "30.00 €" },
              ]
            }
          ]
        },
        {
          id: "cosmetology",
          sectionTitle: "3. Косметология и Пилинги",
          seoLinks: [
            { text: "Зачем нужна чистка лица?", url: "/ru/article/facial-cleansing", articleId: "facial-cleansing" }
          ],
          categories: [
            {
              title: "Косметические процедуры",
              services: [
                { name: "Консультация (15 min)", price: "Бесплатно" },
                { name: "Криомассаж лица (10-15 мин)", price: "от 15.00 €" },
                { name: "Криодеструкция (удаление папиллом)", price: "от 15.00 €" },
                { name: "Лимфодренажный массаж лица (60 мин)", price: "50.00 €" },
                { name: "Чистка лица с УЗ (60 мин)", price: "от 40.00 €" },
                { name: "Механическая чистка + УЗ (90 мин)", price: "от 45.00 €" },
                { name: "Мезотерапия (40 мин)", price: "от 50.00 €" },
                { name: "Прокол ушей (одна серьга)", price: "10.00 €" },
                { name: "Прокол ушей (две серьги)", price: "15.00 €" },
              ]
            },
            {
              title: "Пилинги",
              services: [
                { name: "Миндальный, фитиновый или молочный пилинг (60 min)", price: "от 40.00 €" },
                { name: "Mela Peel (против пигментации)", price: "40.00 €" },
                { name: "Cosmo Peel (омоложение)", price: "50.00 €" },
                { name: "PRX-T33 (2ml)", price: "60.00 €" },
              ]
            }
          ]
        },
        {
          id: "permanent",
          sectionTitle: "4. Перманентный макияж",
          seoLinks: [
            { text: "Уход за перманентным макияжем", url: "/ru/article/permanent-makeup-care", articleId: "permanent-makeup-care" }
          ],
          categories: [
            {
              title: "Процедуры",
              services: [
                { name: "Губы", price: "130.00 €" },
                { name: "Брови", price: "130.00 €" },
                { name: "Линия ресниц (межресничка)", price: "130.00 €" },
                { name: "Декоративная линия ресниц с растушевкой", price: "130.00 €" },
                { name: "Коррекция всех зон", price: "90.00 €" },
                { name: "Обновление в течение 1 года", price: "100.00 €" },
              ]
            }
          ]
        },
        {
          id: "waxing",
          sectionTitle: "5. Ваксация (Депиляция)",
          seoLinks: [
            { text: "Ваксация или лазерная эпиляция?", url: "/ru/article/waxing-vs-laser", articleId: "waxing-vs-laser" }
          ],
          categories: [
            {
              title: "Зоны",
              services: [
                { name: "Зона лица", price: "7.00 - 12.00 €" },
                { name: "Подмышки", price: "10.00 - 12.00 €" },
                { name: "Руки", price: "12.00 - 18.00 €" },
                { name: "Ноги до колен", price: "15.00 - 20.00 €" },
                { name: "Ноги по всей длине", price: "18.00 - 25.00 €" },
                { name: "Бикини (классическое)", price: "14.00 - 18.00 €" },
                { name: "Бикини (глубокое)", price: "25.00 - 30.00 €" },
              ]
            }
          ]
        },
        {
          id: "solarium",
          sectionTitle: "6. Солярий",
          seoLinks: [
            { text: "Как правильно загорать в солярии?", url: "/ru/article/solarium-rules", articleId: "solarium-rules" }
          ],
          categories: [
            {
              title: "Посещение / Абонемент",
              services: [
                { name: "6 мин", price: "4.00 € / 28.00 € (10x)" },
                { name: "9 мин", price: "4.50 € / 31.50 € (10x)" },
                { name: "12 мин", price: "5.00 € / 35.00 € (10x)" },
                { name: "15 мин", price: "5.50 € / 38.50 € (10x)" },
                { name: "18 мин", price: "6.00 € / 42.00 € (10x)" },
                { name: "21 мин", price: "6.50 € / 45.50 € (10x)" },
                { name: "24 мин", price: "7.00 € / 49.00 € (10x)" },
              ]
            }
          ]
        }
      ]
    },
    gallery: {
      title: "Галерея наших работ",
      description: "Взгляните на результаты работы наших мастеров.",
      categories: [],
      showMore: "Показать больше",
      instagramBtn: "Наш Instagram"
    },
    advantages: {
      title: "Наши преимущества",
      items: [
        "Опыт мастеров более 15 лет",
        "Уютная атмосфера и стерильность",
        "Бесплатная парковка прямо у входа",
        "В сердце Кенгарагса · возле ТЦ Dole / Mego"
      ],
    },
    faq: {
      title: "Частые Вопросы",
      description: "Адрес на ул. Латгалес 264 (бывшая ул. Маскавас), соседние улицы Кенгарагса, транспорт и ответы мастеров.",
      categories: [
        {
          categoryTitle: "Локация и транспорт",
          items: [
            { question: "Где на улице Латгалес находится парикмахерская — это бывшая улица Маскавас?", answer: "Да, наш салон и парикмахерская Латгалес / бывшая Маскавас находятся по адресу ул. Латгалес 264 (бывшая ул. Маскавас 264) — напротив ТЦ Dole и Mego, в районе бывшего ресторана «Щецин». В 2–5 минутах от нас проходят улицы Rušonu, Prūšu, Malnavas, Aglonas, Višķu и Lokomotīves, а у входа есть бесплатная парковка." },
            { question: "Где находится парикмахерская в Кенгарагсе?", answer: "Мы находимся на ул. Латгалес 264 (бывш. Маскавас 264) рядом с ТЦ Dole и Mego — удобно для жителей улиц Rušonu, Prūšu, Malnavas, Aglonas, Višķu и Lokomotīves, а также гостей со всей Риги." },
            { question: "Где находился ресторан Щецин?", answer: "Многие местные жители помнят это место как бывший ресторан «Щецин». Наш салон расположен в этом же историческом районе Кенгарагса на ул. Латгалес 264 (бывшая ул. Маскавас 264)." },
            { question: "Есть ли у вас парковка?", answer: "Да, прямо перед входом в салон для наших клиентов есть бесплатная частная парковка." },
            { question: "Как до вас доехать?", answer: "Прямо по ул. Латгалес (остановка «Rušonu iela») ходят трамваи 7 и 14, рядом проходит 15-й троллейбус и автобусы 15, 18, 31, 45, 49, 60 (остановки у ул. Рушону и ТЦ Dole)." }
          ]
        },
        {
          categoryTitle: "Процедуры и Безопасность",
          items: [
            { question: "Сколько стоит био-завивка и делаете ли вы ботокс для волос?", answer: "Био-завивка в нашей парикмахерской стоит 45.00 - 75.00 € в зависимости от длины волос (классическая химическая завивка 35.00 - 65.00 €). Для восстановления волос мы также делаем кератиновое выпрямление GLOBAL (от 55 €) и консультируем по процедурам типа ботокса для волос." },
            { question: "Какие услуги парикмахера вы предлагаете?", answer: "Наш салон предлагает полный спектр услуг парикмахера: от стрижек (женских, мужских, детских) до сложного окрашивания (Airtouch, Balayage), био-завивки и кератинового ухода." },
            { question: "Какую косметику вы используете?", answer: "Мы работаем только с сертифицированной профессиональной косметикой от ведущих брендов (в т.ч. Matrix, L'Oreal Professional), что гарантирует качество и безопасность." },
            { question: "Безопасен ли солярий?", answer: "Мы регулярно меняем лампы и следим за их ресурсом, чтобы загар был эффективным и безопасным в соответствии с нормами ЕС." }
          ]
        },
        {
          categoryTitle: "Услуги и Оплата",
          items: [
            { question: "Можно ли платить картой?", answer: "Нет, мы принимаем только наличные (Euro)." },
            { question: "Есть ли подарочные карты?", answer: "Да, вы можете приобрести подарочную карту на любую сумму. Это отличный подарок для близких!" },
            { question: "Вы стрижете детей?", answer: "Конечно! У нас большой опыт работы с детьми любого возраста. Мастера умеют найти подход даже к самым маленьким." },
            { question: "Делаете ли вы мужской маникюр и педикюр?", answer: "Да, мы предлагаем классический и мужской маникюр (от 16–20 €), покрытие гель-лаком Gelish (от 20 €), а также аппаратный и мужской педикюр (30–35 €)." },
            { question: "Нужно ли записываться заранее?", answer: "Желательно за 2-3 дня, но часто мы можем найти окошко и в день обращения. Звоните +371 27580047!" },
            { question: "Сколько держится гель-лак?", answer: "При правильном нанесении и уходе гель-лак в нашем салоне держится от 3 до 4 недель, сохраняя идеальный блеск." },
            { question: "Как ухаживать за волосами после кератинового выпрямления?", answer: "Важно использовать безсульфатные шампуни и увлажняющие маски. Наши мастера подберут идеальный домашний уход для вашего типа волос." },
            { question: "Как проходит чистка лица у косметолога и сколько она стоит?", answer: "Чистка лица у косметолога в Salons Aneri начинается от 40.00 € (ультразвуковая или комбинированная). Перед процедурой косметолог проводит бесплатную 15-минутную консультацию." },
            { question: "Что такое окрашивание Airtouch?", answer: "Airtouch — это премиальная техника окрашивания, создающая плавный переход и визуальный объем. Идеально подходит для маскировки седины и редкого обновления." },
            { question: "Где сделать недорогой маникюр в Кенгарагсе?", answer: "Салон Aneri предлагает качественный маникюр и педикюр по честным ценам в центре Кенгарагса — на ул. Латгалес 264 (бывшая ул. Маскавас 264)." }
          ]
        }
      ]
    },
    terms: { title: "Правила посещения", content: "Просим приходить вовремя. Опоздание более чем на 15 минут может привести к отмене записи.\nОтмена записи желательна минимум за 24 часа." },
    privacy: { title: "Политика конфиденциальности", content: "Салон Aneri использует ваши данные только для записи. Данные не передаются третьим лицам." },
    footer: {
      addressLabel: "Адрес",
      phoneLabel: "Звонок",
      hoursLabel: "Время работы",
      hours: "Пн-Сб: 09:00 - 20:00 | Вс: 10:00 - 16:00",
      copyright: "Салон Aneri v2.0. Все права защищены.",
      quickLinks: "Ссылки",
      termsLabel: "Правила",
      privacyLabel: "Приватность",
    },
    cookie: { text: "Мы используем куки для вашего удобства.", btn: "ОК", declineBtn: "Отказаться" },
    articles: getArticlesForLanguage('ru')
  },
  en: {
    meta: {
      title: "Riga Price List – Cuts from 14 €, Gelish from 20 € | Aneri",
      description: "Full service price list for Aneri Salon at Latgales iela 264 (ex-Maskavas), Kengarags, Riga: haircuts from 14 €, bio-perm 45–75 €, Gelish from 20 €, waxing Riga from 7 €, facials & solarium.",
      keywords: "hair salon Kengarags, hair salon riga, beauty salon Kengarags, waxing riga, bio-perm Riga, hair botox Riga, Latgales iela 264, former Maskavas iela, manicure Riga, gel polish, pedicure, facial peel, free parking",
    },
    nav: {
      home: "Home",
      services: "Services",
      prices: "Prices",
      gallery: "Gallery",
      contacts: "Contact",
      faq: "FAQ",
      bookBtn: "Call",
      installApp: "Install App",
    },
    hero: {
      title: "Aneri Salon",
      subText: "Experienced beauty masters with 15+ years of craft, trusted professional cosmetics, and warm care at fair prices.",
      cta: "Book Appointment",
    },
    services: {
      title: "Our Services",
      items: [
        {
          id: "hair",
          title: "Hairdressing",
          description: "Haircuts, coloring and styling for ladies, gentlemen and kids.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "nails",
          title: "Manicure & Pedicure",
          description: "Classic and hardware manicure, pedicure, Gelish coating.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "cosmetology",
          title: "Cosmetology & Peels",
          description: "Facial cleansing, mesotherapy, cryo procedures and peels.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "permanent",
          title: "Permanent Makeup",
          description: "Long-lasting makeup for eyebrows, lips and eyelines.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "waxing",
          title: "Waxing",
          description: "Smooth skin for all areas: face, arms, legs, bikini.",
          longDescription: "",
          keywords: [],
          image: ""
        },
        {
          id: "solarium",
          title: "Solarium",
          description: "Ergoline Open Air solarium for a spacious, comfortable tan.",
          longDescription: "",
          keywords: [],
          image: ""
        }
      ],
    },
    prices: {
      title: "Our Pricing",
      description: "Transparent beauty service pricing across Riga with no city-center parking fees or markups.",
      disclaimer: "* Prices are approximate and will be confirmed with the master before service. Cash payments only.",
      sections: [
        {
          id: "hair",
          sectionTitle: "1. Hairdressing Services",
          seoLinks: [
            { text: "Beauty Salon in Kengarags: A Full Range of Services", url: "/en/article/beauty-salon-kengarags", articleId: "beauty-salon-kengarags" },
            { text: "Hair Care After Coloring", url: "/en/article/haircare", articleId: "haircare" },
            { text: "Causes of Hair Loss", url: "/en/article/hair-loss", articleId: "hair-loss" },
            { text: "Keratin vs Hair Botox", url: "/en/article/keratin-vs-botox", articleId: "keratin-vs-botox" }
          ],
          categories: [
            {
              title: "Ladies",
              services: [
                { name: "Haircut (short hair)", price: "from 22.00 €" },
                { name: "Haircut (medium hair)", price: "from 25.00 €" },
                { name: "Haircut (long hair)", price: "from 28.00 €" },
                { name: "Hair styling", price: "20.00 - 30.00 €" },
                { name: "Haircut + Styling", price: "25.00 - 50.00 €" },
                { name: "Evening hairstyle", price: "30.00 - 50.00 €" },
                { name: "Coloring 1 tone (work)", price: "22.00 - 40.00 €" },
                { name: "Highlighting foil (work)", price: "28.00 - 70.00 €" },
                { name: "Perm", price: "35.00 - 65.00 €" },
                { name: "Bio-perm", price: "45.00 - 75.00 €" },
                { name: "Keratin straightening 'GLOBAL'", price: "55.00 - 110.00 €" },
              ]
            },
            {
              title: "Gentlemen",
              services: [
                { name: "Men's haircut", price: "16.00 - 18.00 €" },
                { name: "Machine cut", price: "14.00 - 16.00 €" },
                { name: "Zero cut", price: "12.00 - 14.00 €" },
                { name: "Beard trim & shaping", price: "5.00 - 10.00 €" },
              ]
            },
            {
              title: "Pensioners (65+)",
              services: [
                { name: "Haircut", price: "14.00 - 15.00 €" },
                { name: "Perm", price: "35.00 - 50.00 €" },
              ]
            },
            {
              title: "Kids",
              services: [
                { name: "Preschoolers", price: "14.00 €" },
                { name: "School children (up to 16)", price: "15.00 €" },
              ]
            }
          ]
        },
        {
          id: "nails",
          sectionTitle: "2. Manicure & Pedicure",
          seoLinks: [
            { text: "Secrets to a Long-Lasting Gel Manicure", url: "/en/article/manicure-tips", articleId: "manicure-tips" },
            { text: "Why Choose a Hardware Pedicure?", url: "/en/article/hardware-pedicure", articleId: "hardware-pedicure" },
            { text: "Latest Manicure Trends", url: "/en/article/nail-trends", articleId: "nail-trends" }
          ],
          categories: [
            {
              title: "Manicure",
              services: [
                { name: "Classic (no polish)", price: "16.00 €" },
                { name: "Classic (with polish)", price: "18.00 €" },
                { name: "Men's manicure", price: "20.00 €" },
                { name: "Classic + Gelish", price: "28.00 €" },
                { name: "Gelish (French)", price: "30.00 €" },
                { name: "Gelish removal", price: "from 5.00 €" },
              ]
            },
            {
              title: "Pedicure",
              services: [
                { name: "Classic/Hardware pedicure", price: "30.00 - 32.00 €" },
                { name: "Men's pedicure", price: "35.00 €" },
                { name: "Pedicure + Gelish", price: "36.00 €" },
              ]
            }
          ]
        },
        {
          id: "cosmetology",
          sectionTitle: "3. Cosmetology",
          seoLinks: [
            { text: "Why You Need Facial Cleansing", url: "/en/article/facial-cleansing", articleId: "facial-cleansing" }
          ],
          categories: [
            {
              title: "Procedures",
              services: [
                { name: "Consultation", price: "Free" },
                { name: "Cryomassage", price: "from 15.00 €" },
                { name: "Facial cleansing (US)", price: "from 40.00 €" },
                { name: "Mesotherapy", price: "from 50.00 €" },
                { name: "Ear piercing", price: "10.00 - 15.00 €" },
              ]
            },
            {
              title: "Peels",
              services: [
                { name: "Almond/Lactic peel", price: "from 40.00 €" },
                { name: "PRX-T33", price: "60.00 €" },
              ]
            }
          ]
        },
        {
          id: "permanent",
          sectionTitle: "4. Permanent Makeup",
          seoLinks: [
            { text: "Permanent Makeup Aftercare", url: "/en/article/permanent-makeup-care", articleId: "permanent-makeup-care" }
          ],
          categories: [
            {
              title: "Procedures",
              services: [
                { name: "Lips", price: "130.00 €" },
                { name: "Eyebrows", price: "130.00 €" },
                { name: "Eyeliner", price: "130.00 €" },
                { name: "Correction", price: "90.00 €" },
              ]
            }
          ]
        },
        {
          id: "waxing",
          sectionTitle: "5. Waxing",
          seoLinks: [
            { text: "Waxing vs. Laser Hair Removal", url: "/en/article/waxing-vs-laser", articleId: "waxing-vs-laser" }
          ],
          categories: [
            {
              title: "Zones",
              services: [
                { name: "Face", price: "7.00 - 12.00 €" },
                { name: "Armpits", price: "10.00 - 12.00 €" },
                { name: "Legs (full)", price: "18.00 - 25.00 €" },
                { name: "Bikini (deep)", price: "25.00 - 30.00 €" },
              ]
            }
          ]
        },
        {
          id: "solarium",
          sectionTitle: "6. Solarium",
          seoLinks: [
            { text: "How to Tan Safely in a Solarium", url: "/en/article/solarium-rules", articleId: "solarium-rules" }
          ],
          categories: [
            {
              title: "Visit / Subscription",
              services: [
                { name: "6 min", price: "4.00 €" },
                { name: "12 min", price: "5.00 €" },
                { name: "10x Subscription", price: "-30% discount" },
              ]
            }
          ]
        }
      ]
    },
    gallery: { title: "Our Gallery", description: "", categories: [], showMore: "Show more", instagramBtn: "Our Instagram" },
    advantages: { title: "Why Us?", items: ["Experience > 15 years", "Cozy atmosphere", "Free private entrance parking", "Heart of Kengarags · near TC Dole / Mego"] },
    faq: { 
      title: "FAQ", 
      description: "Everything you need before visiting Latgales iela 264 (formerly Maskavas iela) in Kengarags, Riga.", 
      categories: [
        {
          categoryTitle: "Location & Transport",
          items: [
            { question: "Is Latgales iela 264 the former Maskavas iela?", answer: "Yes, Aneri Salon is located at Latgales iela 264 (formerly Maskavas iela 264), directly across from TC Dole and Mego. We are 2–5 minutes from Rušonu, Prūšu, Malnavas, Aglonas, Višķu, and Lokomotīves streets, with free private entrance parking." },
            { question: "Where is the hair salon in Kengarags?", answer: "We are located right in central Kengarags at Latgales iela 264 (ex-Maskavas) next to Dole shopping center and Mego, serving nearby streets and clients across Riga." },
            { question: "Where was the Szczecin restaurant?", answer: "Many locals remember this area as the former «Szczecin» restaurant. Our salon sits in this same historic neighborhood of Kengarags at Latgales iela 264." },
            { question: "Do you have parking?", answer: "Yes, we have free private parking right in front of the salon for our customers." },
            { question: "How to get to you?", answer: "We are at Latgales iela 264 (near TC Dole and Mego). Take Trams 7 or 14 (Rušonu iela stop), Trolleybus 15, or buses 15, 18, 31, 45, 49, 60." }
          ]
        },
        {
          categoryTitle: "Procedures & Safety",
          items: [
            { question: "Do you offer bio-perm and hair botox or keratin?", answer: "Yes, bio-perm prices are 45.00 - 75.00 € depending on hair length, and GLOBAL keratin straightening starts from 55.00 € alongside consultations comparing keratin and hair botox." },
            { question: "Do you do complex coloring?", answer: "Yes, our masters specialize in Airtouch, Balayage, Shatush. Exact price and time are determined during consultation." },
            { question: "What cosmetics do you use?", answer: "We use only professional certified cosmetics from leading brands (incl. Matrix, L'Oreal Professional)." },
            { question: "Is the solarium safe?", answer: "We regularly change lamps and maintain equipment to ensure safe tanning according to EU standards." }
          ]
        },
        {
          categoryTitle: "Service & Payment",
          items: [
            { question: "Can I pay by card?", answer: "No, we accept cash only (Euro)." },
            { question: "Do you have gift cards?", answer: "Yes, gift cards of any amount are available." },
            { question: "Do you serve children?", answer: "Absolutely! We have great experience with kids of all ages." },
            { question: "Do you do men's manicure?", answer: "Yes, we offer men's manicure, pedicure, and facials." },
            { question: "Do I need to book?", answer: "Booking 2-3 days in advance is recommended, but walk-ins are welcome if we have free slots. Call +371 27580047!" },
            { question: "How long does gel polish last?", answer: "With proper application, our gel polish lasts 3 to 4 weeks, maintaining a perfect shine." },
            { question: "How to care for hair after keratin treatment?", answer: "It is essential to use sulfate-free shampoos and hydrating masks. Our stylists will recommend the best professional products." },
            { question: "Do you offer men's pedicures in Riga?", answer: "Yes, we provide professional men's pedicures, including foot care, nail shaping, and a relaxing massage." },
            { question: "How often should I get a facial cleansing?", answer: "Depending on your skin type, an ultrasonic facial cleansing is recommended every 1-2 months." },
            { question: "What is Airtouch hair coloring?", answer: "Airtouch is a modern, gentle coloring technique that creates a natural, sun-kissed look with a seamless blend." },
            { question: "What are your waxing prices in Riga?", answer: "Waxing in Riga starts from 7.00 € for facial zones, 10–12 € for underarms, 18–25 € for full legs, and 25–30 € for deep bikini." }
          ]
        }
      ] 
    },
    terms: { title: "Terms", content: "Please be on time. Delays over 15 min may lead to cancellation." },
    privacy: { title: "Privacy", content: "We process your data for booking only." },
    footer: {
      addressLabel: "Address",
      phoneLabel: "Call",
      hoursLabel: "Working Hours",
      hours: "Mon-Sat: 09:00-20:00 | Sun: 10:00-16:00",
      copyright: "Aneri Salon. All rights reserved.",
      quickLinks: "Links",
      termsLabel: "Terms",
      privacyLabel: "Privacy",
    },
    cookie: { text: "We use cookies for the best experience.", btn: "Accept", declineBtn: "Decline" },
    articles: getArticlesForLanguage('en')
  },
};
