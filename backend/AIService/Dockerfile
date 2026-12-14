FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS base
USER $APP_UID
WORKDIR /app
EXPOSE 8080
EXPOSE 8081

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
ARG BUILD_CONFIGURATION=Release
WORKDIR /src
COPY ["AIService/AIService.csproj", "AIService/"]
COPY ["NutriAtapt.Contracts/NutriAtapt.Contracts.csproj", "NutriAtapt.Contracts/"]
COPY ["NutriAtapt.Storage/NutriAtapt.Storage.csproj", "NutriAtapt.Storage/"]
RUN dotnet restore "AIService/AIService.csproj"
COPY . .
WORKDIR "/src/AIService"
RUN dotnet build "AIService.csproj" -c $BUILD_CONFIGURATION -o /app/build

FROM build AS publish
ARG BUILD_CONFIGURATION=Release
RUN dotnet publish "AIService.csproj" -c $BUILD_CONFIGURATION -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .
ENTRYPOINT ["dotnet", "AIService.dll"]
