namespace NutriAtapt.Contracts.Messaging.LabService;

public record LabTargetsUpdatedEvent(
    string UserId,
    int? ExtraIronMg,
    int? MaxAddedSugarGrams,
    bool LimitSaturatedFat,
    bool VitaminDDeficit,
    bool ProteinRiskWarning);