import { LearningModule } from "@/types/rubric";

export const pythonModules: LearningModule[] = [
  {
    id: "py-mod-01",
    slug: "variables-types",
    order: 1,
    track: "python",
    trackLabel: "Python Əsasları",
    title: "Dəyişənlər və Məlumat Tipləri",
    shortDescription:
      "Obyekt istinad modeli, mutability (dəyişilə bilmə), bərabərlik operatorları və dinamik-güclü tipləmə arxitekturası.",
    longDescription:
      "Python-da dəyişənlərin yaddaşdakı obyektlərə necə bağlandığını, dəyişilə bilən (mutable) və dəyişilməz (immutable) tiplərin davranışını və tip təhlükəsizliyi prinsiplərini dərindən təhlil edin.",
    difficulty: "Başlanğıc",
    estimatedMinutes: 12,
    iconName: "boxes",
    accentVariant: "emerald",
    tags: ["Mutability", "Memory Model", "is vs ==", "Type Hints"],
    questions: [
      {
        id: "vt-q1",
        number: 1,
        title: "Mutable və Immutable Obyektlərin Yaddaş Davranışı",
        prompt:
          "Python-da 'mutable' (dəyişilə bilən) və 'immutable' (dəyişilməz) məlumat tipləri arasındakı əsas fərqi izah edin. Konkret tiplərdən nümunələr gətirin və bir funksiyaya arqument kimi ötürüldükdə yaddaşda (obyekt istinadlarında) nə baş verdiyini açıqlayın.",
        codeContext: `a = [1, 2, 3]\nb = a\nb.append(4)\n\nx = "rubric"\ny = x\ny += "_ai"`,
        expectedFocus: [
          "Mutable vs Immutable tərifləri və nümunələr",
          "Obyekt istinadı (reference / id) davranışı",
          "Yerində dəyişiklik (in-place) vs yeni obyekt yaranması",
        ],
        criteria: [
          {
            id: "vt-q1-c1",
            label: "Tip nümunələri (list/dict/set vs int/str/tuple)",
            keywords: ["list", "dict", "set", "tuple", "str", "int", "siyahı", "kortej"],
            weight: 35,
            strengthNote: "Mutable və immutable tipləri konkret Python strukturları ilə düzgün fərqləndirdiniz.",
            missingNote: "Hansı konkret tiplərin mutable (list, dict, set), hansılarının isə immutable (int, str, tuple) olduğu açıq göstərilməyib.",
            improvementTip: "Cavabda həm dəyişilə bilən (`list`, `dict`, `set`), həm də dəyişilməz (`str`, `int`, `tuple`) tiplərə azı 2 nümunə əlavə edin.",
          },
          {
            id: "vt-q1-c2",
            label: "Yaddaş istinadı və yerində (in-place) dəyişmə",
            keywords: ["yaddaş", "istinad", "reference", "id(", "ünvan", "eyni obyekt", "yeni obyekt", "in-place"],
            weight: 35,
            strengthNote: "Dəyişənlərin yaddaşdakı obyektlərə istinad (reference) saxlamasını və yeni obyekt yaradılması məntiqini dəqiq izah etdiniz.",
            missingNote: "Yaddaşda eyni obyektin yerində dəyişməsi (`id()` sabit qalır) ilə yeni obyektin yaranması arasındakı fərq çatışmır.",
            improvementTip: "İzah edin ki, `b.append(4)` eyni yaddaş ünvanındakı siyahını dəyişir (`a` da təsirlənir), `y += '_ai'` isə yeni `str` obyekti yaradır.",
          },
          {
            id: "vt-q1-c3",
            label: "Funksiya arqumentləri və yan təsirlər (side effects)",
            keywords: ["funksiya", "arqument", "parametr", "side effect", "yan təsir", "copy", "ötürül"],
            weight: 30,
            strengthNote: "Mutable obyektlərin funksiyalara ötürülməsi zamanı yarana biləcək yan təsirləri (side effects) vurğuladınız.",
            missingNote: "Funksiyaya ötürülən mutable obyektin kənar dəyişəni də dəyişdirə bilməsi (side effect) məqamı qeyd olunmayıb.",
            improvementTip: "Funksiyaya `list` ötürüldükdə daxildə edilən `.append()` əməliyyatının çöldəki orijinal siyahıya necə təsir etdiyini qısa kod nümunəsi ilə göstərin.",
          },
        ],
        sampleStrongAnswer:
          "Python-da dəyişənlər dəyərin özünü deyil, yaddaşdakı obyektə olan istinadı (reference) saxlayır. Mutable (dəyişilə bilən) tiplərə `list`, `dict` və `set` daxildir — onların məzmunu yeni yaddaş ünvanı (`id()`) yaratmadan yerində (in-place) dəyişdirilə bilər. Məsələn, `b = a` yazdıqda hər iki dəyişən eyni siyahıya işarə edir və `b.append(4)` həm `a`, həm də `b`-də əks olunur. Immutable (dəyişilməz) tiplərə isə `int`, `str`, `float` və `tuple` aiddir. `y += '_ai'` əməliyyatı mövcud sətri dəyişmir, yaddaşda yeni `str` obyekti yaradır, ona görə `x` dəyişməz qalır. Funksiyaya mutable arqument ötürüldükdə ehtiyatlı olmaq lazımdır, çünki funksiya daxilindəki mutasiya çöldəki orijinal obyektə yan təsir (side effect) göstərir.",
        idealApproachSummary:
          "Güclü cavab həm tip təsnifatını, həm `id()` / istinad modelini, həm də funksiyalarda yaranan yan təsir riskini əhatə etməlidir.",
      },
      {
        id: "vt-q2",
        number: 2,
        title: "`==` və `is` Operatorlarının Texniki Fərqi",
        prompt:
          "Python-da `==` və `is` operatorları nəyi müqayisə edir? Nə üçün `None` yoxlamalarında `x is None` yazılışı tövsiyə olunur və kiçik tam ədədlərdə (`int`) gözlənilməz nəticələr necə yarana bilər?",
        expectedFocus: [
          "Dəyər bərabərliyi (`__eq__`) vs Obyekt eyniliyi (`id`)",
          "`is None` istifadəsinin səbəbi (PEP 8)",
          "Integer caching / interning nüansı",
        ],
        criteria: [
          {
            id: "vt-q2-c1",
            label: "Dəyər (`==`) vs Yaddaş eyniliyi (`is`)",
            keywords: ["dəyər", "value", "eynilik", "identity", "id(", "ünvan", "__eq__"],
            weight: 40,
            strengthNote: "`==` operatorunun dəyər bərabərliyini, `is` operatorunun isə yaddaşdakı obyekt eyniliyini yoxladığını aydın izah etdiniz.",
            missingNote: "`==` (dəyər/məzmun müqayisəsi, `__eq__`) və `is` (`id(a) == id(b)` yaddaş eyniliyi) arasındakı fundamental fərq tam açılmayıb.",
            improvementTip: "`[1, 2] == [1, 2]` ifadəsinin `True`, lakin `[1, 2] is [1, 2]` ifadəsinin iki ayrı siyahı yarandığı üçün `False` qaytardığını nümunə göstərin.",
          },
          {
            id: "vt-q2-c2",
            label: "`None` singleton obyekti və `is None` qaydası",
            keywords: ["none", "singleton", "tək nüsxə", "pep 8", "override", "__eq__"],
            weight: 30,
            strengthNote: "`None`-un singleton olması və `is None` yoxlamasının həm sürətli, həm də təhlükəsiz olduğunu qeyd etdiniz.",
            missingNote: "Nə üçün `x == None` əvəzinə `x is None` yazılmalı olduğu (singleton təbiəti və xüsusi `__eq__` riski) izah edilməyib.",
            improvementTip: "Qeyd edin ki, `None` yaddaşda tək nüsxədir (singleton) və bəzi siniflər `__eq__` metodunu dəyişdirərək `== None` müqayisəsini yanıltdıra bilər.",
          },
          {
            id: "vt-q2-c3",
            label: "CPython integer caching (-5..256) nüansı",
            keywords: ["256", "-5", "cache", "keş", "interning", "cpython", "kiçik ədəd"],
            weight: 30,
            strengthNote: "CPython-un kiçik tam ədədləri (-5 ilə 256 arası) keşləməsi (interning) detalını peşəkar şəkildə vurğuladınız.",
            missingNote: "Kiçik ədədlərin CPython tərəfindən keşlənməsi (-5..256) səbəbindən `is` ilə ədəd müqayisəsinin aldadıcı ola biləcəyi qeyd edilməyib.",
            improvementTip: "Əlavə edin ki, CPython `-5`-dən `256`-ya qədər tam ədədləri əvvəlcədən keşləyir, ona görə ədəd və sətir müqayisəsində heç vaxt `is`-ə güvənmək olmaz.",
          },
        ],
        sampleStrongAnswer:
          "`==` operatoru iki obyektin dəyərlərinin bərabər olub-olmadığını (`__eq__()` metodu vasitəsilə) yoxlayır, `is` operatoru isə hər iki dəyişənin yaddaşda eyni obyektə (`id(a) == id(b)`) işarə edib-etmədiyini müqayisə edir. Məsələn, iki fərqli `[1, 2]` siyahısı üçün `==` `True`, `is` isə `False` qaytarır. `None` Python-da singleton obyektdir (yaddaşda yalnız bir nüsxəsi var) və bəzi obyektlərdə `__eq__` yenidən yazıla biləcəyi üçün `x is None` həm daha sürətli, həm də etibarlıdır. Həmçinin CPython `-5` ilə `256` arasındakı tam ədədləri keşlədiyi (integer interning) üçün `256 is 256` `True`, lakin daha böyük ədədlərdə `False` verə bilər; bu səbəbdən dəyər müqayisəsində həmişə `==` işlədilməlidir.",
        idealApproachSummary:
          "Dəyər vs yaddaş ünvanı fərqini, `None` singleton qaydasını və CPython-un keşləmə davranışını birlikdə göstərin.",
      },
      {
        id: "vt-q3",
        number: 3,
        title: "Dinamik və Güclü Tipləmə (Dynamic & Strong Typing)",
        prompt:
          "Python həm 'dinamik tipli' (dynamically typed), həm də 'güclü tipli' (strongly typed) dil adlandırılır. Bu iki anlayış bir-biri ilə ziddiyyət təşkil edirmi? Həmçinin müasir Python-da `Type Hints` icra vaxtı (runtime) necə davranır?",
        expectedFocus: [
          "Dinamik tipləmə (runtime-da tip müəyyənləşməsi)",
          "Güclü tipləmə (gizli tip çevrilməsinin olmaması)",
          "Type Hints və statik analiz (mypy / IDE)",
        ],
        criteria: [
          {
            id: "vt-q3-c1",
            label: "Dinamik tipləmənin izahı",
            keywords: ["dinamik", "dynamic", "runtime", "icra vaxtı", "dəyişən", "elan"],
            weight: 35,
            strengthNote: "Dinamik tipləmədə tipin dəyişənə deyil, icra vaxtı (runtime) obyektə aid olduğunu düzgün qeyd etdiniz.",
            missingNote: "Dinamik tipləmənin nə demək olduğu (dəyişən elanında tipin bərkidilməməsi, runtime-da təyin olunması) aydın deyil.",
            improvementTip: "İzah edin ki, Python-da `x = 10` yazıb sonra `x = 'salam'` mənimsətmək mümkündür, çünki tip dəyişən adına yox, dəyərə bağlıdır.",
          },
          {
            id: "vt-q3-c2",
            label: "Güclü tipləmənin izahı (`TypeError`)",
            keywords: ["güclü", "strong", "typeerror", "avtomatik çevrilmə", "implicit", "gizli"],
            weight: 35,
            strengthNote: "Güclü tipləmənin uyğunsuz tiplər arasında gizli çevrilməyə icazə verməməsini (`'5' + 3 -> TypeError`) dəqiq göstərdiniz.",
            missingNote: "Güclü tipləmənin mahiyyəti (məsələn, `'5' + 3` yazdıqda gizli çevrilmə əvəzinə `TypeError` atılması) çatışmır.",
            improvementTip: "JavaScript-dən fərqli olaraq Python-un `'5' + 3` əməliyyatında səssiz tip çevirmədiyini və `TypeError` verdiyini nümunə çəkin.",
          },
          {
            id: "vt-q3-c3",
            label: "Type Hints-in runtime təsiri və statik yoxlama",
            keywords: ["type hint", "mypy", "pyright", "statik", "məcburi deyil", "annotations", "ide"],
            weight: 30,
            strengthNote: "Type Hints-in runtime-da məcburi məhdudiyyət yaratmadığını, statik analiz alətləri üçün nəzərdə tutulduğunu bildirdiniz.",
            missingNote: "`Type Hints` (`x: int`) yazılışının Python interpretatoru tərəfindən runtime-da məcburi yoxlanmadığı qeyd edilməyib.",
            improvementTip: "Vurğulayın ki, `def topla(a: int, b: int) -> int:` yalnız IDE, oxunaqlılıq və `mypy`/`pyright` kimi statik yoxlayıcılar üçündür; runtime-da səhv tip ötürülsə Python özü onu bloklamır.",
          },
        ],
        sampleStrongAnswer:
          "Bu iki anlayış ziddiyyət təşkil etmir, fərqli oxları təsvir edir. Dinamik tipləmə o deməkdir ki, dəyişənlərin tipi kompilyasiya zamanı deyil, icra vaxtı (runtime) təyin olunur və eyni dəyişən sonradan başqa tipli obyektə işarə edə bilər (`x = 5`, sonra `x = 'text'`). Güclü tipləmə isə o deməkdir ki, Python uyğunsuz tiplər arasında gizli (implicit) çevrilmə aparmır: məsələn, `'5' + 3` ifadəsi `TypeError` qaytarır, açıq şəkildə `int('5') + 3` yazmaq lazımdır. Müasir Python-da `Type Hints` (`name: str`) runtime zamanı tipləri məcburi bloklamır; onlar kod oxunaqlılığı, IDE tamamlaması və `mypy` və ya `pyright` kimi statik analiz alətləri üçün metadata (`__annotations__`) rolunu oynayır.",
        idealApproachSummary:
          "Dinamik (nə vaxt yoxlanır) və güclü (gizli çevrilmə varmı) fərqini ayırın, sonda Type Hints-in statik təbiətini izah edin.",
      },
    ],
  },
  {
    id: "py-mod-02",
    slug: "control-flow",
    order: 2,
    track: "python",
    trackLabel: "Python Əsasları",
    title: "Şərt Operatorları və Dövrlər",
    shortDescription:
      "Qısa-qapanma (short-circuit) məntiqi, Truthy/Falsy qaydaları, `for-else` konstruksiyası və Pythonic iterasiya.",
    longDescription:
      "Şərt budaqlanmaları və dövr mexanizmlərinin sadəcə sintaksisini deyil, Python interpretatorunun ifadələri hansı ardıcıllıqla qiymətləndirdiyini və idiomatik dövr üsullarını araşdırın.",
    difficulty: "Başlanğıc",
    estimatedMinutes: 14,
    iconName: "git-branch",
    accentVariant: "cyan",
    tags: ["Short-Circuit", "Truthy/Falsy", "for-else", "enumerate & zip"],
    questions: [
      {
        id: "cf-q1",
        number: 1,
        title: "Short-Circuit Qiymətləndirmə və Truthy/Falsy Dəyərlər",
        prompt:
          "Python-da `and` və `or` operatorları niyə sadəcə `True`/`False` deyil, operandların özünü qaytara bilir? 'Short-circuit' (qısa-qapanma) mexanizmini və hansı obyektlərin `Falsy` sayıldığını izah edin.",
        codeContext: `istifadeci_adi = giris_adi or "Qonaq"\nif siyahi and siyahi[0] > 10:\n    print("Uyğundur")`,
        expectedFocus: [
          "Short-circuit (lazımsız sağ tərəfin hesablanmaması)",
          "Operandın özünün qaytarılması davranışı",
          "Falsy dəyərlər siyahısı (`0`, `''`, `[]`, `None` və s.)",
        ],
        criteria: [
          {
            id: "cf-q1-c1",
            label: "Short-circuit (qısa-qapanma) iş prinsipi",
            keywords: ["short-circuit", "qısa-qapanma", "sağ tərəf", "ikinci", "yoxlamır", "dayanır", "indexerror"],
            weight: 40,
            strengthNote: "Sol tərəf nəticəni həll etdikdə sağ tərəfin ümumiyyətlə icra olunmadığını (və bunun xətalardan qoruduğunu) əla izah etdiniz.",
            missingNote: "Qısa-qapanmanın əsas faydası — nəticə soldan bəlli olduqda sağ ifadənin icra edilməməsi (məsələn, `IndexError`-dan qorunma) tam göstərilməyib.",
            improvementTip: "`siyahi and siyahi[0] > 10` nümunəsində `siyahi` boş olduqda ikinci hissənin oxunmadığını və `IndexError` baş vermədiyini qeyd edin.",
          },
          {
            id: "cf-q1-c2",
            label: "`and`/`or` operatorlarının faktiki dəyəri qaytarması",
            keywords: ["operand", "dəyərin özü", "qonaq", "default", "son qiymətləndirilən"],
            weight: 30,
            strengthNote: "`or` və `and` ifadələrinin sırf boolean deyil, nəticəni müəyyən edən operandın özünü qaytardığını vurğuladınız.",
            missingNote: "`a or b` ifadəsinin niyə `True` əvəzinə `a` və ya `b` dəyərinin özünü qaytardığı izah olunmayıb.",
            improvementTip: "İzah edin ki, `x or 'Qonaq'` ifadəsində `x` dolu olarsa `x`-in özü, boş (`''`) olarsa `'Qonaq'` qaytarılır.",
          },
          {
            id: "cf-q1-c3",
            label: "Falsy obyektlərin sadalanması",
            keywords: ["none", "0", "boş", "[]", "{}", "false", "falsy", "__bool__", "__len__"],
            weight: 30,
            strengthNote: "Python-da `Falsy` kimi qiymətləndirilən əsas boş və sıfır dəyərləri düzgün sadaladınız.",
            missingNote: "Python-da hansı standart dəyərlərin `Falsy` hesab edildiyi (`None`, `0`, `''`, `[]`, `{}`) göstərilməyib.",
            improvementTip: "`None`, `False`, `0`, `0.0`, `''`, `[]`, `{}` və `set()` obyektlərinin Falsy olduğunu sadalayın.",
          },
        ],
        sampleStrongAnswer:
          "Python-da `and` və `or` qısa-qapanma (short-circuit) prinsipi ilə işləyir və nəticəni həll edən sonuncu qiymətləndirilmiş operandın özünü qaytarır. `A or B` ifadəsində `A` Truthy-dirsə, `B`-yə baxmadan birbaşa `A` qaytarılır; əks halda `B` qaytarılır (`giris_adi or 'Qonaq'`). `A and B` ifadəsində isə `A` Falsy-dirsə, dərhal `A` qaytarılır və sağ tərəf heç icra olunmur — məsələn, `siyahi` boş olduqda `siyahi[0]` oxunmur və `IndexError` qarşısı alınır. Python-da `None`, `False`, `0`, `0.0`, boş sətir `''`, boş kolleksiyalar (`[]`, `{}`, `()`, `set()`) Falsy, qalan əksər obyektlər isə Truthy sayılır.",
        idealApproachSummary:
          "Həm qoruyucu short-circuit effektini (`IndexError`/`ZeroDivisionError` qarşısını almaq), həm də Falsy tipləri aydın göstərin.",
      },
      {
        id: "cf-q2",
        number: 2,
        title: "`for ... else` Konstruksiyasının Məntiqi",
        prompt:
          "Bir çox proqramçını çaşdıran Python-un `for ... else` (və `while ... else`) sintaksisi necə işləyir? `else` bloku nə vaxt işə düşür, nə vaxt keçilir və hansı praktik ssenaridə bayraq dəyişənini (`found = False`) əvəz edir?",
        expectedFocus: [
          "`break` ilə `else` arasındakı birbaşa əlaqə",
          "Dövr normal bitdikdə `else`-in icrası",
          "Axtarış ssenarisində `found` bayrağının aradan qaldırılması",
        ],
        criteria: [
          {
            id: "cf-q2-c1",
            label: "`break` olmadıqda `else` blokunun işləməsi",
            keywords: ["break", "kəsilmədikdə", "normal bitdikdə", "tamamlandıqda", "no break"],
            weight: 45,
            strengthNote: "`else` blokunun yalnız dövr `break` ilə yarımçıq kəsilmədikdə icra olunduğunu tam dəqiq qeyd etdiniz.",
            missingNote: "`else` blokunun işə düşmə şərti (`break` baş vermədikdə icra olunması) dəqiq izah edilməyib.",
            improvementTip: "Vurğulayın ki, dövrün `else` hissəsini zehində `nobreak` kimi düşünmək olar: `break` işləyərsə `else` ötürülür.",
          },
          {
            id: "cf-q2-c2",
            label: "`found = False` bayrağını əvəz etməsi",
            keywords: ["axtarış", "found", "bayraq", "flag", "sadə ədəd", "tapılmadı"],
            weight: 35,
            strengthNote: "Axtarış alqoritmlərində əlavə `found = False` bayraq dəyişəninə ehtiyacı aradan qaldırmasını praktik göstərdiniz.",
            missingNote: "Bu konstruksiyanın praktik olaraq `found = False` bayrağını necə əvəz etdiyi nümunə ilə göstərilməyib.",
            improvementTip: "Siyahıda element axtarışı və ya sadə ədəd yoxlaması nümunəsi ilə `found` bayrağı olmadan necə təmiz kod yazıldığını göstərin.",
          },
          {
            id: "cf-q2-c3",
            label: "Boş kolleksiya və `return`/xəta davranışı",
            keywords: ["boş", "empty", "return", "exception", "xəta"],
            weight: 20,
            strengthNote: "Boş siyahı üzərində dövrdə və ya `return` zamanı `else` davranışının incəliyini də əhatə etdiniz.",
            missingNote: "Boş siyahı üzərində dövr qurulduqda `break` baş vermədiyi üçün `else` blokunun yenə icra olunacağı detalı yoxdur.",
            improvementTip: "Əlavə edin ki, siyahı boş (`[]`) olduqda belə `break` işləmədiyi üçün `else` bloku dərhal icra olunur.",
          },
        ],
        sampleStrongAnswer:
          "Python-da `for ... else` konstruksiyasında `else` bloku yalnız dövr `break` ifadəsi ilə dayandırılmadan sona qədər normal tamamlandıqda işə düşür (onu `nobreak` kimi düşünmək olar). Əgər dövr daxilində `break`, `return` və ya xəta baş verərsə, `else` bloku icra edilmir. Siyahı boş olsa belə, `break` işləmədiyi üçün `else` bloku çalışır. Bu xüsusiyyət axtarış ssenarilərində əlavə `found = False` bayraq dəyişəni saxlamaq ehtiyacını aradan qaldırır: hədəf tapıldıqda `break` edirik, dövr bitib tapılmadıqda isə birbaşa `else:` daxilində 'Tapılmadı' məntiqini icra edirik.",
        idealApproachSummary:
          "`else` = `no break` qaydasını, axtarış ssenarisində `flag` qənaətini və boş siyahı nüansını qeyd edin.",
      },
      {
        id: "cf-q3",
        number: 3,
        title: "Pythonic İterasiya: `enumerate()` və `zip()`",
        prompt:
          "Nə üçün Python-da `for i in range(len(items)):` yazılışı əksər hallarda anti-pattern sayılır? `enumerate()` və `zip()` funksiyalarının oxunaqlılıq, təhlükəsizlik və paralel iterasiya baxımından üstünlüklərini izah edin.",
        expectedFocus: [
          "`enumerate(items, start=1)` ilə indeks + element əldə etmək",
          "`zip()` ilə paralel iterasiya və `strict=True` qorunması",
          "Oxunaqlılıq və indeks xətalarının azalması",
        ],
        criteria: [
          {
            id: "cf-q3-c1",
            label: "`enumerate()` üstünlüyü və `start` parametri",
            keywords: ["enumerate", "start", "indeks", "index", "unpacking"],
            weight: 40,
            strengthNote: "`enumerate()` ilə həm indeksin, həm də elementin birbaşa açılmasını (unpacking) və `start` parametrini düzgün izah etdiniz.",
            missingNote: "`enumerate()`-in `items[i]` indeks müraciətini necə aradan qaldırdığı və `start` imkanı qeyd edilməyib.",
            improvementTip: "`for idx, val in enumerate(items, start=1):` yazılışının generatorlarla da işlədiyini (`len()` tələb etmədiyini) vurğulayın.",
          },
          {
            id: "cf-q3-c2",
            label: "`zip()` ilə paralel iterasiya və uzunluq fərqi",
            keywords: ["zip", "paralel", "ən qısa", "strict", "ziplongest"],
            weight: 35,
            strengthNote: "`zip()` ilə bir neçə kolleksiyanı eyni vaxtda gəzməyi və fərqli uzunluqlarda davranışı (`strict=True`) qeyd etdiniz.",
            missingNote: "`zip()` funksiyasının paralel siyahıları necə birləşdirdiyi və fərqli uzunluqlu siyahılarda ən qısada dayanması (`strict=True`) çatışmır.",
            improvementTip: "Qeyd edin ki, `zip(a, b)` standart olaraq ən qısa kolleksiyada dayanır; uzunluq uyğunsuzluğunu tutmaq üçün Python 3.10+ `zip(a, b, strict=True)` istifadə edilir.",
          },
          {
            id: "cf-q3-c3",
            label: "Generator/iterator dəstəyi (`len` olmaması)",
            keywords: ["generator", "iterator", "tənbəl", "lazy", "indexerror", "oxunaqlı"],
            weight: 25,
            strengthNote: "`range(len(...))`-dən fərqli olaraq bu alətlərin `len()` olmayan iterator və generatorlarla da işləməsini qeyd etdiniz.",
            missingNote: "`range(len(x))` yanaşmasının generator/iterator obyektlərində `TypeError` verməsi məqamı qeyd olunmayıb.",
            improvementTip: "Əlavə edin ki, fayl axınları və generatorların uzunluğu (`len()`) olmur, lakin `enumerate()` və `zip()` tənbəl (lazy) iterator qaytardığı üçün onlarla problemsiz işləyir.",
          },
        ],
        sampleStrongAnswer:
          "`for i in range(len(items)):` həm əlavə `items[i]` indeks müraciəti yaradır, həm də `len()` dəstəkləməyən generator və fayl iteratorları ilə işləmir (`TypeError`). Onun əvəzinə `for idx, item in enumerate(items, start=1):` birbaşa həm indeksi, həm də dəyəri təmiz unpacking ilə verir. İki və daha çox kolleksiya üzərində paralel dövr üçün isə `zip(adlar, ballar)` indeks xətalarını (`IndexError`) aradan qaldırır və tənbəl (lazy) iterator qaytarır. Standart `zip()` ən qısa siyahıda dayanır; əgər uzunluqların eyni olması şərtdirsə, `zip(a, b, strict=True)` istifadə edərək gizli məlumat itkisinin qarşısını almaq olar.",
        idealApproachSummary:
          "İndeks müraciətinin aradan qalxması, generator uyğunluğu və `zip(..., strict=True)` təhlükəsizliyini vurğulayın.",
      },
    ],
  },
  {
    id: "py-mod-03",
    slug: "functions-scope",
    order: 3,
    track: "python",
    trackLabel: "Python Əsasları",
    title: "Funksiyalar və Görünmə Sahəsi",
    shortDescription:
      "Default arqument tələsi, LEGB ad axtarışı qaydası, closure-lar və çevik `*args / **kwargs` imzaları.",
    longDescription:
      "Python funksiyalarının birinci dərəcəli obyekt (first-class object) kimi necə yaradıldığını, default parametrlərin nə vaxt hesablandığını və LEGB görünmə sahəsi iyerarxiyasını mənimsəyin.",
    difficulty: "Başlanğıc",
    estimatedMinutes: 15,
    iconName: "function-square",
    accentVariant: "emerald",
    tags: ["Default Args", "LEGB Scope", "Closures", "*args & **kwargs"],
    questions: [
      {
        id: "fs-q1",
        number: 1,
        title: "Mutable Default Arqument Tələsi",
        prompt:
          "Aşağıdakı funksiyanı bir neçə dəfə ardıcıl çağırdıqda hansı gözlənilməz davranış baş verir? Səbəbini Python-un funksiya tərifini nə vaxt qiymətləndirməsi ilə əlaqələndirin və düzgün Pythonic həllini yazın.",
        codeContext: `def log_elave_et(mesaj, tarixce=[]):\n    tarixce.append(mesaj)\n    return tarixce`,
        expectedFocus: [
          "Default dəyərin yalnız `def` anında 1 dəfə yaradılması",
          "Çağırışlar arasında eyni siyahının paylaşılması",
          "`None` sentinel dəyəri ilə düzgün həll",
        ],
        criteria: [
          {
            id: "fs-q1-c1",
            label: "Default arqumentin `def` zamanı bir dəfə hesablanması",
            keywords: ["bir dəfə", "def", "təyin edilərkən", "yaradılarkən", "çağırılarkən deyil", "__defaults__"],
            weight: 40,
            strengthNote: "Default arqumentin hər funksiya çağırışında deyil, funksiya `def` ilə təyin edilən anda yalnız bir dəfə yaradıldığını dəqiq bildirdiniz.",
            missingNote: "Problemin kök səbəbi — `[]` siyahısının funksiya hər çağırılanda deyil, `def` sətiri oxunanda yalnız bir dəfə yaradılması izah olunmayıb.",
            improvementTip: "Qeyd edin ki, Python funksiyanı təyin edərkən default obyekti funksiyanın `__defaults__` atributunda saxlayır.",
          },
          {
            id: "fs-q1-c2",
            label: "Əvvəlki çağırışların nəticələrinin yığılması",
            keywords: ["paylaşılır", "yığılır", "əvvəlki", "eyni siyahı", "qalır"],
            weight: 25,
            strengthNote: "Növbəti çağırışlarda siyahının sıfırlanmaq əvəzinə əvvəlki elementləri özündə saxladığını aydın təsvir etdiniz.",
            missingNote: "Ardıcıl çağırışlarda hansı konkret nəticənin çıxacağı (köhnə mesajların siyahıda qalması) göstərilməyib.",
            improvementTip: "Birinci çağırışın `['A']`, ikinci çağırışın isə `['A', 'B']` qaytaracağını konkret nümunə ilə göstərin.",
          },
          {
            id: "fs-q1-c3",
            label: "`tarixce=None` ilə düzgün həll",
            keywords: ["none", "is none", "tarixce = []", "tarixce=none"],
            weight: 35,
            strengthNote: "`None` default dəyəri və `if tarixce is None: tarixce = []` şablonu ilə standart həlli təqdim etdiniz.",
            missingNote: "Problemin standart həlli olan `tarixce=None` və daxildə `if tarixce is None:` yoxlaması yazılmayıb.",
            improvementTip: "İmzanı `def log_elave_et(mesaj, tarixce=None):` edib funksiya daxilində `if tarixce is None: tarixce = []` yazmağı göstərin.",
          },
        ],
        sampleStrongAnswer:
          "Python-da default arqument dəyərləri funksiya hər dəfə çağırılanda deyil, `def` ifadəsi icra olunarkən yalnız bir dəfə yaradılır və funksiyanın `__defaults__` atributunda saxlanılır. Buna görə `tarixce=[]` yazdıqda bütün çağırışlar yaddaşdakı eyni siyahını paylaşır: birinci çağırış `['xəta1']`, ikinci çağırış isə gözlənilmədən `['xəta1', 'xəta2']` qaytarır. Düzgün Pythonic həll immutable `None` istifadə etməkdir:\n\n```python\ndef log_elave_et(mesaj, tarixce=None):\n    if tarixce is None:\n        tarixce = []\n    tarixce.append(mesaj)\n    return tarixce\n```",
        idealApproachSummary:
          "`def` anında bir dəfə qiymətləndirmə səbəbini açıqlayın və `None` yoxlamalı təmiz kodu göstərin.",
      },
      {
        id: "fs-q2",
        number: 2,
        title: "LEGB Qaydası və `nonlocal` vs `global`",
        prompt:
          "Python dəyişən adını axtararkən istifadə etdiyi `LEGB` qaydasının hər bir pilləsini açıqlayın. İç-içə funksiyalarda (nested functions) xarici dəyişəni oxumaqla ona yeni dəyər mənimsətmək nə üçün fərqli davranır (`UnboundLocalError`) və `nonlocal` nə iş görür?",
        expectedFocus: [
          "Local, Enclosing, Global, Built-in ardıcıllığı",
          "`UnboundLocalError` yaranma səbəbi",
          "`nonlocal` və `global` fərqi",
        ],
        criteria: [
          {
            id: "fs-q2-c1",
            label: "LEGB pillələrinin tam açılışı",
            keywords: ["local", "enclosing", "global", "built-in", "builtin"],
            weight: 35,
            strengthNote: "LEGB iyerarxiyasının dörd mərhələsini (Local, Enclosing, Global, Built-in) düzgün ardıcıllıqla izah etdiniz.",
            missingNote: "LEGB qısaltmasının bütün mərhələləri (Local -> Enclosing -> Global -> Built-in) tam açıqlanmayıb.",
            improvementTip: "Hər hərfin mənasını ardıcıl sadalayın: Local (cari funksiya), Enclosing (əhatə edən xarici funksiya), Global (modul səviyyəsi), Built-in (`len`, `print` və s.).",
          },
          {
            id: "fs-q2-c2",
            label: "Mənimsətmə zamanı `UnboundLocalError`",
            keywords: ["unboundlocalerror", "mənimsət", "assign", " += ", "lokal sayır"],
            weight: 35,
            strengthNote: "Funksiya daxilində dəyişənə mənimsətmə olduqda Python-un onu avtomatik lokal dəyişən kimi qeydə almasını və `UnboundLocalError` səbəbini izah etdiniz.",
            missingNote: "Xarici dəyişəni sadəcə oxumağın işlədiyi halda, `say += 1` yazdıqda niyə `UnboundLocalError` çıxdığı izah edilməyib.",
            improvementTip: "İzah edin ki, funksiya daxilində `x = ...` və ya `x += 1` varsa, kompilyasiya mərhələsində `x` lokal dəyişən sayılır.",
          },
          {
            id: "fs-q2-c3",
            label: "`nonlocal` və `global` açar sözlərinin fərqi",
            keywords: ["nonlocal", "global", "closure", "əhatə edən"],
            weight: 30,
            strengthNote: "`nonlocal`-ın əhatə edən funksiyadakı (Enclosing), `global`-ın isə modul səviyyəsindəki dəyişəni hədəflədiyini dəqiq fərqləndirdiniz.",
            missingNote: "`nonlocal` ilə `global` açar sözlərinin hansı görünmə sahəsinə təsir etdiyi müqayisə olunmayıb.",
            improvementTip: "`nonlocal` açar sözünün closure-larda Enclosing sahəni, `global`-ın isə modul səviyyəsini dəyişmək üçün istifadə edildiyini vurğulayın.",
          },
        ],
        sampleStrongAnswer:
          "Python dəyişən adlarını `LEGB` ardıcıllığı ilə axtarır: **Local** (cari funksiyanın daxili), **Enclosing** (iç-içə funksiyalarda əhatə edən xarici funksiya), **Global** (cari modul/fayl səviyyəsi) və **Built-in** (`len`, `range`, `Exception` kimi daxili adlar). Xarici dəyişəni sadəcə oxumaq problemsizdir, lakin daxili funksiyada `count += 1` kimi mənimsətmə yazdıqda Python həmin dəyişəni avtomatik Local hesab edir və hələ dəyəri olmadığı üçün `UnboundLocalError` atır. Əgər hədəf Enclosing funksiyadakı dəyişəndirsə (məsələn, closure sayğacında) `nonlocal count`, modul səviyyəsindəki dəyişəndirsə `global count` bəyan edilməlidir.",
        idealApproachSummary:
          "LEGB dördlüyünü sadalayın, `count += 1` zamanı `UnboundLocalError` səbəbini və `nonlocal` həllini göstərin.",
      },
      {
        id: "fs-q3",
        number: 3,
        title: "`*args`, `**kwargs` və Unpacking Mexanizmi",
        prompt:
          "Funksiya imzasında `*args` və `**kwargs` parametrləri məlumatı hansı məlumat tiplərində toplayır? Funksiya çağırışında (`func(*siyahi, **luget)`) ulduz operatorlarının rolu nədir və parametrlərin düzgün düzülüş sırası necə olmalıdır?",
        expectedFocus: [
          "`*args` -> `tuple`, `**kwargs` -> `dict`",
          "Tərifdə toplama (packing) vs çağırışda açma (unpacking)",
          "Parametrlərin sintaktik sırası və keyword-only arqumentlər",
        ],
        criteria: [
          {
            id: "fs-q3-c1",
            label: "Toplanan məlumat tipləri (`tuple` və `dict`)",
            keywords: ["tuple", "dict", "kortej", "lüğət", "mövqeli", "positional", "keyword"],
            weight: 40,
            strengthNote: "`*args`-ın mövqeli arqumentləri `tuple`, `**kwargs`-ın isə adlı arqumentləri `dict` kimi topladığını dəqiq qeyd etdiniz.",
            missingNote: "`*args`-ın `tuple`, `**kwargs`-ın isə `dict` tipində obyekt yaratdığı açıq göstərilməyib.",
            improvementTip: "Açıq qeyd edin: funksiya daxilində `type(args)` `tuple`, `type(kwargs)` isə `dict` olur.",
          },
          {
            id: "fs-q3-c2",
            label: "Çağırış zamanı açılış (Unpacking)",
            keywords: ["unpack", "açma", "çağırış", "ötürmək", "dekorator", "wrapper"],
            weight: 30,
            strengthNote: "Ulduz operatorlarının funksiya çağırışında kolleksiyaları ayrı-ayrı arqumentlərə açmaq (unpacking) funksiyasını izah etdiniz.",
            missingNote: "Funksiya çağırılarkən `*list` və `**dict` yazılışının elementləri necə açdığı (unpacking) izah olunmayıb.",
            improvementTip: "Tərifdə packing (toplama), çağırışda isə `f(*[1, 2], **{'a': 3})` şəklində unpacking (açma) baş verdiyini müqayisə edin.",
          },
          {
            id: "fs-q3-c3",
            label: "Parametr sırası və keyword-only (`*`) üstünlüyü",
            keywords: ["sıra", "ardıcıllıq", "keyword-only", "sonra", "əvvəl"],
            weight: 30,
            strengthNote: "Funksiya imzasında parametrlərin düzgün düzülüş qaydasını və keyword-only arqumentləri qeyd etdiniz.",
            missingNote: "İmzada parametrlərin məcburi sırası (`adi -> *args -> keyword-only -> **kwargs`) qeyd edilməyib.",
            improvementTip: "Düzgün sıranı göstərin: `def f(pos, *args, kw_only=True, **kwargs):`.",
          },
        ],
        sampleStrongAnswer:
          "Funksiya tərifində `*args` istənilən sayda əlavə mövqeli (positional) arqumenti bir `tuple` daxilində toplayır, `**kwargs` isə adlı (keyword) arqumentləri `dict` (lüğət) olaraq yığır. Funksiya çağırışında isə əks proses — unpacking (açılma) baş verir: `func(*siyahi)` siyahı elementlərini ayrı-ayrı mövqeli arqumentlər kimi, `func(**ayarlar)` isə lüğət cütlərini adlı arqumentlər kimi ötürür (bu xüsusilə dekoratorlarda çox vacibdir). İmza sırası həmişə `standart_parametrlər -> *args -> keyword_only_parametrlər -> **kwargs` şəklində olmalıdır.",
        idealApproachSummary:
          "`tuple`/`dict` tiplərini, packing vs unpacking fərqini və imzadakı parametr ardıcıllığını qeyd edin.",
      },
    ],
  },
  {
    id: "py-mod-04",
    slug: "data-structures",
    order: 4,
    track: "python",
    trackLabel: "Python Arxitekturası",
    title: "Verilənlər Strukturları",
    shortDescription:
      "Hash cədvəlləri (`dict`/`set`), `O(1)` axtarış mürəkkəbliyi, shallow vs deep copy və `deque` performansı.",
    longDescription:
      "Python-un daxili kolleksiyalarının alqoritmik zaman mürəkkəbliyini (Big-O), yaddaş kopyalama dərinliyini və doğru məsələ üçün doğru verilənlər strukturunu seçməyi öyrənin.",
    difficulty: "Orta",
    estimatedMinutes: 16,
    iconName: "database",
    accentVariant: "cyan",
    tags: ["Hash Tables", "Big-O", "Shallow vs Deep Copy", "collections.deque"],
    questions: [
      {
        id: "ds-q1",
        number: 1,
        title: "`dict` və `set`-də Hash Table Mexanizmi",
        prompt:
          "Nə üçün Python-da `set` və ya `dict` daxilində element axtarışı (`x in my_set`) orta hesabla `O(1)`, `list` daxilində isə `O(n)` vaxt aparır? Həmçinin niyə `list` lüğət açarı (`dict key`) ola bilməz, amma `tuple` (bəzi şərtlərlə) ola bilər?",
        expectedFocus: [
          "Hash funksiyası (`__hash__`) və `O(1)` indeks hesablama",
          "Hashable olmaq şərti və mutability əlaqəsi",
          "İçində `list` olan `tuple` istisnası",
        ],
        criteria: [
          {
            id: "ds-q1-c1",
            label: "Hash cədvəli və `O(1)` vs `O(n)` fərqi",
            keywords: ["hash", "o(1)", "o(n)", "cədvəl", "table", "__hash__", "xətti"],
            weight: 40,
            strengthNote: "Hash cədvəlinin birbaşa yaddaş yuvasını hesablayaraq `O(1)` axtarış təmin etməsini `list`-in `O(n)` xətti axtarışı ilə düzgün müqayisə etdiniz.",
            missingNote: "`dict`/`set`-in daxildə hash cədvəli işlətməsi və `O(1)` vs `O(n)` zaman mürəkkəbliyi fərqi izah edilməyib.",
            improvementTip: "`list`-in elementləri əvvəldən sona tək-tək (`O(n)`) yoxladığını, `set`/`dict`-in isə `hash(x)` ilə birbaşa yuvanı (`O(1)`) tapdığını izah edin.",
          },
          {
            id: "ds-q1-c2",
            label: "Açarların immutable / hashable olması zərurəti",
            keywords: ["immutable", "hashable", "dəyişməz", "typeerror", "unhashable", "sabit"],
            weight: 35,
            strengthNote: "Obyekt dəyişərsə hash dəyərinin pozulacağını və bu səbəbdən `list`-in `unhashable` olduğunu dəqiq izah etdiniz.",
            missingNote: "`list` dəyişilə bilən olduğu üçün hash dəyərinin sabit qala bilməyəcəyi (`TypeError: unhashable type: 'list'`) qeyd olunmayıb.",
            improvementTip: "İzah edin ki, açar sonradan dəyişsəydi, hash dəyəri dəyişər və obyekt lüğət daxilində itərdi.",
          },
          {
            id: "ds-q1-c3",
            label: "`tuple`-ın yalnız immutable elementlərlə hashable olması",
            keywords: ["tuple", "içində", "daxilində", "elementləri", "([1, 2]"],
            weight: 25,
            strengthNote: "`tuple`-ın yalnız daxilindəki bütün elementlər də hashable olduqda açar ola biləcəyi incəliyini qeyd etdiniz.",
            missingNote: "Daxilində `list` saxlayan `tuple`-ın (`(1, [2, 3])`) da açar ola bilməyəcəyi şərti unudulub.",
            improvementTip: "Qeyd edin ki, `(1, 2)` açar ola bilər, lakin `(1, [2, 3])` daxilində mutable `list` olduğu üçün yenə `TypeError` verəcək.",
          },
        ],
        sampleStrongAnswer:
          "`list` daxilində `x in my_list` əməliyyatı elementləri sıfırıncı indeksdən başlayaraq xətti şəkildə müqayisə edir, yəni mürəkkəbliyi `O(n)`-dir. `dict` və `set` isə daxildə **hash table** (heş cədvəli) istifadə edir: obyektin `__hash__()` dəyəri hesablanır və birbaşa uyğun yaddaş yuvasına (bucket) müraciət edilir, bu da orta hesabla `O(1)` sürət verir. Lüğət açarının heş dəyəri ömrü boyu sabit qalmalıdır; `list` mutable olduğu üçün məzmunu dəyişdikdə heş cədvəlindəki yeri pozulardı (`TypeError: unhashable type: 'list'`). `tuple` isə yalnız öz daxilindəki bütün elementlər də hashable/immutable olduqda (məsələn `(1, 'a')`) açar kimi işlədilə bilər; `(1, [2, 3])` yenə unhashable sayılır.",
        idealApproachSummary:
          "`O(1)` hash bucket mexanizmini, mutability-nin hash sabitliyini pozmasını və iç-içə `tuple` şərtini birlikdə göstərin.",
      },
      {
        id: "ds-q2",
        number: 2,
        title: "Shallow Copy və Deep Copy Fərqi",
        prompt:
          "İç-içə siyahılar (`matrix = [[1, 2], [3, 4]]`) üzərində `matrix.copy()` (səthi kopya) ilə `copy.deepcopy(matrix)` (dərin kopya) arasındakı fərqi izah edin. Hansı əməliyyatda orijinal siyahı dəyişməz qalır, hansında isə gözlənilmədən dəyişir?",
        expectedFocus: [
          "Üst qatın yeni olması vs daxili obyekt istinadlarının paylaşılması",
          "`copy.deepcopy()` rekursiv kopyalama davranışı",
          "Performans və yaddaş xərci",
        ],
        criteria: [
          {
            id: "ds-q2-c1",
            label: "Shallow copy-də daxili istinadların paylaşılması",
            keywords: ["shallow", "səthi", "daxili", "iç-içə", "nested", "istinad", "reference"],
            weight: 45,
            strengthNote: "Səthi kopyanın yalnız xarici qabığı yenilədiyini, daxildəki alt-siyahıların isə eyni istinadları paylaşdığını dəqiq izah etdiniz.",
            missingNote: "Shallow copy zamanı xarici siyahı yeni olsa da, `matrix[0]` alt-siyahısının hələ də eyni obyektə işarə etdiyi tam açılmayıb.",
            improvementTip: "Göstərin ki, `b = matrix.copy()` etdikdən sonra `b.append([5, 6])` orijinala təsir etmir, lakin `b[0][0] = 99` orijinal `matrix`-i də dəyişir!",
          },
          {
            id: "ds-q2-c2",
            label: "`copy.deepcopy()` tam müstəqilliyi",
            keywords: ["deepcopy", "dərin", "rekursiv", "tam müstəqil", "copy modulu"],
            weight: 35,
            strengthNote: "`copy.deepcopy()`-nin bütün alt səviyyələri rekursiv kopyalayaraq tam müstəqil struktur yaratdığını bildirdiniz.",
            missingNote: "`copy` modulundakı `deepcopy()` funksiyasının rekursiv şəkildə bütün daxili obyektləri yenidən yaratdığı qeyd olunmayıb.",
            improvementTip: "`import copy; b = copy.deepcopy(matrix)` ilə bütün dərinliklərdəki mutable obyektlərin müstəqil klonlandığını qeyd edin.",
          },
          {
            id: "ds-q2-c3",
            label: "Performans / yaddaş müqayisəsi",
            keywords: ["yaddaş", "sürət", "performans", "ağır", "dövrü", "memo"],
            weight: 20,
            strengthNote: "`deepcopy`-nin yaddaş və zaman baxımından daha bahalı əməliyyat olduğunu nəzərə aldınız.",
            missingNote: "`deepcopy`-nin böyük obyekt qraflarında performans və yaddaş baxımından daha ağır olması qeyd edilməyib.",
            improvementTip: "Əlavə edin ki, yalnız birqatlı sadə siyahılarda `.copy()` və ya `[:]` daha sürətli və kifayətdir; `deepcopy` yalnız iç-içə mutable strukturlarda lazımdır.",
          },
        ],
        sampleStrongAnswer:
          "Shallow copy (`matrix.copy()`, `list(matrix)` və ya `matrix[:]`) yalnız ən üst səviyyədə yeni siyahı konteyneri yaradır, lakin onun içindəki elementlərin istinadlarını olduğu kimi kopyalayır. Buna görə `kopya.append([5, 6])` orijinal `matrix`-ə təsir etməsə də, daxili siyahını dəyişmək (`kopya[0][0] = 99`) həm `kopya`, həm də `matrix`-də dəyişiklik yaradır. `copy.deepcopy(matrix)` isə bütün iç-içə obyektləri rekursiv şəkildə klonlayır və tam müstəqil kopya yaradır. Lakin `deepcopy` daha çox CPU və yaddaş sərf etdiyi üçün yalnız həqiqətən iç-içə mutable obyektlər olduqda istifadə edilməlidir.",
        idealApproachSummary:
          "`b.append(...)` ilə `b[0][0] = ...` fərqini müqayisə edin, `copy.deepcopy` həllini və performans xərcini göstərin.",
      },
      {
        id: "ds-q3",
        number: 3,
        title: "Növbə (Queue) Üçün `list` vs `collections.deque`",
        prompt:
          "FIFO (First-In, First-Out) növbəsi qurarkən `my_list.pop(0)` və `my_list.insert(0, x)` istifadə etmək böyük verilənlərdə niyə ciddi performans darboğazı yaradır? `collections.deque` bunu daxildə necə həll edir?",
        expectedFocus: [
          "Dinamik massivdə (`list`) elementlərin sürüşdürülməsi (`O(n)`)",
          "`deque` ikitərəfli əlaqəli blok strukturu və `O(1)` `popleft`/`appendleft`",
          "Təsadüfi indeksə müraciət (`d[k]`) fərqi",
        ],
        criteria: [
          {
            id: "ds-q3-c1",
            label: "`list.pop(0)` zamanı `O(n)` sürüşdürmə xərci",
            keywords: ["o(n)", "sürüşdür", "shift", "pop(0)", "insert(0", "massiv", "array"],
            weight: 40,
            strengthNote: "Python `list`-inin dinamik massiv olduğu üçün əvvəldən element siləndə qalan bütün elementlərin yaddaşda sürüşdürüldüyünü (`O(n)`) dəqiq izah etdiniz.",
            missingNote: "`list.pop(0)` əməliyyatının qalan bütün elementləri bir addım sola sürüşdürdüyü üçün `O(n)` vaxt apardığı qeyd edilməyib.",
            improvementTip: "İzah edin ki, 1 milyon elementli siyahıda `pop(0)` etmək 999,999 istinadın yaddaşda yerini dəyişdirir.",
          },
          {
            id: "ds-q3-c2",
            label: "`deque` ilə hər iki ucdan `O(1)` əməliyyat",
            keywords: ["deque", "popleft", "appendleft", "o(1)", "ikitərəfli", "doubly"],
            weight: 40,
            strengthNote: "`collections.deque`-nin `popleft()` və `appendleft()` ilə hər iki ucdan sabit `O(1)` vaxtda işlədiyini göstərdiniz.",
            missingNote: "`collections.deque` strukturunun `popleft()` və `appendleft()` metodları ilə `O(1)` performans verdiyi göstərilməyib.",
            improvementTip: "`from collections import deque` ilə `q.append(x)` və `q.popleft()` cütünün BFS və növbələr üçün standart olduğunu qeyd edin.",
          },
          {
            id: "ds-q3-c3",
            label: "Orta indekslərə müraciət və `maxlen` üstünlüyü",
            keywords: ["orta", "indeks", "maxlen", "random access"],
            weight: 20,
            strengthNote: "`list`-in ortadakı indeksə `O(1)` müraciət üstünlüyünü və ya `deque(maxlen=...)` xüsusiyyətini də əlavə etdiniz.",
            missingNote: "`deque`-nin ortadakı elementlərə indeks müraciətində (`d[i]`) `list` qədər sürətli olmaması müqayisəsi çatışmır.",
            improvementTip: "Müqayisəni tamamlamaq üçün qeyd edin ki, ortadakı indeksə müraciətdə `list` `O(1)`, `deque` isə `O(n)`-dir; həmçinin `deque(maxlen=N)` son N elementi saxlamaq üçün əladır.",
          },
        ],
        sampleStrongAnswer:
          "Python-da `list` yaddaşda bitişik dinamik massiv (dynamic array) kimi saxlanılır. Sona əlavə/silmə (`append`/`pop()`) `O(1)` olsa da, əvvəldən `pop(0)` və ya `insert(0, x)` etdikdə qalan bütün elementlər yaddaşda bir mövqe sürüşdürülməlidir ki, bu da `O(n)` mürəkkəblik yaradır. `collections.deque` (double-ended queue) isə ikitərəfli əlaqəli yaddaş blokları üzərində qurulub, buna görə həm `appendleft()`, həm də `popleft()` əməliyyatlarını sabit `O(1)` vaxtda icra edir. Əvəzində ortadakı ixtiyari indeksə müraciətdə (`d[5000]`) `list` `O(1)` ilə daha sürətlidir.",
        idealApproachSummary:
          "Dinamik massivdə `O(n)` sürüşmə problemini, `deque.popleft()`-in `O(1)` üstünlüyünü və ortadakı indeks trade-off-unu izah edin.",
      },
    ],
  },
  {
    id: "py-mod-05",
    slug: "oop-python",
    order: 5,
    track: "python",
    trackLabel: "Python Arxitekturası",
    title: "Obyekt Yönümlü Proqramlaşdırma",
    shortDescription:
      "Sinif və nümunə atributları, `@classmethod` vs `@staticmethod`, dunder metodlar və `@dataclass` dizaynı.",
    longDescription:
      "Python-un obyekt modelini, metod növlərini, xüsusi (magic/dunder) metodlarla Python protokollarına inteqrasiyanı və müasir veri siniflərini dərindən araşdırın.",
    difficulty: "Orta",
    estimatedMinutes: 18,
    iconName: "layers",
    accentVariant: "emerald",
    tags: ["Class vs Instance", "@classmethod", "Dunder Methods", "@dataclass"],
    questions: [
      {
        id: "oop-q1",
        number: 1,
        title: "Class Attribute və Instance Attribute Fərqi",
        prompt:
          "Sinif dəyişəni (`class attribute`) ilə nümunə dəyişəni (`instance attribute` — `self.x`) arasındakı fərqi izah edin. Sinif səviyyəsində mutable atribut (məsələn `icazeler = []`) təyin etdikdə bütün obyekt nümunələri arasında hansı təhlükə yaranır?",
        expectedFocus: [
          "Paylaşılan sinif dəyişəni vs fərdi `self` dəyişəni",
          "Atribut axtarış sırası (`obj.__dict__` -> `Class.__dict__`)",
          "Sinif səviyyəli mutable siyahı təhlükəsi",
        ],
        criteria: [
          {
            id: "oop-q1-c1",
            label: "Paylaşılan sinif atributu vs fərdi `__init__` atributu",
            keywords: ["paylaşılır", "bütün nümunə", "instance", "__init__", "self."],
            weight: 40,
            strengthNote: "Sinif atributunun bütün nümunələr arasında paylaşıldığını, `self.` atributunun isə hər obyektə məxsus olduğunu aydın fərqləndirdiniz.",
            missingNote: "Class attribute-un bütün nümunələr tərəfindən paylaşıldığı, instance attribute-un isə `__init__` daxilində hər obyekt üçün ayrı yarandığı tam açılmayıb.",
            improvementTip: "Sinif gövdəsində yazılan dəyişənlə `__init__` daxilindəki `self.x` arasındakı fərqi qısa kodla göstərin.",
          },
          {
            id: "oop-q1-c2",
            label: "Mutable class attribute tələsi",
            keywords: ["mutable", "siyahı", "list", "append", "hamısında dəyişir", "təhlükə"],
            weight: 35,
            strengthNote: "Sinif səviyyəsində təyin edilən `list`-ə bir nümunədən `.append()` edildikdə digər bütün nümunələrin də təsirləndiyini vurğuladınız.",
            missingNote: "Sinif səviyyəsində `icazeler = []` yazıldıqda bir istifadəçiyə əlavə olunan icazənin digər bütün istifadəçilərdə də görünməsi təhlükəsi qeyd olunmayıb.",
            improvementTip: "`u1.icazeler.append('admin')` əmrinin `u2.icazeler`-i də dəyişdirdiyini, ona görə siyahının `self.icazeler = []` kimi `__init__`-də yaradılmalı olduğunu izah edin.",
          },
          {
            id: "oop-q1-c3",
            label: "Atribut kölgələməsi (shadowing) və `__dict__` axtarışı",
            keywords: ["__dict__", "kölgə", "shadow", "axtarış", "override"],
            weight: 25,
            strengthNote: "`obj.x = 5` mənimsətməsinin sinif atributunu dəyişmək əvəzinə nümunənin `__dict__`-ində onu kölgələdiyini (shadowing) qeyd etdiniz.",
            missingNote: "`u1.say = 10` yazdıqda sinif dəyişəninin deyil, yalnız `u1`-də yeni kölgə atributun yaranması detalı çatışmır.",
            improvementTip: "Python-un əvvəlcə `obj.__dict__`, tapmadıqda isə `Class.__dict__` daxilinə baxdığını qeyd edin.",
          },
        ],
        sampleStrongAnswer:
          "Sinif atributu (`class attribute`) birbaşa `class` blokunda təyin edilir və bütün nümunələr (instances) tərəfindən paylaşılır; nümunə atributu isə adətən `__init__` daxilində `self.ad = ad` kimi hər obyektin öz `__dict__` lüğətində fərdi saxlanılır. Python `obj.x` oxuyarkən əvvəlcə obyektin özünə, tapmadıqda isə sinfə baxır (`obj.x = 5` yazmaq sinif dəyişənini dəyişmir, obyektdə kölgə atribut yaradır). Əgər sinif səviyyəsində `icazeler = []` kimi mutable obyekt qoyularsa, `user1.icazeler.append('admin')` əməliyyatı eyni siyahını dəyişdiyi üçün `user2.icazeler`-ə də sızacaq; mutable sahələr mütləq `__init__` daxilində yaradılmalıdır.",
        idealApproachSummary:
          "Paylaşılma fərqini, `__dict__` axtarışı/kölgələməni və sinif səviyyəli mutable siyahı xətasını birlikdə izah edin.",
      },
      {
        id: "oop-q2",
        number: 2,
        title: "`@classmethod` və `@staticmethod` Fərqi",
        prompt:
          "Python sinfində adi metod (`self`), `@classmethod` (`cls`) və `@staticmethod` arasındakı fərq nədir? `@classmethod` irsiyyət (inheritance) zamanı alternativ konstruktor (məsələn, `User.from_json(...)`) yaratmaq üçün nə üçün `@staticmethod`-dan daha üstündür?",
        expectedFocus: [
          "`self` vs `cls` vs gizli ilk parametrin olmaması",
          "Alternativ konstruktor (factory method) nümunəsi",
          "Alt-siniflərdə (subclass) `cls` sayəsində düzgün tipin qaytarılması",
        ],
        criteria: [
          {
            id: "oop-q2-c1",
            label: "İlk parametr fərqi (`self`, `cls`, yoxdur)",
            keywords: ["self", "cls", "ilk parametr", "sinfin özü", "obyekt"],
            weight: 35,
            strengthNote: "Üç metod növünün qəbul etdiyi ilk arqument fərqini (`self`, `cls` və parametrsiz) aydın izah etdiniz.",
            missingNote: "Adi metodun `self`, `@classmethod`-un `cls` alması, `@staticmethod`-un isə heç bir avtomatik istinad almaması tam göstərilməyib.",
            improvementTip: "Hər üçünün ilk parametrini müqayisə edin: nümunə (`self`), sinif (`cls`) və müstəqil köməkçi funksiya (`@staticmethod`).",
          },
          {
            id: "oop-q2-c2",
            label: "Alternativ konstruktor (`from_dict` / `from_json`)",
            keywords: ["konstruktor", "factory", "from_", "alternativ", "yaratmaq"],
            weight: 35,
            strengthNote: "`@classmethod`-un `from_json` / `from_string` kimi alternativ konstruktorlar üçün əsas istifadə sahəsini göstərdiniz.",
            missingNote: "`@classmethod`-un praktik olaraq alternativ konstruktor (factory method) kimi necə işlədildiyi nümunə verilməyib.",
            improvementTip: "`@classmethod def from_dict(cls, data): return cls(**data)` nümunəsini əlavə edin.",
          },
          {
            id: "oop-q2-c3",
            label: "İrsiyyət (subclassing) zamanı `cls(...)` üstünlüyü",
            keywords: ["irsiyyət", "inheritance", "subclass", "alt sinif", "adminuser", "polimorf"],
            weight: 30,
            strengthNote: "Alt-sinif üzərindən çağırıldıqda `cls(...)`-in baza sinfi deyil, həmin alt-sinfin nümunəsini qaytardığını peşəkar vurğuladınız.",
            missingNote: "İrsiyyət zamanı `AdminUser.from_json()` çağırıldıqda `cls`-in avtomatik `AdminUser` yaratması üstünlüyü qeyd edilməyib.",
            improvementTip: "İzah edin ki, `@staticmethod` daxilində `return User(...)` sərt yazılıbsa, `AdminUser.from_json()` səhvən `User` qaytaracaq; `return cls(...)` isə `AdminUser` qaytarır.",
          },
        ],
        sampleStrongAnswer:
          "Adi metod ilk arqument kimi nümunəni (`self`), `@classmethod` sinfin özünü (`cls`) qəbul edir, `@staticmethod` isə nə `self`, nə də `cls` alır — sadəcə məntiqi baxımdan sinfin ad fəzasında saxlanılan köməkçi funksiyadır. `@classmethod`-un ən güclü tərəfi `from_json` və ya `from_iso` kimi alternativ konstruktorlardır (`return cls(...)`). İrsiyyət (inheritance) zamanı `AdminUser(User)` alt-sinfi üzərindən `AdminUser.from_json(raw)` çağırıldıqda `cls` avtomatik `AdminUser` olur və düzgün alt-sinif nümunəsi yaradılır; `@staticmethod` daxilində `User(...)` yazılsaydı, baza sinfi qaytarılardı.",
        idealApproachSummary:
          "Parametr fərqini, factory method şablonunu və alt-siniflərdə `cls` polimorfizmini birlikdə göstərin.",
      },
      {
        id: "oop-q3",
        number: 3,
        title: "`__str__` vs `__repr__` və `@dataclass` Üstünlükləri",
        prompt:
          "Python-da `__str__` və `__repr__` dunder metodlarının hədəf auditoriyası nə ilə fərqlənir (yalnız biri yazılacaqsa hansı seçilməlidir)? Həmçinin `dataclasses.dataclass` dekoratoru hansı boilerplate kodu avtomatik generasiya edir?",
        expectedFocus: [
          "`__str__` (son istifadəçi) vs `__repr__` (developer / debug)",
          "`__repr__`-in fallback rolunu oynaması",
          "`@dataclass`-ın yaratdığı metodlar (`__init__`, `__repr__`, `__eq__`, `frozen`)",
        ],
        criteria: [
          {
            id: "oop-q3-c1",
            label: "`__str__` və `__repr__` məqsəd fərqi",
            keywords: ["__str__", "__repr__", "istifadəçi", "developer", "debug", "print"],
            weight: 35,
            strengthNote: "`__str__`-in son istifadəçi üçün oxunaqlı çıxış, `__repr__`-in isə developer və sazlama (debug) üçün birmənalı təsvir olduğunu izah etdiniz.",
            missingNote: "`__str__` (istifadəçi/UI üçün `print()`) və `__repr__` (proqramçı/loqlar üçün birmənalı təsvir) fərqi tam göstərilməyib.",
            improvementTip: "Məsələn `datetime.date` üzərində `str` `'2026-12-03'`, `repr` isə `'datetime.date(2026, 12, 3)'` qaytardığını nümunə göstərin.",
          },
          {
            id: "oop-q3-c2",
            label: "Yalnız biri yazıldıqda `__repr__` seçilməsi (fallback)",
            keywords: ["fallback", "əvəz", "yalnız biri", "yoxdursa", "siyahı daxilində"],
            weight: 25,
            strengthNote: "`__str__` təyin edilmədikdə Python-un avtomatik olaraq `__repr__`-ə müraciət etdiyini (fallback) düzgün qeyd etdiniz.",
            missingNote: "Yalnız bir metod yazılacaqsa niyə `__repr__` seçilməli olduğu (`str()` çağırışının `__repr__`-ə fallback etməsi) qeyd olunmayıb.",
            improvementTip: "Qeyd edin ki, `__str__` yoxdursa `print(obj)` avtomatik `__repr__`-i çağırır, lakin əksi doğru deyil.",
          },
          {
            id: "oop-q3-c3",
            label: "`@dataclass` avtomatik generasiyası",
            keywords: ["dataclass", "__init__", "__eq__", "frozen", "field", "default_factory"],
            weight: 40,
            strengthNote: "`@dataclass`-ın `__init__`, `__repr__`, `__eq__` metodlarını avtomatik yaratdığını və `frozen=True` / `field` imkanlarını vurğuladınız.",
            missingNote: "`@dataclass` dekoratorunun konkret hansı metodları (`__init__`, `__repr__`, `__eq__`) avtomatik yaratdığı qeyd edilməyib.",
            improvementTip: "`@dataclass`-ın `__init__`, `__repr__`, `__eq__` yaratdığını, `frozen=True` ilə isə obyekti immutable etdiyini əlavə edin.",
          },
        ],
        sampleStrongAnswer:
          "`__str__` son istifadəçi üçün oxunaqlı mətn (`print(obj)`, `str(obj)`), `__repr__` isə proqramçı və debug üçün obyektin birmənalı texniki təsvirini (mümkünsə `User(id=1, name='Ali')` kimi yenidən yaradıla bilən formatda) qaytarır. Əgər yalnız biri yazılacaqsa, mütləq `__repr__` yazılmalıdır, çünki `__str__` olmadıqda Python avtomatik `__repr__`-dən fallback kimi istifadə edir (həmçinin siyahı çap edilərkən elementlərin `__repr__`-i çağırılır). `@dataclass` dekoratoru isə tip qeydlərinə əsasən `__init__`, `__repr__` və `__eq__` metodlarını avtomatik generasiya edir, `frozen=True` ilə dəyişilməzlik, `field(default_factory=list)` ilə təhlükəsiz mutable default təmin edir.",
        idealApproachSummary:
          "Auditoriya fərqini, `__repr__` fallback qaydasını və `@dataclass`-ın yaratdığı metodları sadalayın.",
      },
    ],
  },
  {
    id: "py-mod-06",
    slug: "exceptions-files",
    order: 6,
    track: "python",
    trackLabel: "Python Arxitekturası",
    title: "Xətaların İdarəsi və Fayllar",
    shortDescription:
      "`try/except/else/finally` axını, çılpaq `except` təhlükəsi, `with` kontekst menecerləri və xəta zəncirləməsi.",
    longDescription:
      "Dayanıqlı istehsalat (production) kodu yazmaq üçün istisnaların dəqiq tutulmasını, fayl/şəbəkə resurslarının təhlükəsiz bağlanmasını və kontekst meneceri protokolunu öyrənin.",
    difficulty: "Orta",
    estimatedMinutes: 15,
    iconName: "shield-alert",
    accentVariant: "cyan",
    tags: ["try-except-else-finally", "Context Managers", "Custom Exceptions", "Resource Safety"],
    questions: [
      {
        id: "ef-q1",
        number: 1,
        title: "`try / except / else / finally` Tam Həyat Dövrü",
        prompt:
          "Python-un xəta idarəetmə bloklarında `else` və `finally` hissələri hansı şərtlərdə işə düşür? Nə üçün uğurlu davam kodunu `try` blokunun içində deyil, `else` blokunda saxlamaq və çılpaq `except:` yazmaqdan qaçmaq tövsiyə edilir?",
        expectedFocus: [
          "`else` (yalnız xəta baş vermədikdə) və `finally` (hər zaman)",
          "`try` blokunu dar saxlamaq prinsipi",
          "Çılpaq `except:`-in `KeyboardInterrupt` / `SystemExit` gizlətməsi",
        ],
        criteria: [
          {
            id: "ef-q1-c1",
            label: "`else` və `finally` icra şərtləri",
            keywords: ["else", "finally", "həmişə", "xəta olmadıqda", "təmizləmə", "cleanup"],
            weight: 35,
            strengthNote: "`else`-in yalnız xəta baş vermədikdə, `finally`-nin isə xəta və ya `return` olsa belə həmişə icra olunduğunu dəqiq izah etdiniz.",
            missingNote: "`else` və `finally` bloklarının konkret icra şərtləri tam fərqləndirilməyib.",
            improvementTip: "Aydınlaşdırın: `else` yalnız `try` xətasız bitəndə, `finally` isə hər vəziyyətdə (hətta `return` zamanı da) resurs təmizləmə üçün işləyir.",
          },
          {
            id: "ef-q1-c2",
            label: "`try` əhatəsini kiçik saxlamaq (yalnız riskli sətir)",
            keywords: ["dar", "yalnız riskli", "təsadüfən", "başqa xəta", "maska"],
            weight: 30,
            strengthNote: "Sonrakı kodun `else`-ə çıxarılmasının gözlənilməz başqa xətaların yanlışlıqla eyni `except` tərəfindən udulmasının qarşısını aldığını bildirdiniz.",
            missingNote: "Nə üçün davam kodunu `try` içində saxlamaq əvəzinə `else` blokuna keçirməyin faydalı olduğu izah edilməyib.",
            improvementTip: "İzah edin ki, `try` daxilində yalnız xəta verə biləcək sətir qalmalıdır ki, növbəti sətirlərdəki başqa bug-lar səhvən eyni `except`-ə düşməsin.",
          },
          {
            id: "ef-q1-c3",
            label: "Çılpaq `except:` vs konkret istisna (`Exception` / `ValueError`)",
            keywords: ["baseexception", "keyboardinterrupt", "systemexit", "spesifik", "konkret"],
            weight: 35,
            strengthNote: "Çılpaq `except:`-in `BaseException` (o cümlədən `KeyboardInterrupt` və `SystemExit`) tutaraq proqramın dayandırılmasını əngəllədiyini dəqiq vurğuladınız.",
            missingNote: "Çılpaq `except:` yazılışının `KeyboardInterrupt` və `SystemExit` kimi sistem siqnallarını udması təhlükəsi qeyd olunmayıb.",
            improvementTip: "Həmişə spesifik xətanı (`except ValueError as e:`) və ya ən azı `except Exception:` tutmağı tövsiyə edin.",
          },
        ],
        sampleStrongAnswer:
          "`try` blokunda xəta baş verərsə uyğun `except` işləyir; xəta baş verməzsə `else` bloku icra olunur; `finally` bloku isə xəta olub-olmamasından (hətta `return` və ya tutulmamış xəta zamanı da) asılı olmayaraq həmişə sonda işləyir. Uğurlu davam məntiqini `else` blokunda yazmaq `try` sahəsini dar saxlayır və sonrakı sətirlərdə yarana biləcək başqa xətaların təsadüfən həmin `except` tərəfindən gizlədilməsinin qarşısını alır. Çılpaq `except:` yazmaq isə `BaseException`-dan törəyən `KeyboardInterrupt` (`Ctrl+C`) və `SystemExit` siqnallarını da tutaraq proqramın dayandırılmasını çətinləşdirir və real bug-ları maskalayır.",
        idealApproachSummary:
          "`else`/`finally` zamanlamasını, `try` blokunun dar saxlanmasını və `BaseException` təhlükəsini əhatə edin.",
      },
      {
        id: "ef-q2",
        number: 2,
        title: "`with` Kontekst Meneceri Protokolu",
        prompt:
          "Fayllar və ya verilənlər bazası bağlantıları ilə işləyərkən `f = open(...)` əvəzinə `with open(...) as f:` istifadə etmək hansı problemi həll edir? Obyektin `with` ilə işləməsi üçün hansı dunder metodlar tələb olunur və `@contextmanager` bunu necə sadələşdirir?",
        expectedFocus: [
          "Xəta baş verdikdə belə avtomatik bağlanma (resurs sızmasının qarşısı)",
          "`__enter__` və `__exit__(exc_type, exc_val, exc_tb)` metodları",
          "`contextlib.contextmanager` və `yield` ilə qısa yazılış",
        ],
        criteria: [
          {
            id: "ef-q2-c1",
            label: "Zəmanətli resurs təmizlənməsi (xəta anında belə)",
            keywords: ["close", "bağlan", "sızma", "leak", "xəta baş versə", "zəmanət"],
            weight: 35,
            strengthNote: "Blok daxilində xəta baş versə belə faylın/resursun zəmanətlə bağlandığını və resurs sızmasının qarşısının alındığını izah etdiniz.",
            missingNote: "`with` blokunun əsas üstünlüyü — daxildə istisna atıldıqda belə fayl deskriptorunun zəmanətlə bağlanması qeyd edilməyib.",
            improvementTip: "Əl ilə `f.close()` yazıldıqda aradakı sətirdə xəta çıxarsa faylın açıq qaldığını, `with`-in isə `try/finally` ekvivalenti olduğunu göstərin.",
          },
          {
            id: "ef-q2-c2",
            label: "`__enter__` və `__exit__` dunder protokolu",
            keywords: ["__enter__", "__exit__", "exc_type", "dunder", "protokol"],
            weight: 40,
            strengthNote: "Kontekst meneceri protokolunu təşkil edən `__enter__` və `__exit__` dunder metodlarını dəqiq göstərdiniz.",
            missingNote: "Kontekst meneceri protokolunun tələb etdiyi `__enter__` və `__exit__` metodlarının adları və rolu çatışmır.",
            improvementTip: "`__enter__`-in `as` dəyişəninə dəyər qaytardığını, `__exit__(self, exc_type, exc_val, tb)`-nin isə blokdan çıxışda çağırıldığını izah edin.",
          },
          {
            id: "ef-q2-c3",
            label: "`contextlib.contextmanager` dekoratoru",
            keywords: ["contextlib", "contextmanager", "yield", "dekorator"],
            weight: 25,
            strengthNote: "Sinif yazmadan `@contextmanager` və `yield` ilə yığcam kontekst meneceri yaratmaq üsulunu da qeyd etdiniz.",
            missingNote: "`contextlib.contextmanager` dekoratoru ilə funksiya əsaslı kontekst meneceri yaratmaq imkanı qeyd olunmayıb.",
            improvementTip: "`from contextlib import contextmanager` və `try: yield resurs finally: temizle()` şablonunu qeyd edin.",
          },
        ],
        sampleStrongAnswer:
          "Əl ilə `f = open(...)` və sonda `f.close()` yazdıqda, aradakı emal sətirlərində xəta baş verərsə `close()` çağırılmaya bilər və fayl deskriptoru/soket sızması (resource leak) yaranar. `with` ifadəsi resursun blokdan çıxarkən — istər normal bitdikdə, istər `return` və ya istisna atıldıqda — zəmanətlə bağlanmasını təmin edir. Bunun üçün obyekt `__enter__(self)` (resursu hazırlayır və `as` dəyişəninə qaytarır) və `__exit__(self, exc_type, exc_val, exc_tb)` (resursu bağlayır) dunder metodlarını reallaşdırmalıdır. Alternativ olaraq tam sinif yazmaq əvəzinə `@contextlib.contextmanager` dekoratoru və `try ... yield ... finally` quruluşu ilə yığcam kontekst meneceri yaratmaq olar.",
        idealApproachSummary:
          "Resurs sızması problemini, `__enter__`/`__exit__` protokolunu və `@contextmanager` alternativini izah edin.",
      },
      {
        id: "ef-q3",
        number: 3,
        title: "Xüsusi İstisnalar (Custom Exceptions) və Xəta Zəncirləməsi",
        prompt:
          "Böyük tətbiqlərdə standart `ValueError` əvəzinə öz istisna iyerarxiyanızı (`class PaymentError(Exception):`) qurmağın üstünlüyü nədir? Həmçinin `except KeyError as e:` blokunda yeni xəta atarkən `raise ConfigError('...') from e` yazmaq nə üçün vacibdir?",
        expectedFocus: [
          "`Exception`-dan törəyən domen-spesifik baza xəta sinfi",
          "Çağıran qatda dəqiq `except` filtrasiyası",
          "`raise ... from e` ilə orijinal traceback (`__cause__`) qorunması",
        ],
        criteria: [
          {
            id: "ef-q3-c1",
            label: "`Exception` sinfindən törəmə və domen iyerarxiyası",
            keywords: ["exception", "irsiyyət", "iyerarxiya", "domen", "base", "subclass"],
            weight: 35,
            strengthNote: "Xüsusi xətaların `BaseException`-dan deyil, `Exception`-dan törədilməsini və domen iyerarxiyası yaratmağı düzgün izah etdiniz.",
            missingNote: "Xüsusi xətaların `Exception` sinfindən törədilərək ortaq baza sinif altında qruplaşdırılması üstünlüyü tam açılmayıb.",
            improvementTip: "Məsələn `PaymentError(Exception)` baza sinfi və ondan törəyən `InsufficientFundsError` strukturunu nümunə göstərin.",
          },
          {
            id: "ef-q3-c2",
            label: "API/biznes qatında seçici xəta tutma və əlavə kontekst atributları",
            keywords: ["kontekst", "status_code", "atribut", "seçici", "api", "müştəri"],
            weight: 30,
            strengthNote: "Xüsusi xəta siniflərinin əlavə kontekst sahələri (`error_code`, `retryable`) daşıya bilməsini və təmiz API xəta emalını vurğuladınız.",
            missingNote: "Xüsusi istisnaların əlavə metadata daşıması və çağıran kodun yalnız biznes xətalarını seçici tutması izah olunmayıb.",
            improvementTip: "Xüsusi sinfə `self.code` və ya `self.field` kimi strukturlaşdırılmış məlumat əlavə etməyin loqlama və HTTP cavabları üçün faydasını qeyd edin.",
          },
          {
            id: "ef-q3-c3",
            label: "`raise ... from e` (explicit exception chaining)",
            keywords: ["from e", "chaining", "zəncir", "__cause__", "traceback", "kök səbəb"],
            weight: 35,
            strengthNote: "`raise ... from e` ifadəsinin orijinal xətanı `__cause__` olaraq saxlayıb kök səbəbin (root cause) itməsinin qarşısını aldığını dəqiq izah etdiniz.",
            missingNote: "`raise NewError(...) from e` yazılışının orijinal traceback və `__cause__` zəncirini necə qoruduğu qeyd edilməyib.",
            improvementTip: "Vurğulayın ki, `from e` aşağı səviyyəli texniki xətanı (məsələn `KeyError`) itirmədən yuxarı qata mənalı domen xətası ötürür (`The above exception was the direct cause...`).",
          },
        ],
        sampleStrongAnswer:
          "Domen-spesifik xəta iyerarxiyası (`class AppError(Exception)` -> `class PaymentDeclinedError(AppError)`) çağıran koda təsadüfi proqramlaşdırma xətalarını deyil, yalnız konkret biznes hallarını dəqiq tutmağa və xəta obyektində `error_code`, `transaction_id` kimi strukturlaşdırılmış sahələr saxlamağa imkan verir. Aşağı səviyyəli xətanı (məsələn `KeyError`) tutub domen xətasına çevirərkən `raise ConfigError('API açarı tapılmadı') from e` yazmaq açıq xəta zəncirləməsi (exception chaining) yaradır: orijinal xəta `__cause__` atributunda qorunur və sazlama (debugging) zamanı kök səbəb traceback-də aydın görünür.",
        idealApproachSummary:
          "`Exception` iyerarxiyasını, strukturlaşdırılmış xəta metadata-sını və `from e` (`__cause__`) zəncirləməsini birləşdirin.",
      },
    ],
  },
  {
    id: "py-mod-07",
    slug: "comprehensions-generators",
    order: 7,
    track: "python",
    trackLabel: "İrəli Python",
    title: "Comprehension və Generatorlar",
    shortDescription:
      "Tənbəl hesablama (`lazy evaluation`), `yield` vəziyyət dondurulması, yaddaş optimizasiyası və Iterator protokolu.",
    longDescription:
      "Böyük həcmli məlumat axınlarını RAM-ı doldurmadan emal etmək üçün generatorların, comprehension ifadələrinin və daxili iterator protokolunun necə işlədiyini öyrənin.",
    difficulty: "Orta",
    estimatedMinutes: 16,
    iconName: "sparkles",
    accentVariant: "emerald",
    tags: ["List Comp vs GenExp", "yield", "Lazy Evaluation", "Iterator Protocol"],
    questions: [
      {
        id: "cg-q1",
        number: 1,
        title: "List Comprehension vs Generator Expression",
        prompt:
          "`[x * x for x in range(10_000_000)]` və `(x * x for x in range(10_000_000))` ifadələri arasında yaddaş istifadəsi, hesablama vaxtı və təkrar istifadə (reusability) baxımından hansı fundamental fərqlər var?",
        expectedFocus: [
          "Dərhal (eager) `O(n)` RAM vs tənbəl (lazy) `O(1)` RAM",
          "Generatorun yalnız bir dəfə tükənənə qədər gəzilə bilməsi",
          "İndeksləmə/`len()` dəstəyi fərqi",
        ],
        criteria: [
          {
            id: "cg-q1-c1",
            label: "Yaddaş sərfi və tənbəl hesablama (Lazy vs Eager)",
            keywords: ["yaddaş", "ram", "lazy", "tənbəl", "eager", "dərhal", "tələb olunduqca"],
            weight: 45,
            strengthNote: "List comprehension-un bütün nəticələri dərhal RAM-da yaratdığını, generator ifadəsinin isə tənbəl (lazy) şəkildə hər addımda tək dəyər hesabladığını dəqiq izah etdiniz.",
            missingNote: "List comprehension (eager, böyük RAM sərfi) ilə generator ifadəsi (lazy, demək olar sabit `O(1)` yaddaş) arasındakı yaddaş fərqi tam açılmayıb.",
            improvementTip: "10 milyon element nümunəsində siyahının yüzlərlə MB RAM tutduğunu, generatorun isə cəmi bir neçə yüz bayt yer tutduğunu vurğulayın.",
          },
          {
            id: "cg-q1-c2",
            label: "Təkrar iterasiya (exhaustion / tükənmə) fərqi",
            keywords: ["bir dəfə", "tükənir", "exhaust", "yenidən", "boş", "single pass"],
            weight: 30,
            strengthNote: "Generatorun yalnız bir dəfə sonadək oxuna bildiyini (tükəndiyini), siyahının isə dəfələrlə gəzilə bildiyini qeyd etdiniz.",
            missingNote: "Generator üzərində bir dəfə dövr bitdikdən sonra onun tükəndiyi (ikinci dövrdə boş qaldığı) xüsusiyyəti qeyd olunmayıb.",
            improvementTip: "Əlavə edin ki, nəticəni bir neçə dəfə oxumaq lazımdırsa `list`, `sum(...)` və ya tək keçidli axın üçün isə generator daha uyğundur.",
          },
          {
            id: "cg-q1-c3",
            label: "İndeks və `len()` əməliyyatları",
            keywords: ["len", "indeks", "dilimləmə", "slice", "subscript"],
            weight: 25,
            strengthNote: "Generatorlarda `len()` və `gen[0]` indeksləməsinin mümkün olmadığını düzgün qeyd etdiniz.",
            missingNote: "Siyahıdan fərqli olaraq generatorda `len(g)` və `g[i]` müraciətinin olmaması müqayisəsi çatışmır.",
            improvementTip: "Siyahının indeks (`lst[5]`) və `len()` dəstəklədiyini, generatorun isə yalnız `next()` ilə irəli hərəkət etdiyini qeyd edin.",
          },
        ],
        sampleStrongAnswer:
          "Kvadrat mötərizəli **List Comprehension** dərhal (eager) işləyir və 10 milyon ədədin hamısını hesablayıb RAM-da bütöv bir siyahı kimi saxlayır (`O(n)` yaddaş). Dairəvi mötərizəli **Generator Expression** isə tənbəl hesablama (lazy evaluation) tətbiq edir: RAM-da demək olar sabit (`O(1)`) yer tutur və dəyərləri yalnız istənildikcə (`next()` / `for` dövründə) tək-tək istehsal edir. Əvəzində siyahını dəfələrlə gəzmək, `len()` almaq və indekslə (`lst[0]`) müraciət etmək mümkündür; generator isə tək keçidlidir — bir dəfə oxunduqdan sonra tükənir (exhausted) və indekslənmir.",
        idealApproachSummary:
          "Eager vs Lazy RAM fərqini, generatorun tək keçidli tükənməsini və indeksləmə məhdudiyyətini müqayisə edin.",
      },
      {
        id: "cg-q2",
        number: 2,
        title: "`yield` Açar Sözü və Vəziyyətin Saxlanması",
        prompt:
          "Funksiya daxilində `return` əvəzinə `yield` yazıldıqda funksiyanın çağırış davranışı necə dəyişir? İcra vəziyyətinin dondurulması (state suspension) və funksiya bitdikdə atılan istisna mexanizmini izah edin.",
        expectedFocus: [
          "Çağırıldıqda dərhal icra olunmayıb generator obyekti qaytarması",
          "Lokal dəyişənlər və icra nöqtəsinin dondurulub bərpa edilməsi",
          "Sonda `StopIteration` istisnasının yaranması",
        ],
        criteria: [
          {
            id: "cg-q2-c1",
            label: "Çağırış anında generator obyekti qaytarılması",
            keywords: ["generator obyekti", "dərhal işləmir", "next(", "çağırıldıqda"],
            weight: 35,
            strengthNote: "`yield` olan funksiyanı çağırdıqda gövdənin dərhal icra edilməyib generator obyekti qaytardığını dəqiq bildirdiniz.",
            missingNote: "`gen = my_func()` çağırıldıqda kodun dərhal işə düşmədiyi, əvvəlcə generator obyekti qaytardığı qeyd edilməyib.",
            improvementTip: "Qeyd edin ki, kod yalnız ilk `next(gen)` və ya `for` iterasiyası başlayanda ilk `yield`-ə qədər icra olunur.",
          },
          {
            id: "cg-q2-c2",
            label: "Vəziyyətin dondurulması və davam etməsi (Suspension & Resumption)",
            keywords: ["dondur", "pauza", "saxlayır", "qaldığı yerdən", "lokal dəyişən", "suspend"],
            weight: 40,
            strengthNote: "`yield` nöqtəsində bütün lokal dəyişənlərin yaddaşda qorunaraq növbəti `next()`-də qaldığı sətirdən davam etməsini əla izah etdiniz.",
            missingNote: "`return`-dən fərqli olaraq `yield`-in funksiyanı silməyib lokal dəyişənləri donduraraq qaldığı yerdən davam etməsi tam açılmayıb.",
            improvementTip: "`return` stek çərçivəsini tam bağladığı halda, `yield`-in lokal dəyişənləri və kursoru saxlayıb pauza verdiyini vurğulayın.",
          },
          {
            id: "cg-q2-c3",
            label: "`StopIteration` siqnalı",
            keywords: ["stopiteration", "bitdikdə", "for dövrü tutur"],
            weight: 25,
            strengthNote: "Generator bitdikdə `StopIteration` atıldığını və `for` dövrünün bunu avtomatik idarə etdiyini qeyd etdiniz.",
            missingNote: "Generatorun sonuna çatdıqda Python-un `StopIteration` istisnası atdığı detalı qeyd olunmayıb.",
            improvementTip: "Əlavə edin ki, növbəti `yield` qalmadıqda `StopIteration` atılır və `for` dövrü bu siqnalı tutaraq dövrü səssizcə sonlandırır.",
          },
        ],
        sampleStrongAnswer:
          "Gövdəsində `yield` olan funksiya generator funksiyasına çevrilir: onu `g = saygac()` kimi çağırdıqda kod dərhal icra olunmur, əvəzində **generator iterator obyekti** qaytarır. İlk `next(g)` çağırıldıqda funksiya ilk `yield` ifadəsinə qədər işləyir, dəyəri qaytarır və öz stek çərçivəsini (bütün lokal dəyişənləri və qaldığı sətiri) dondurur (state suspension). Növbəti `next(g)` çağırışında funksiya sıfırdan deyil, düz həmin `yield` sətirindən sonrakı əmrdən davam edir. Funksiya sona çatdıqda `StopIteration` istisnası atılır ki, `for` dövrləri bunu avtomatik tutaraq iterasiyanı bitirir.",
        idealApproachSummary:
          "Generator obyekti yaranmasını, lokal vəziyyətin pauza/davam mexanizmini və `StopIteration` protokolunu izah edin.",
      },
      {
        id: "cg-q3",
        number: 3,
        title: "`Iterable` və `Iterator` Arasındakı Texniki Fərq",
        prompt:
          "Hər `Iterator` eyni zamanda `Iterable`-dır, lakin hər `Iterable` (məsələn `list`) `Iterator` deyil. Bu fikri `__iter__()` və `__next__()` dunder metodları vasitəsilə texniki olaraq əsaslandırın.",
        expectedFocus: [
          "`Iterable` (`__iter__` qaytarır) vs `Iterator` (`__iter__` + `__next__`)",
          "Nə üçün `next([1, 2, 3])` `TypeError` verir?",
          "Eyni siyahı üzərində bir neçə müstəqil kursorun işləyə bilməsi",
        ],
        criteria: [
          {
            id: "cg-q3-c1",
            label: "`__iter__` və `__next__` metod tələbləri",
            keywords: ["__iter__", "__next__", "iter(", "next("],
            weight: 45,
            strengthNote: "`Iterable` üçün `__iter__`, `Iterator` üçün isə həm `__iter__` (`return self`), həm də `__next__` tələbini dəqiq göstərdiniz.",
            missingNote: "`Iterable` və `Iterator` anlayışlarının hansı konkret dunder metodlarla (`__iter__` vs `__next__`) müəyyən edildiyi tam yazılmayıb.",
            improvementTip: "Düsturu aydın yazın: `Iterable` -> `__iter__()` var; `Iterator` -> həm `__iter__()` (özünü qaytarır), həm də `__next__()` var.",
          },
          {
            id: "cg-q3-c2",
            label: "`list` üzərində `next()` xətası və `iter(my_list)` çevrilməsi",
            keywords: ["list", "typeerror", "not an iterator", "kursor", "vəziyyət"],
            weight: 30,
            strengthNote: "`list`-in özündə cari mövqe saxlamadığı üçün birbaşa `next(my_list)` işləmədiyini, `iter(my_list)` ilə iterator yaradıldığını izah etdiniz.",
            missingNote: "Nə üçün `list`-in özünün iterator olmadığı (`next([1, 2])` -> `TypeError`) izah edilməyib.",
            improvementTip: "`iter([1, 2])` çağırışının cari indeksi izləyən ayrıca `list_iterator` obyekti yaratdığını qeyd edin.",
          },
          {
            id: "cg-q3-c3",
            label: "Çoxlu müstəqil dövr (nested loops) üstünlüyü",
            keywords: ["müstəqil", "iç-içə", "çoxlu", "təkrar", "özünü qaytarır"],
            weight: 25,
            strengthNote: "`list`-in hər dəfə təzə iterator yaratması sayəsində eyni siyahı üzərində iç-içə müstəqil dövrlər qura bildiyimizi vurğuladınız.",
            missingNote: "`Iterable` və `Iterator`-un ayrılmasının eyni kolleksiya üzərində paralel/iç-içə dövrlərə necə imkan yaratdığı qeyd olunmayıb.",
            improvementTip: "Əgər `list` özü iterator olsaydı, tək kursoru olardı və eyni siyahı üzərində iç-içə iki `for` dövrü bir-birini pozardı.",
          },
        ],
        sampleStrongAnswer:
          "`Iterable` üzərində gəzilə bilən kolleksiyadır (`list`, `tuple`, `dict`, `str`): onun `__iter__()` metodu var və `iter(obj)` çağırıldıqda yeni bir `Iterator` qaytarır. Lakin `list`-in özündə `__next__()` metodu yoxdur (`next([1, 2])` `TypeError` verir), çünki siyahı cari oxunma mövqeyini öz içində saxlamır. `Iterator` isə həm növbəti elementi verən `__next__()` metoduna, həm də `return self` qaytaran `__iter__()` metoduna malik kursor obyektidir. Bu ayrılıq sayəsində eyni `list` üzərində hər `for` dövrü müstəqil `list_iterator` yaradır və iç-içə dövrlər bir-birinin mövqeyini qarışdırmır.",
        idealApproachSummary:
          "`__iter__` vs `__next__` müqaviləsini, `iter(list)` çevrilməsini və müstəqil kursor üstünlüyünü izah edin.",
      },
    ],
  },
  {
    id: "py-mod-08",
    slug: "decorators-functional",
    order: 8,
    track: "python",
    trackLabel: "İrəli Python",
    title: "Dekoratorlar və Funksional Alətlər",
    shortDescription:
      "Yüksək tərtibli funksiyalar, closure əsaslı dekoratorlar, `@functools.wraps`, parametrli dekoratorlar və `lru_cache`.",
    longDescription:
      "Mövcud funksiyaların kodunu dəyişmədən onlara loqlama, avtorizasiya, keşləmə və yenidən cəhd (retry) davranışları əlavə edən dekorator arxitekturasını qurun.",
    difficulty: "İrəli",
    estimatedMinutes: 20,
    iconName: "wand-2",
    accentVariant: "cyan",
    tags: ["Decorators", "@functools.wraps", "Higher-Order Funcs", "lru_cache"],
    questions: [
      {
        id: "df-q1",
        number: 1,
        title: "Dekorator Mexanizmi və `@functools.wraps` Əhəmiyyəti",
        prompt:
          "Python-da `@my_decorator` sintaksisi pərdə arxasında hansı mənimsətməyə bərabərdir? Daxili `wrapper(*args, **kwargs)` funksiyasının üzərinə `@functools.wraps(func)` əlavə etmədikdə hansı problemlər yaranır?",
        expectedFocus: [
          "`func = my_decorator(func)` sintaktik şəkəri",
          "`wrapper` closure quruluşu və `*args, **kwargs` ötürülməsi",
          "`__name__`, `__doc__`, `__annotations__` metadata qorunması",
        ],
        criteria: [
          {
            id: "df-q1-c1",
            label: "`@dec` sintaktik şəkərinin `f = dec(f)` ekvivalenti",
            keywords: ["dec(f", "decorator(func", "sintaktik", "bərabərdir", "qaytarır", "wrapper"],
            weight: 35,
            strengthNote: "`@decorator` yazılışının `func = decorator(func)` mənimsətməsinin sintaktik qısaltması olduğunu və `wrapper` closure-unu dəqiq izah etdiniz.",
            missingNote: "`@my_decorator` ifadəsinin pərdə arxasında `f = my_decorator(f)` kimi işlədiyi göstərilməyib.",
            improvementTip: "Göstərin ki, dekorator funksiyanı arqument kimi qəbul edir və onu əhatə edən yeni `wrapper` funksiyasını qaytarır.",
          },
          {
            id: "df-q1-c2",
            label: "`@functools.wraps` olmadan metadata itkisi",
            keywords: ["__name__", "__doc__", "wraps", "metadata", "docstring", "__wrapped__"],
            weight: 45,
            strengthNote: "`@functools.wraps` olmadıqda orijinal funksiyanın `__name__`, `__doc__` və tip qeydlərinin `'wrapper'` ilə əvəz olunduğunu tam dəqiq vurğuladınız.",
            missingNote: "`@functools.wraps` yazılmadıqda hansı konkret atributların (`__name__`, `__doc__`, `__annotations__`) itdiyi qeyd olunmayıb.",
            improvementTip: "Qeyd edin ki, `wraps` olmadan `hesabla.__name__` `'wrapper'` qaytarır, bu isə FastAPI/Flask marşrutlamasını, Sphinx sənədlərini və debug prosesini pozur.",
          },
          {
            id: "df-q1-c3",
            label: "`*args, **kwargs` və `return` dəyərinin ötürülməsi",
            keywords: ["*args", "**kwargs", "return", "nəticə"],
            weight: 20,
            strengthNote: "Universal dekorator üçün `wrapper(*args, **kwargs)` və orijinal `return` nəticəsinin geri qaytarılması vacibliyini qeyd etdiniz.",
            missingNote: "`wrapper`-in ixtiyari imzanı dəstəkləmək üçün `*args, **kwargs` qəbul edib nəticəni `return` etməli olduğu vurğulanmayıb.",
            improvementTip: "`return func(*args, **kwargs)` sətirini unutduqda dekorasiya edilən funksiyanın `None` qaytaracağını xatırladın.",
          },
        ],
        sampleStrongAnswer:
          "`@logla` yazılışı Python-da `hesabla = logla(hesabla)` ifadəsinin sintaktik şəkəridir: dekorator orijinal funksiyanı arqument kimi alır, daxildə `wrapper(*args, **kwargs)` adlı closure yaradır, əlavə məntiqi icra edib `return func(*args, **kwargs)` ilə nəticəni qaytarır. Əgər `wrapper` üzərinə `@functools.wraps(func)` qoyulmazsa, funksiyanın kimliyi `wrapper` ilə əvəzlənir: `func.__name__` `'wrapper'` olur, `__doc__` (docstring) və `__annotations__` itir. `@wraps(func)` bütün bu metadata-nı kopyalayır və orijinal funksiyanı `__wrapped__` atributunda əlçatan saxlayır.",
        idealApproachSummary:
          "`f = dec(f)` çevrilməsini, `return func(*args, **kwargs)` ötürməsini və `@wraps` ilə `__name__`/`__doc__` qorunmasını izah edin.",
      },
      {
        id: "df-q2",
        number: 2,
        title: "Parametr Qəbul Edən Dekoratorlar (`@retry(times=3)`)",
        prompt:
          "Adi `@log` dekoratorundan fərqli olaraq `@retry(times=3)` kimi arqument qəbul edən dekorator yazmaq üçün nə üçün 3 iç-içə funksiya qatına (factory -> decorator -> wrapper) ehtiyac yaranır?",
        expectedFocus: [
          "1-ci qat: konfiqurasiya arqumentlərini (`times=3`) qəbul edən factory",
          "2-ci qat: `func` obyektini qəbul edən əsl dekorator",
          "3-cü qat: çağırışda `*args, **kwargs` icra edən `wrapper`",
        ],
        criteria: [
          {
            id: "df-q2-c1",
            label: "`@retry(times=3)` ifadəsinin əvvəlcə çağırılması",
            keywords: ["factory", "fabriki", "çağırılır", "retry(times=3)", "dekorator qaytarır"],
            weight: 40,
            strengthNote: "Python-un əvvəlcə `retry(times=3)` ifadəsini icra edib geriyə əsl dekorator funksiyasını gözlədiyini çox aydın izah etdiniz.",
            missingNote: "`@retry(times=3)` yazıldıqda Python-un əvvəlcə `retry(times=3)` funksiyasını çağırdığı və onun nəticəsini dekorator kimi tətbiq etdiyi tam açılmayıb.",
            improvementTip: "İfadəni `f = retry(times=3)(f)` şəklində açıb göstərin — iki ardıcıl mötərizə çağırışı nə üçün əlavə qat lazım olduğunu dərhal aydınlaşdırır.",
          },
          {
            id: "df-q2-c2",
            label: "Üç qatın hər birinin rolu",
            keywords: ["üç qat", "3 qat", "decorator", "wrapper", "closure", "times"],
            weight: 40,
            strengthNote: "Hər üç funksiyanın rolunu (`times` konfiqurasiyası -> `func` qəbulu -> `*args, **kwargs` icrası) dəqiq ayırdınız.",
            missingNote: "Üç funksiya qatının hər birinin hansı parametri qəbul etdiyi (`times` -> `func` -> `*args, **kwargs`) ardıcıl göstərilməyib.",
            improvementTip: "Qatları adlandırın: 1) `retry(times)` — parametri saxlayır, 2) `decorator(func)` — funksiyanı alır, 3) `wrapper(*args, **kwargs)` — təkrar cəhd dövrünü icra edir.",
          },
          {
            id: "df-q2-c3",
            label: "Closure vasitəsilə həm `times`, həm `func` dəyərinin xatırlanması",
            keywords: ["closure", "yadda saxlayır", "enclosing", "xatırlayır"],
            weight: 20,
            strengthNote: "Ən daxildəki `wrapper`-in closure sayəsində həm `times`, həm də `func` dəyişənlərinə çıxış saxladığını bildirdiniz.",
            missingNote: "`wrapper`-in həm konfiqurasiyanı, həm də hədəf funksiyanı closure vasitəsilə necə saxladığı vurğulanmayıb.",
            improvementTip: "LEGB/closure sayəsində `wrapper` icra olunarkən həm `times`, həm də `func`-in Enclosing sahədən oxunduğunu əlavə edin.",
          },
        ],
        sampleStrongAnswer:
          "`@retry(times=3)` sətirində Python əvvəlcə `retry(times=3)` çağırışını icra edir, yəni arxa planda `f = retry(times=3)(f)` baş verir. Buna görə 3 qat lazımdır:\n1. **Dekorator fabriki (`def retry(times=3):`)** — konfiqurasiya arqumentlərini qəbul edir və əsl dekoratoru qaytarır.\n2. **Dekorator (`def decorator(func):`)** — hədəf funksiyanı qəbul edir və `wrapper` qaytarır.\n3. **Örtük (`def wrapper(*args, **kwargs):`)** — funksiya hər dəfə çağırılanda closure vasitəsilə həm `times`, həm də `func`-a müraciət edərək təkrar cəhd məntiqini icra edir.",
        idealApproachSummary:
          "`f = retry(times=3)(f)` açılışını göstərin və 3 qatın hər birinin qəbul etdiyi arqumenti izah edin.",
      },
      {
        id: "df-q3",
        number: 3,
        title: "`functools.lru_cache` ilə Memoizasiya və Məhdudiyyətlər",
        prompt:
          "`@functools.lru_cache(maxsize=128)` funksiyanı necə sürətləndirir ('LRU' nə deməkdir)? Hansı növ funksiyalarda `lru_cache` istifadə etmək xətaya və ya yanlış biznes nəticələrinə səbəb olar?",
        expectedFocus: [
          "Least Recently Used keşləmə məntiqi",
          "Arqumentlərin `hashable` olması məcburiyyəti",
          "Saf olmayan (impure / yan təsirli / zamandan asılı) funksiyalarda təhlükə",
        ],
        criteria: [
          {
            id: "df-q3-c1",
            label: "Memoizasiya və LRU (Least Recently Used) prinsipi",
            keywords: ["least recently used", "ən gec", "ən az", "keş", "memoiz", "maxsize"],
            weight: 35,
            strengthNote: "Memoizasiya məntiqini və `maxsize` dolduqda ən uzun müddətdir istifadə edilməyən (Least Recently Used) qeydin silindiyini dəqiq izah etdiniz.",
            missingNote: "'LRU' qısaltmasının mənası (Least Recently Used — ən son/uzun müddət istifadə olunmayanların silinməsi) və `maxsize` rolu açılmayıb.",
            improvementTip: "İzah edin ki, eyni arqumentlərlə təkrar çağırışda funksiya yenidən hesablanmır, lüğətdən hazır nəticə qaytarılır; limit dolduqda ən köhnə müraciət olunan silinir.",
          },
          {
            id: "df-q3-c2",
            label: "Arqumentlərin `hashable` olması şərti",
            keywords: ["hashable", "dict", "list", "typeerror", "unhashable"],
            weight: 35,
            strengthNote: "Keş daxildə lüğət (`dict`) işlətdiyi üçün bütün arqumentlərin `hashable` olmalı olduğunu (`list`/`dict` ötürülərsə `TypeError`) vurğuladınız.",
            missingNote: "Funksiyaya `list` və ya `dict` kimi mutable (unhashable) arqument ötürüldükdə `lru_cache`-in `TypeError` atacağı məhdudiyyəti qeyd edilməyib.",
            improvementTip: "Keş açarı arqumentlərdən qurulduğu üçün `list` əvəzinə `tuple` ötürülməli olduğunu qeyd edin.",
          },
          {
            id: "df-q3-c3",
            label: "Saf funksiyalar (Pure functions) şərti və yaddaş sızması",
            keywords: ["pure", "saf", "yan təsir", "side effect", "random", "zaman", "database", "köhnə"],
            weight: 30,
            strengthNote: "`lru_cache`-in yalnız deterministik/saf funksiyalar üçün uyğun olduğunu, DB sorğusu, vaxt və ya yan təsirli funksiyalarda köhnə nəticə verəcəyini qeyd etdiniz.",
            missingNote: "Yan təsirli (DB yazma, API, cari vaxt, `random`) funksiyalarda keşləmənin köhnəlmiş/səhv məlumat qaytaracağı riski göstərilməyib.",
            improvementTip: "Qeyd edin ki, `lru_cache` yalnız eyni girişə həmişə eyni çıxış verən saf (pure) funksiyalarda işlədilməlidir.",
          },
        ],
        sampleStrongAnswer:
          "`@functools.lru_cache` memoizasiya tətbiq edir: funksiyanın arqumentlərini açar kimi daxili lüğətdə saxlayır və eyni arqumentlərlə növbəti çağırışda hesablamanı təkrarlamadan keşdən `O(1)` nəticə qaytarır. **LRU (Least Recently Used)** o deməkdir ki, `maxsize` dolduqda ən uzun müddətdir müraciət olunmayan keş elementi silinir. İki əsas məhdudiyyəti var: 1) Keş `dict` əsaslı olduğu üçün bütün arqumentlər **hashable** olmalıdır (`list` və ya `dict` ötürülərsə `TypeError` verir); 2) Yalnız **saf (pure)** funksiyalarda işlədilməlidir — zamandan asılı (`datetime.now`), `random` və ya yan təsirli (bazaya yazma, şəbəkə) funksiyalarda köhnəlmiş nəticə və səhv davranış yaradar.",
        idealApproachSummary:
          "LRU keş mexanizmini, hashable arqument məcburiyyətini və pure function şərtini birlikdə izah edin.",
      },
    ],
  },
  {
    id: "py-mod-09",
    slug: "async-concurrency",
    order: 9,
    track: "python",
    trackLabel: "İrəli Python",
    title: "Asinxronluq və Paralellik",
    shortDescription:
      "GIL (Global Interpreter Lock), `I/O-bound` vs `CPU-bound` strategiyası, `asyncio` event loop və `gather`.",
    longDescription:
      "Yüksək yüklü Python xidmətlərində `asyncio`, `threading` və `multiprocessing` arasındakı memarlıq seçimini, GIL-in təsirini və bloklamayan asinxron axını mənimsəyin.",
    difficulty: "İrəli",
    estimatedMinutes: 22,
    iconName: "cpu",
    accentVariant: "emerald",
    tags: ["GIL", "asyncio", "I/O vs CPU Bound", "asyncio.gather"],
    questions: [
      {
        id: "ac-q1",
        number: 1,
        title: "GIL və `threading` vs `multiprocessing` Seçimi",
        prompt:
          "CPython-da **GIL (Global Interpreter Lock)** nədir? O, `CPU-bound` (ağır riyazi/şəkil emalı) və `I/O-bound` (şəbəkə/fayl gözləməsi) tapşırıqlarda `threading` və `multiprocessing` seçiminə necə təsir edir?",
        expectedFocus: [
          "GIL-in eyni anda yalnız 1 thread-ə Python baytkodu icra etməyə icazə verməsi",
          "I/O gözləməsində GIL-in buraxılması (`threading` / `asyncio` effektivdir)",
          "CPU-bound işlərdə `multiprocessing` (ayrı proses və ayrı GIL) zərurəti",
        ],
        criteria: [
          {
            id: "ac-q1-c1",
            label: "GIL-in tərifi və CPython baytkod kilidi",
            keywords: ["global interpreter lock", "bir thread", "tək thread", "baytkod", "bytecode", "mutex", "kilid"],
            weight: 35,
            strengthNote: "GIL-in bir proses daxilində eyni anda yalnız tək bir thread-in Python baytkodu icra etməsinə icazə verən kilid olduğunu dəqiq izah etdiniz.",
            missingNote: "GIL-in dəqiq nə etdiyi (bir CPython prosesində eyni anda yalnız bir thread-in baytkod icra etməsi) tam açılmayıb.",
            improvementTip: "GIL-in CPython yaddaş idarəetməsini (`reference counting`) qoruyan qlobal mutex olduğunu qeyd edin.",
          },
          {
            id: "ac-q1-c2",
            label: "`I/O-bound` tapşırıqlarda `threading` / `asyncio` uyğunluğu",
            keywords: ["i/o", "io-bound", "şəbəkə", "gözləmə", "buraxılır", "release", "asyncio"],
            weight: 30,
            strengthNote: "Şəbəkə və disk gözləmələri (I/O) zamanı GIL-in sərbəst buraxıldığını, buna görə `threading` və `asyncio`-nun I/O-bound işlərdə sürətlənmə verdiyini bildirdiniz.",
            missingNote: "I/O gözləməsi zamanı GIL sərbəst buraxıldığı üçün `threading`/`asyncio`-nun şəbəkə sorğularında niyə yaxşı işlədiyi izah olunmayıb.",
            improvementTip: "HTTP sorğuları və DB gözləmələrində thread gözləyərkən GIL-i buraxdığı üçün digər thread-lərin işləyə bildiyini vurğulayın.",
          },
          {
            id: "ac-q1-c3",
            label: "`CPU-bound` tapşırıqlarda `multiprocessing` həlli",
            keywords: ["cpu-bound", "multiprocessing", "ayrı proses", "çoxnüvəli", "core", "paralel"],
            weight: 35,
            strengthNote: "Ağır CPU hesablamalarında hər prosesin öz müstəqil Python interpretatoru və GIL-i olduğu üçün `multiprocessing` seçilməli olduğunu dəqiq göstərdiniz.",
            missingNote: "CPU-bound tapşırıqlarda çoxlu nüvədən (multi-core) tam yararlanmaq üçün `multiprocessing` lazım olduğu qeyd edilməyib.",
            improvementTip: "Qeyd edin ki, `multiprocessing` ayrı yaddaş fəzası və ayrı GIL yaradaraq bütün CPU nüvələrini həqiqi paralel işlədir.",
          },
        ],
        sampleStrongAnswer:
          "**GIL (Global Interpreter Lock)** CPython-un yaddaş idarəetməsini (reference counting) yarış vəziyyətlərindən qoruyan qlobal kiliddir və bir proses daxilində eyni anda yalnız **bir thread-in** Python baytkodu icra etməsinə icazə verir. **I/O-bound** (HTTP sorğuları, DB, fayl oxuma) tapşırıqlarda gözləmə anında GIL sərbəst buraxılır, ona görə `threading` və ya tək-thread-li `asyncio` yüksək effektivlik verir. Lakin **CPU-bound** (matris hesablama, video/şəkil emalı) işlərdə `threading` çoxnüvəli CPU-nu paralel işlədə bilmir; bu halda hər birinin öz interpretatoru və müstəqil GIL-i olan `multiprocessing` (və ya C/Rust genişlənmələri kimi GIL-i buraxan kitabxanalar, məs. NumPy) istifadə edilməlidir.",
        idealApproachSummary:
          "GIL kilidini, I/O zamanı kilidin buraxılmasını və CPU-bound işlərdə `multiprocessing` həllini müqayisə edin.",
      },
      {
        id: "ac-q2",
        number: 2,
        title: "`asyncio` Event Loop və Bloklayan Kod Təhlükəsi",
        prompt:
          "`async def` funksiyası daxilində `await asyncio.sleep(2)` əvəzinə səhvən adi `time.sleep(2)` (və ya sinxron `requests.get()`) yazıldıqda bütün tətbiqdə nə baş verir? Kooperativ çoxtapşırıqlılıq (cooperative multitasking) baxımından izah edin.",
        expectedFocus: [
          "Tək thread-li Event Loop arxitekturası",
          "`await`-in idarəetməni könüllü olaraq Event Loop-a qaytarması",
          "`time.sleep()`-in bütün Event Loop-u dondurması və `to_thread` həlli",
        ],
        criteria: [
          {
            id: "ac-q2-c1",
            label: "Tək thread üzərində işləyən Event Loop və `await` rolu",
            keywords: ["event loop", "tək thread", "single thread", "await", "kooperativ", "növbə"],
            weight: 40,
            strengthNote: "Event Loop-un tək thread üzərində işlədiyini və yalnız `await` nöqtələrində digər coroutine-lərə keçid etdiyini dəqiq izah etdiniz.",
            missingNote: "`asyncio` Event Loop-un tək thread-də işləməsi və `await` açar sözünün idarəetməni dövrə qaytarması mexanizmi tam açılmayıb.",
            improvementTip: "`await` ifadəsini 'mən I/O gözləyirəm, bu müddətdə digər tapşırıqları icra et' siqnalı kimi izah edin.",
          },
          {
            id: "ac-q2-c2",
            label: "Sinxron bloklamanın bütün digər sorğuları dondurması",
            keywords: ["bloklayır", "dondurur", "bütün", "digər sorğular", "requests", "time.sleep"],
            weight: 35,
            strengthNote: "`time.sleep(2)` və ya `requests.get()`-in cari OS thread-ini tam dondurduğu üçün paralel gözləyən bütün digər müştəri sorğularını da dayandırdığını vurğuladınız.",
            missingNote: "`time.sleep(2)` çağırıldıqda yalnız həmin funksiyanın deyil, bütün serverin / Event Loop-un 2 saniyə donduğu qeyd edilməyib.",
            improvementTip: "FastAPI / aiohttp serverində bir istifadəçinin `time.sleep(2)` çağırmasının digər bütün aktiv sorğuları da gözlətdiyini nümunə çəkin.",
          },
          {
            id: "ac-q2-c3",
            label: "Asinxron alternativlər (`httpx`/`aiohttp` və `asyncio.to_thread`)",
            keywords: ["httpx", "aiohttp", "to_thread", "run_in_executor", "asyncio.sleep"],
            weight: 25,
            strengthNote: "Asinxron kitabxanalar (`httpx`, `aiohttp`) və qaçılmaz sinxron kod üçün `asyncio.to_thread()` həllini göstərdiniz.",
            missingNote: "Qaçılmaz bloklayan kitabxanaları asinxron tətbiqdə necə təhlükəsiz işlətmək lazım olduğu (`asyncio.to_thread`) qeyd olunmayıb.",
            improvementTip: "`httpx.AsyncClient` istifadə etməyi, sinxron kitabxana məcburidirsə `await asyncio.to_thread(sync_fn)` ilə ayrı thread hovuzuna ötürməyi tövsiyə edin.",
          },
        ],
        sampleStrongAnswer:
          "`asyncio` tək bir OS thread-i üzərində kooperativ çoxtapşırıqlılıqla (Event Loop) işləyir. `await asyncio.sleep(2)` idarəetməni könüllü olaraq Event Loop-a qaytarır ki, həmin 2 saniyə ərzində yüzlərlə digər gözləyən coroutine icra olunsun. Əksinə, `time.sleep(2)` və ya sinxron `requests.get()` Event Loop-dan xəbərsizdir və həmin yeganə OS thread-ini tamamilə bloklayır — nəticədə serverdəki **bütün digər istifadəçi sorğuları və tapşırıqlar** 2 saniyə donur. Həll olaraq `httpx`/`aiohttp` kimi non-blocking kitabxanalar seçilməli, qaçılmaz sinxron funksiyalar isə `await asyncio.to_thread(bloklayan_is)` vasitəsilə ayrı thread hovuzuna çıxarılmalıdır.",
        idealApproachSummary:
          "Tək-thread Event Loop-u, `await` ötürməsini, bütün loop-un donması riskini və `asyncio.to_thread` həllini izah edin.",
      },
      {
        id: "ac-q3",
        number: 3,
        title: "Ardıcıl `await` vs `asyncio.gather()` / `TaskGroup`",
        prompt:
          "Hər biri 1 saniyə çəkən 3 müstəqil API sorğusunu alt-alta üç ayrı `await fetch(...)` sətiri ilə çağırmaq nə üçün 3 saniyə vaxt aparır? Onları eyni vaxtda (concurrently) 1 saniyəyə bitirmək üçün `asyncio.gather()` və ya `asyncio.TaskGroup` necə işləyir?",
        codeContext: `# Yanaşma A\na = await fetch_user()\nb = await fetch_orders()\nc = await fetch_stats()`,
        expectedFocus: [
          "Ardıcıl `await`-in növbəti coroutine-i hələ başlatmaması (`1+1+1 = 3s`)",
          "`asyncio.gather()` / `create_task()` ilə sorğuların paralel başladılması (`~1s`)",
          "Xəta idarəsi (`return_exceptions=True` və ya Python 3.11+ `TaskGroup`)",
        ],
        criteria: [
          {
            id: "ac-q3-c1",
            label: "Ardıcıl `await` zamanı növbəlilik (`3 saniyə` səbəbi)",
            keywords: ["ardıcıl", "sequential", "3 saniyə", "bitməsini gözləyir", "başlamır"],
            weight: 35,
            strengthNote: "Alt-alta `await` yazdıqda ikinci sorğunun yalnız birincisi tam bitdikdən sonra yaradılıb başladıldığını dəqiq izah etdiniz.",
            missingNote: "Nə üçün `async` olmasına baxmayaraq Yanaşma A-nın sinxron kod kimi `1 + 1 + 1 = 3` saniyə çəkdiyi izah olunmayıb.",
            improvementTip: "Vurğulayın ki, `fetch_orders()` funksiyası `fetch_user()` bitənə qədər heç çağırılmır və Event Loop-a planlaşdırılmır.",
          },
          {
            id: "ac-q3-c2",
            label: "`asyncio.gather` / `create_task` ilə eyni vaxtda icra (`~1 saniyə`)",
            keywords: ["gather", "create_task", "1 saniyə", "eyni vaxtda", "concurrent", "planlaşdır"],
            weight: 40,
            strengthNote: "`asyncio.gather(...)` ilə hər üç tapşırığın eyni anda Event Loop-a salınıb ümumi müddətin ~1 saniyəyə düşdüyünü aydın göstərdiniz.",
            missingNote: "`await asyncio.gather(fetch_user(), fetch_orders(), fetch_stats())` ilə ümumi vaxtın ən yavaş sorğuya (~1s) bərabər olması göstərilməyib.",
            improvementTip: "`a, b, c = await asyncio.gather(fetch_user(), fetch_orders(), fetch_stats())` yazılışını nümunə verin.",
          },
          {
            id: "ac-q3-c3",
            label: "Xəta idarəetməsi (`return_exceptions` / `TaskGroup`)",
            keywords: ["taskgroup", "return_exceptions", "ləğv", "cancel", "xəta"],
            weight: 25,
            strengthNote: "Paralel tapşırıqlardan birində xəta çıxdıqda `return_exceptions=True` və ya müasir `asyncio.TaskGroup` ilə strukturlaşdırılmış ləğvetməni qeyd etdiniz.",
            missingNote: "Paralel sorğulardan biri uğursuz olduqda `return_exceptions=True` və ya Python 3.11+ `TaskGroup` ilə xətaların necə idarə edildiyi çatışmır.",
            improvementTip: "Python 3.11+ `async with asyncio.TaskGroup() as tg:` strukturunun xəta anında digər yarımçıq tapşırıqları təhlükəsiz ləğv etdiyini əlavə edin.",
          },
        ],
        sampleStrongAnswer:
          "Yanaşma A-da `await fetch_user()` bitməyənə qədər növbəti sətirə keçilmir, yəni `fetch_orders()` hələ heç başladılmır — nəticədə sorğular ardıcıl işləyir və `1 + 1 + 1 = 3` saniyə çəkir. Müstəqil I/O əməliyyatlarını eyni vaxtda başlatmaq üçün `a, b, c = await asyncio.gather(fetch_user(), fetch_orders(), fetch_stats())` istifadə olunur: hər üç tapşırıq dərhal Event Loop-da planlaşdırılır və ümumi gözləmə müddəti ən uzun sorğunun vaxtına (~1 saniyə) enir. Xəta idarəsi üçün `gather(..., return_exceptions=True)` və ya Python 3.11+ standartı olan `asyncio.TaskGroup` (structured concurrency — biri xəta verdikdə digərlərini təmiz ləğv edir) tövsiyə olunur.",
        idealApproachSummary:
          "Ardıcıl gözləmə səbəbini, `asyncio.gather` ilə ~1s paralel icranı və `TaskGroup` / `return_exceptions` xəta idarəsini göstərin.",
      },
    ],
  },
];
