using LabService.Models.Dtos;
using NutriAtapt.Contracts.Messaging.LabService;

namespace LabService.Features.Labs.ProcessLabReport;

//TODO: вынести в константы и в отдельныек запросы к ИИ

public static class BiomarkerRulesEngine
{
    public static (LabTargetsUpdatedEvent Targets, List<string> Recommendations) Evaluate(
        string userId,
        List<LabBiomarkerDto> biomarkers)
    {
        int? extraIronMg = null;
        int? maxAddedSugarGrams = null;
        var limitSaturatedFat = false;
        var vitaminDDeficit = false;
        var proteinRiskWarning = false;
        var recommendations = new List<string>();

        foreach (var m in biomarkers)
        {
            var name = m.Name.ToLowerInvariant();
            var isLow = m.ReferenceMin.HasValue && m.Value < m.ReferenceMin.Value;
            var isHigh = m.ReferenceMax.HasValue && m.Value > m.ReferenceMax.Value;

            if ((name.Contains("ферритин") || name.Contains("ferritin") || name.Contains("гемоглобин") ||
                 name.Contains("hemoglobin")) && isLow)
            {
                extraIronMg = 10;
                recommendations.Add(
                    $"Понижен показатель '{m.Name}' ({m.Value} {m.Unit}). Увеличена целевая норма железа (+10 мг/сут); рекомендуется упор на источники гемового железа и витамин C.");
            }

            if ((name.Contains("глюкоза") || name.Contains("glucose") || name.Contains("hba1c") ||
                 name.Contains("гликированный")) && isHigh)
            {
                maxAddedSugarGrams = 25;
                recommendations.Add(
                    $"Повышен показатель '{m.Name}' ({m.Value} {m.Unit}). Установлен строгий лимит добавленного сахара (до 25 г/сут) и контроль гликемической нагрузки.");
            }

            if ((name.Contains("лпнп") || name.Contains("ldl") || name.Contains("триглицериды") ||
                 name.Contains("triglycerides")) && isHigh)
            {
                limitSaturatedFat = true;
                recommendations.Add(
                    $"Повышен показатель '{m.Name}' ({m.Value} {m.Unit}). Рекомендуется ограничить насыщенные жиры и сместить баланс в пользу Омега-3/Омега-6.");
            }

            if ((name.Contains("общий белок") || name.Contains("total protein") || name.Contains("альбумин") ||
                 name.Contains("albumin")) && isLow)
            {
                proteinRiskWarning = true;
                recommendations.Add(
                    $"Снижен показатель '{m.Name}' ({m.Value} {m.Unit}). Обратите внимание на достаточность белка в рационе и проконсультируйтесь со специалистом.");
            }

            if ((name.Contains("витамин d") || name.Contains("vitamin d") || name.Contains("25-oh")) && isLow)
            {
                vitaminDDeficit = true;
                recommendations.Add(
                    $"Выявлен дефицит '{m.Name}' ({m.Value} {m.Unit}). Включите в рацион жирную рыбу и обсудите прием добавок с врачом.");
            }
        }

        if (recommendations.Count == 0)
            recommendations.Add(
                "Отклонений по 5 ключевым группам биомаркеров не выявлено. Продолжайте придерживаться базовых норм КБЖУ.");

        var evt = new LabTargetsUpdatedEvent(
            userId, extraIronMg, maxAddedSugarGrams, limitSaturatedFat, vitaminDDeficit, proteinRiskWarning);

        return (evt, recommendations);
    }
}