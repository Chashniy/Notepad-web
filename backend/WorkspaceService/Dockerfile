# --- Стадия сборки (SDK) ---
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

# Отключаем v3-источник NuGet и добавляем v2 (обходит блокировку api.nuget.org)
RUN dotnet nuget disable source nuget.org || true && \
    dotnet nuget add source https://www.nuget.org/api/v2/ --name nuget-v2 --protocol-version 2 && \
    dotnet tool install --global dotnet-ef --version 9.0.0 --add-source https://www.nuget.org/api/v2/
ENV PATH="$PATH:/root/.dotnet/tools"

COPY *.csproj .
RUN dotnet restore --source https://www.nuget.org/api/v2/
COPY . .
RUN dotnet publish -c Release -o /app/publish --no-restore

# --- Финальный рантайм-образ ---
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "WorkspaceService.dll"]