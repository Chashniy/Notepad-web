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
RUN echo "DIAGNOSTICS_V2" \
    echo "=== NuGet package directory ===" && \
    ls -la /root/.nuget/packages/microsoft.codeanalysis.analyzers/3.3.4 || true && \
    echo "=== Package files ===" && \
    find /root/.nuget/packages/microsoft.codeanalysis.analyzers/3.3.4 -maxdepth 2 -type f 2>/dev/null | head -30 && \
    echo "=== Assets references ===" && \
    grep -n -A 8 -B 3 'Microsoft.CodeAnalysis.Analyzers/3.3.4' obj/project.assets.json || true && \
    echo "=== NuGet global packages ===" && \
    dotnet nuget locals global-packages --list
COPY . .
RUN echo "=== Package folders in assets ===" && \
    grep -n -A 5 '"packageFolders"' obj/project.assets.json && \
    echo "=== Analyzer package contents ===" && \
    find /root/.nuget/packages/microsoft.codeanalysis.analyzers/3.3.4/analyzers -type f -print && \
    echo "=== Package directory ===" && \
    ls -la /root/.nuget/packages/microsoft.codeanalysis.analyzers/3.3.4
RUN dotnet publish -c Release -o /app/publish --no-restore

# --- Финальный рантайм-образ ---
FROM mcr.microsoft.com/dotnet/aspnet:9.0
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080
ENTRYPOINT ["dotnet", "AuthService.dll"]