# Rubric — AI Əsaslı Açıq Suallar və Geri Bildirim Platforması

**Rubric** istifadəçilərin proqramlaşdırma (başlanğıcda 9 Python modulu üzrə 27 açıq sual) suallarına sərbəst izah və kod nümunələri ilə cavab yazması və strukturlaşdırılmış rubrik əsasında geri bildirim (**Nə düzdür**, **Nə çatışmır**, **Necə yaxşılaşdırmaq olar**) alması üçün qurulmuş Next.js (App Router) veb tətbiqidir.

## İşə Salma

```bash
npm install
npm run dev
```

Brauzerdə `http://localhost:3000` ünvanını açın.

## Genişləndirmə Nöqtələri

1. **Yeni Modullar və Dillər Əlavə Etmək:**
   - `src/data/pythonModules.ts` daxilinə yeni modullar əlavə edə və ya yeni dil faylı (məsələn, `src/data/sqlModules.ts`) yaradıb `src/data/index.ts` daxilindəki `allModules` massivinə birləşdirə bilərsiniz.
2. **Real LLM API (Gemini / OpenAI) Qoşmaq:**
   - `src/lib/evaluator/index.ts` faylındakı `getActiveProvider()` funksiyası `EvaluationProvider` interfeysi üzərindən işləyir. Mock qiymətləndiricini dəyişmədən paralel olaraq Gemini / OpenAI provayderi yazıb `/api/evaluate` (`src/app/api/evaluate/route.ts`) marşrutunda aktivləşdirə bilərsiniz.
